import { MAX_FAVORITE_QTY, renderFavorites } from './favorites.mjs';
import customerCheckout from '../../content/customer-checkout.mjs';
import paymentPage from './payment-page.mjs';
import { requireStoreAdmin } from './store-admin.mjs';
import { isDeployPreview } from '../../content/presentation-release.mjs';
import { customerCheckoutHeaderStyles, renderCustomerCheckoutHeader, storefrontBackHeader } from './customer-checkout-header.mjs';
import { renderStoreInformation } from './store-information.mjs';
import { registerReviewAdmin } from './review-admin.mjs';
import { registerDeliveryAdmin } from './delivery-admin.mjs';
import { productReviews, productReviewStyles, readLegacyReviews } from './product-reviews.mjs';
import {productDetails, productActions, productCardOffer, productShareMetadata} from './product-details.mjs';
import { fontHead } from './font-head.mjs';
import { attachComparison, comparisonBack, comparisonLimit, comparisonPage, comparisonTable } from './product-comparison.mjs';
import { renderEmptyCart } from './empty-cart.mjs';
import { renderAccountPage, renderAccountAddresses, renderAccountSupport, subpage } from './account-page.mjs';
import { renderAccountOrders } from './account-orders.mjs';
import { registerOrderActions } from './order-actions.mjs';
import { orderStates, orderStateValues, orderTab, ordersUrl } from './order-state.mjs';
import { canViewDemoOrders, demoOrders, isDemoOrderId } from './order-demo.mjs';
import { renderProfilePage } from './account-profile-page.mjs';
import { profilePaths, readAccountProfile, readWallet, registerAccountProfile, syncAccountContact } from './account-profile-data.mjs';
import { authPage, authRoutes } from './auth-page.mjs';
import { hasRegistrationDemoSession, prepareRegistrationDemo, registrationDemoEnabled, signOutRegistrationDemo } from './registration-demo.mjs';
import { identityRequest, registerAccountAuth } from './account-auth.mjs';
import { brandImportedDocument, brandStoreHead, storeBrand, storeManifest, storeOrigin } from './store-brand.mjs';
import { activeCoupon, appliedCoupon, qualifyingCoupon, renderCartCoupon } from './cart-coupon.mjs';
import { applyStoreTheme, installStoreNotice, localizePage, localizeFragment, translate, englishReady, storeProgressHead, versionPresentationAssets } from './localization.mjs';
import { prepareMobileViewport } from './mobile-viewport.mjs';
import presentationAssets from '../../content/presentation-assets.mjs';
import { renderStoreDrawer } from './store-drawer.mjs';
import { searchPage, searchContent } from './search-page.mjs';
import express from 'express';
import { deliveryCities as deliveryLocations, currentDeliveryLocation } from './delivery-cities.mjs';
import { confirmedCartDelivery, deliveryBadgeState, deliveryEligibility, readDeliveryRule, renderDeliveryBadgeState } from './delivery-badges.mjs';
import { deliveryPage } from './delivery-page.mjs';
import { renderStoreHeader } from './store-header.mjs';
import { renderStoreBreadcrumb } from './store-breadcrumb.mjs';
import { brotliDecompressSync } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import * as cheerio from 'cheerio';
import { and, eq, desc, inArray, sql } from 'drizzle-orm';
import { formatProductCards } from './product-cards.mjs';
import { addCategoryListCardCopy, renderCategoryListing } from './category-listing.mjs';
import { categoryDirectoryPage } from './category-directory.mjs';
import { db } from '../../db/index.mjs';
import { carts, cartCoupons, checkoutDrafts, coupons, preferences, orders, messages, accountContacts, accountProfiles, accountSessions, reviews, visitorSessions } from '../../db/schema.ts';
import snapshots from '../../content/snapshots.mjs';
import catalog from '../../content/catalog.mjs';
import bilingualCatalog from '../../content/i18n/catalog.mjs';
import jarirIdentifiers from '../../content/jarir-identifiers.mjs';
import {renderBottomNavigation} from './bottom-navigation.mjs';
import categories from '../../content/categories.mjs';
const routes=snapshots;
const normalizedRoutes=new Map(Object.keys(routes).map(key=>[decodeURIComponent(key.replace(/\+/g,' ')),key]));
const productById=new Map(catalog.map(p=>[p.id,p]));
const productBySlug=new Map(catalog.map(p=>[p.slug,p]));
const app=express();
app.disable('x-powered-by');
app.get('/preview/registration',(_,res)=>registrationDemoEnabled?res.redirect(302,'/account.php'):res.sendStatus(404));
app.get('/favicon.ico',(_,res)=>res.redirect(302,storeBrand.image(64)));
app.get('/manifest.webmanifest',(req,res)=>res.type('application/manifest+json').send(storeManifest(req.query.lang==='en'?'en':'ar')));
// Missing static assets must not allocate visitor sessions or query customer data.
app.use((req,res,next)=>{
 if(/^\/(?:images|fonts|js|i18n-css|presentation-css|customer-checkout)\//.test(req.path)||/\.(?:css|js|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf)$/i.test(req.path))return res.sendStatus(404);
 next();
});
app.use(express.json({limit:'40kb'}),express.urlencoded({extended:false,limit:'40kb'}));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Number(v).toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2});
const currency=v=>`<span>${money(v)}</span><img class="currency-icon" src="/images/Saudi_Riyal_Symbol.svg" alt="ريال">`;
// Cart summary presentation only; order calculations retain their original precision.
const cartAmountMarkup=amount=>`<span>${amount}</span><img class="currency-icon" src="/images/Saudi_Riyal_Symbol.svg" alt="ريال">`;
const cartSummaryNumber=(value,discounted)=>Number(value).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:discounted?2:0});
const cartSummaryCurrency=(v,discounted=false)=>cartAmountMarkup(cartSummaryNumber(v,discounted));
const cartDiscountCurrency=discount=>cartAmountMarkup(`${cartSummaryNumber(discount/100,true)}<span class="cart-discount-minus">-</span>`);
const cartTotalMarkup=c=>cartSummaryCurrency(c.total,Boolean(c.coupon));
const sessionId=value=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value||'');
const accountCookieOptions={path:'/',httpOnly:true,secure:true,sameSite:'lax'};
const identityCookieOptions={path:'/',secure:true,sameSite:'lax'};
function identityAccessToken(req){
 const raw=req.headers.cookie?.split(';').map(cookie=>cookie.trim()).find(cookie=>cookie.startsWith('nf_jwt='))?.slice(7);
 try{return raw?decodeURIComponent(raw):'';}catch{return '';}
}
const hydrationJson=value=>JSON.stringify(value).replaceAll('<','\\u003c');
function hydrateStore($,prefs,cart){
 const {wishlist,addresses,defaultAddress}=prefs||{};
 $('head').append(`<script>window.storeStorage.hydrate(${hydrationJson({wishlist,addresses,defaultAddress})});window.storeCart.sync(${hydrationJson(cartResponse(cart))});</script>`);
}
app.use(async(req,res,next)=>{
 try{
 const started=performance.now();
 res.set({'Cache-Control':'private, no-store','Netlify-CDN-Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});
 if(req.method==='POST'){
  const origin=req.get('origin');if(origin&&new URL(origin).host!==req.get('host')&&new URL(origin).host!==req.get('x-forwarded-host'))return res.status(403).json({error:'طلب غير مسموح'});
 }
 const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(s=>{const i=s.indexOf('=');return i>0?[s.slice(0,i).trim(),s.slice(i+1)]:['','']}));
 let id=cookies.store_session;
 req.accountCookie=cookies.store_account;
 const [[guest],[session]]=await Promise.all([
  sessionId(id)?db.select({visitor:visitorSessions,prefs:preferences}).from(visitorSessions).leftJoin(preferences,eq(preferences.sessionId,visitorSessions.ownerId)).where(eq(visitorSessions.id,id)):[],
  sessionId(req.accountCookie)?db.select({userId:accountSessions.userId,name:accountSessions.name,expiresAt:accountSessions.expiresAt,firstName:accountProfiles.firstName}).from(accountSessions).leftJoin(accountProfiles,eq(accountProfiles.userId,accountSessions.userId)).where(eq(accountSessions.id,req.accountCookie)):[]
 ]);
 let visitor=guest?.visitor,languagePreference=guest?.prefs;
 if(!visitor){[visitor]=await db.insert(visitorSessions).values({}).returning();id=visitor.id;res.append('Set-Cookie',`store_session=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);}
 req.guestSession=visitor.ownerId;req.storeSession=visitor.ownerId;
 if(session&&session.expiresAt>new Date()){
  const firstName=(session.firstName??(session.name.includes('@')?'':session.name.trim().split(/\s+/)[0])).trim();
  req.accountUser={id:session.userId,name:session.name,firstName};req.storeSession=session.userId;
  [languagePreference]=await db.select().from(preferences).where(eq(preferences.sessionId,req.storeSession));
 }
 req.accountSessionExpired=sessionId(req.accountCookie)&&!req.accountUser;
 req.storePreferences=languagePreference;
 req.storeLanguage=englishReady&&(req.query.lang==='en'||req.query.lang!=='ar'&&languagePreference?.language==='en')?'en':'ar';
 const send=res.send.bind(res);
 // The storefront already owns a parsed document. Localise it directly instead
 // of serialising megabytes of markup only to parse the same tree a second time.
 res.sendPage=(document,path=req.path)=>{
  const presentationStarted=performance.now();
  const page=localizePage(document,req.storeLanguage,path,languagePreference?.accountDarkMode);
  res.append('Server-Timing',`session;dur=${(req.storeSessionDuration).toFixed(1)}, presentation;dur=${(performance.now()-presentationStarted).toFixed(1)}`);
  res.set('Content-Language',req.storeLanguage);
  return send(page);
 };
 req.storeSessionDuration=performance.now()-started;
 res.send=function(body){
  if(req.path!=='/admin/delivery'&&typeof body==='string'&&/^\s*(?:<!doctype html|<html)/i.test(body)){
   res.set('Content-Language',req.storeLanguage);body=localizePage(body,req.storeLanguage,req.path,languagePreference?.accountDarkMode);
  }
  return send(body);
 };
 next();}catch(e){next(e)}
});
// The standalone search page follows the same saved language as the storefront.
app.get('/search',async(req,res)=>{
 const $=cheerio.load(searchPage),location=currentDeliveryLocation(req.storePreferences?.deliveryLocation);
 renderDeliveryBadgeState($,location,deliveryEligibility(null));
 attachComparison($,comparisonIds(req.storePreferences?.comparison));
 hydrateStore($,req.storePreferences,await getCart(req));
 res.type('html').sendPage($);
});
app.post('/language',async(req,res)=>{
 const language=req.body.language;
 if(!['ar','en'].includes(language)||language==='en'&&!englishReady)return res.status(400).json({error:'اللغة غير متاحة حالياً'});
 await db.insert(preferences).values({sessionId:req.storeSession,language}).onConflictDoUpdate({target:preferences.sessionId,set:{language}});
 if(req.get('accept')?.includes('application/json'))return res.json({success:true,language});
 let target='/';
 try{const url=new URL(String(req.body.return||'/'),'https://store.invalid');if(url.origin==='https://store.invalid'&&url.pathname!=='/language'){url.searchParams.set('lang',language);target=url.pathname+url.search+url.hash;}}catch{}
 res.redirect(303,target);
});
app.post('/account/appearance',async(req,res)=>{
 const mode=req.body?.mode;
 if(mode!=='dark'&&mode!=='light')return res.sendStatus(400);
 const accountDarkMode=mode==='dark';
 await db.insert(preferences).values({sessionId:req.storeSession,accountDarkMode}).onConflictDoUpdate({target:preferences.sessionId,set:{accountDarkMode}});
 if(req.get('accept')?.includes('application/json'))return res.json({mode});
 res.redirect(303,`/account.php?lang=${req.storeLanguage}`);
});
async function getCart(req,connection=db){
 const rows=await connection.select({item:carts,coupon:{code:coupons.code,kind:coupons.kind,amount:coupons.amount,minimumSubtotal:coupons.minimumSubtotal}})
  .from(carts).leftJoin(cartCoupons,eq(cartCoupons.sessionId,carts.sessionId))
  .leftJoin(coupons,and(eq(coupons.code,cartCoupons.code),activeCoupon)).where(eq(carts.sessionId,req.storeSession));
 const items=rows.map(({item})=>({...item,product:productById.get(item.productId)})).filter(item=>item.product);
 const subtotal=items.reduce((s,r)=>s+Math.round(r.product.price*100)*r.quantity,0);
 const coupon=subtotal?appliedCoupon(rows[0]?.coupon,subtotal):null;
 return {items,subtotal,total:(subtotal-(coupon?.discount||0))/100,coupon,count:items.reduce((s,r)=>s+r.quantity,0)};
}
function cartResponse(c){return {success:true,cart_count:c.count,empty:!c.count,item_subtotals:Object.fromEntries(c.items.map(i=>[i.productId,currency(i.product.price*i.quantity)])),subtotal_html:cartSummaryCurrency(c.subtotal/100,Boolean(c.coupon)),grand_total_html:cartTotalMarkup(c),grand_total_formatted:money(c.total),discount_amount_html:c.coupon?cartDiscountCurrency(c.coupon.discount):currency(0),discount_percent:c.coupon?.percent??null,coupon_code:c.coupon?.code||''}}
async function addCartQuantity(connection,sessionId,productId,quantity){
 const [added]=await connection.insert(carts).values({sessionId,productId,quantity}).onConflictDoUpdate({
  target:[carts.sessionId,carts.productId],set:{quantity:sql`${carts.quantity} + ${quantity}`},setWhere:sql`${carts.quantity} + ${quantity} <= 99`
 }).returning({productId:carts.productId});
 return Boolean(added);
}
function addedCartItem(product,quantity,totalQuantity,eligibility){
 const copy=cheerio.load(cartProductCopy(product),null,false);
 const localized=selector=>{
  const node=copy(selector);
  return {ar:node.text().trim(),en:(node.attr('data-copy-en')||node.text()).trim()};
 };
 const delivery=confirmedCartDelivery(eligibility,product.id,totalQuantity);
 return {model:localized('.store-card-model'),details:localized('.store-card-details'),image:'/'+product.image,price:product.price,quantity,delivery};
}
function cartLimitError(req,res){
 return res.status(409).json({reason:'quantity_limit',error:req.storeLanguage==='en'?'Maximum quantity reached':'بلغت الحد الأقصى للكمية'});
}
const unavailableProduct=res=>res.status(404).json({reason:'product_unavailable',error:'المنتج غير متوفر حالياً'});
app.post('/add_to_cart.php',async(req,res)=>{
 const productId=Number(req.body.id),quantity=Number(req.body.qty),product=productById.get(productId);
 if(!product)return unavailableProduct(res);
 if(!Number.isInteger(quantity)||quantity<1||quantity>99)return res.status(400).json({error:'الكمية غير صحيحة',...(Number.isInteger(quantity)&&quantity>99?{reason:'quantity_limit'}:{})});
 const rule=readDeliveryRule(req.storePreferences?.deliveryLocation);
 const result=await db.transaction(async tx=>{
  if(!await addCartQuantity(tx,req.storeSession,productId,quantity))return null;
  return getCart(req,tx);
 });
 if(!result)return cartLimitError(req,res);
 const totalQuantity=result.items.find(item=>item.productId===productId).quantity;
 res.json({...cartResponse(result),added_item:addedCartItem(product,quantity,totalQuantity,deliveryEligibility(await rule))});
});
for(const endpoint of ['update_cart.php','update_cart_variant.php']){
 app.post('/'+endpoint,async(req,res)=>{
 const productId=Number(req.body.id),p=productById.get(productId);if(!p)return unavailableProduct(res);
 const where=and(eq(carts.sessionId,req.storeSession),eq(carts.productId,productId));
 if(endpoint==='update_cart_variant.php'){
  const variant=String(req.body.variant||'');if(!p.variants.includes(variant))return res.status(400).json({reason:'variant_unavailable',error:'النسخة المطلوبة غير متوفرة'});
  const [saved]=await db.update(carts).set({variant}).where(where).returning({productId:carts.productId});
  if(!saved)return res.status(404).json({reason:'cart_item_missing',error:'تعذر تحديث نسخة المنتج'});
 }else{
  const qty=Number(req.body.qty);if(!Number.isInteger(qty)||qty<0||qty>99)return res.status(400).json({error:'الكمية غير صحيحة',...(Number.isInteger(qty)&&qty>99?{reason:'quantity_limit'}:{})});
  if(qty===0)await db.delete(carts).where(where);
  else{
   const [saved]=await db.update(carts).set({quantity:qty}).where(where).returning({productId:carts.productId});
   if(!saved)return res.status(404).json({reason:'cart_item_missing',error:'تعذر تحديث الكمية'});
  }
 }
 const result=await getCart(req);
 if(!result.count)await db.delete(cartCoupons).where(eq(cartCoupons.sessionId,req.storeSession));
 res.json(cartResponse(result));
 });
}
async function createStoreSession(req,res,user){
 await syncAccountContact(user);
 if(req.accountUser?.id===user.id)return false;
 const id=randomUUID();
 await db.transaction(async tx=>{
  const guest=await tx.select().from(carts).where(eq(carts.sessionId,req.guestSession));
  for(const row of guest)await tx.insert(carts).values({...row,sessionId:user.id}).onConflictDoNothing();
  await tx.delete(carts).where(eq(carts.sessionId,req.guestSession));
  const [guestCoupon]=await tx.delete(cartCoupons).where(eq(cartCoupons.sessionId,req.guestSession)).returning({code:cartCoupons.code});
  if(guest.length&&guestCoupon)await tx.insert(cartCoupons).values({...guestCoupon,sessionId:user.id}).onConflictDoNothing();
  const [guestDraft]=await tx.delete(checkoutDrafts).where(eq(checkoutDrafts.sessionId,req.guestSession)).returning({details:checkoutDrafts.details});
  if(guestDraft)await tx.insert(checkoutDrafts).values({...guestDraft,sessionId:user.id}).onConflictDoUpdate({target:checkoutDrafts.sessionId,set:guestDraft});
  const[p]=await tx.select().from(preferences).where(eq(preferences.sessionId,req.guestSession));
  if(p)await tx.insert(preferences).values({...p,sessionId:user.id}).onConflictDoUpdate({target:preferences.sessionId,set:{
   wishlist:sql`(SELECT COALESCE(jsonb_agg(value ORDER BY first_seen), '[]'::jsonb) FROM (SELECT value, min(position) AS first_seen FROM jsonb_array_elements(${preferences.wishlist} || ${JSON.stringify(p.wishlist)}::jsonb) WITH ORDINALITY AS items(value, position) GROUP BY value ORDER BY first_seen LIMIT 200) AS merged)`,
   favoriteNotes:sql`${JSON.stringify(p.favoriteNotes)}::jsonb || ${preferences.favoriteNotes}`,
   accountDarkMode:sql`COALESCE(${preferences.accountDarkMode}, ${p.accountDarkMode})`,
   comparison:sql`(SELECT COALESCE(jsonb_agg(value ORDER BY first_seen), '[]'::jsonb) FROM (SELECT value, min(position) AS first_seen FROM jsonb_array_elements(${preferences.comparison} || ${JSON.stringify(p.comparison)}::jsonb) WITH ORDINALITY AS items(value, position) GROUP BY value ORDER BY first_seen LIMIT ${comparisonLimit}) AS merged)`
  }});
  if(p)await tx.update(preferences).set({wishlist:[],favoriteNotes:{},comparison:[]}).where(eq(preferences.sessionId,req.guestSession));
  await tx.insert(preferences).values({sessionId:user.id,language:req.storeLanguage}).onConflictDoUpdate({target:preferences.sessionId,set:{language:req.storeLanguage}});
  await tx.update(orders).set({sessionId:user.id}).where(eq(orders.sessionId,req.guestSession));
  if(sessionId(req.accountCookie))await tx.delete(accountSessions).where(eq(accountSessions.id,req.accountCookie));
  const [profile]=await tx.select().from(accountProfiles).where(eq(accountProfiles.userId,user.id));
  const name=profile?`${profile.firstName} ${profile.lastName}`:String(user.user_metadata?.full_name||user.email||'').slice(0,200);
  await tx.insert(accountSessions).values({id,userId:user.id,name,expiresAt:new Date(Date.now()+30*86400000)});
 });
 res.cookie('store_account',id,{...accountCookieOptions,maxAge:31*86400000});
 return true;
}
app.post('/api/account-session',async(req,res)=>{
 if(req.query.check==='1')return req.accountUser?res.json({success:true}):res.status(401).json({reason:'session-expired'});
 const token=identityAccessToken(req);
 if(!token)return res.status(401).json({reason:'session-expired'});
 const response=await identityRequest('user',{headers:{Authorization:'Bearer '+token}});
 if(response.status===429)return res.status(429).json({reason:'rate-limited'});
 if(response.status>=500)return res.status(503).json({reason:'sign-in-failed'});
 if(!response.ok)return res.status(401).json({reason:'session-expired'});
 const user=await response.json();
 if(!sessionId(user.id))return res.status(401).json({reason:'session-expired'});
 if(!(user.email_confirmed_at||user.confirmed_at))return res.status(403).json({reason:'email-unconfirmed'});
 const changed=await createStoreSession(req,res,user);
 return res.json({success:true,changed});
});
app.post('/api/account-session/logout',async(req,res)=>{
 if(!req.get('origin'))return res.sendStatus(403);
 const token=identityAccessToken(req);
 if(token){
  const response=await identityRequest('logout',{method:'POST',headers:{Authorization:'Bearer '+token}});
  if(!response.ok&&![401,403].includes(response.status))return res.status(503).json({reason:'sign-out-failed'});
 }
 await db.transaction(async tx=>{
  await tx.insert(preferences).values({sessionId:req.guestSession,language:req.storeLanguage}).onConflictDoUpdate({target:preferences.sessionId,set:{language:req.storeLanguage}});
  if(sessionId(req.accountCookie))await tx.delete(accountSessions).where(eq(accountSessions.id,req.accountCookie));
 });
 res.clearCookie('store_account',accountCookieOptions);
 for(const name of ['nf_jwt','nf_refresh'])res.clearCookie(name,identityCookieOptions);
 return res.json({success:true});
});
registerAccountAuth(app,createStoreSession);
registerAccountProfile(app,identityAccessToken);
app.post('/account/demo-sign-out',signOutRegistrationDemo);
// National-address integration is intentionally deferred; map and manual entry use their own paths.
app.get('/spl-na.php',(req,res)=>res.status(503).json({Addresses:[]}));
app.post('/api/reviews',async(req,res)=>{
 const b=req.body,rating=Number(b.rating),id=Number(b.product_id);
 const name=String(b.name||'').trim(),summary=String(b.summary||'').trim();
 if(!name||name.length>100||!summary||summary.length>160)return res.status(400).json({success:false,message:'يرجى إدخال الاسم الكامل والملخص ضمن الطول المحدد'});
 if(!productById.has(id)||!Number.isInteger(rating)||rating<1||rating>5||!String(b.comment||'').trim()||String(b.comment).length>1000)return res.status(400).json({success:false,message:'يرجى إدخال تقييم وتعليق صحيحين'});
 // The owner is resolved from a private visitor session or a verified account above.
 await db.insert(reviews).values({userId:req.storeSession,productId:id,name,summary,rating,comment:String(b.comment).trim(),status:'pending'});
 res.status(201).json({success:true,status:'pending',message:'شكراً لك على تقييمك'});
});
registerReviewAdmin(app, {db, reviews, productById, esc});
registerDeliveryAdmin(app, {productById, esc});
app.get('/c/:slug',(req,res)=>{const query=new URLSearchParams({slug:req.params.slug,lang:req.storeLanguage});res.redirect('/category.php?'+query);});
app.get('/api/cart',async(req,res)=>res.json(cartResponse(await getCart(req))));
registerOrderActions(app,{productById,sessionId,getCart,cartResponse,addedCartItems:async(req,items)=>{
 const eligibility=deliveryEligibility(await readDeliveryRule(req.storePreferences?.deliveryLocation));
 return items.map(({product,quantity,totalQuantity})=>addedCartItem(product,quantity,totalQuantity,eligibility));
}});
const deliveryCityById=new Map(deliveryLocations.map(city=>[city.id,city]));
app.get('/delivery-location',(_,res)=>{
 const page=cheerio.load(deliveryPage);
 prepareMobileViewport(page);
 versionPresentationAssets(page);
 res.type('html').send(page.html());
});
app.get('/api/header/locations',(req,res)=>{
 res.json(deliveryLocations.map(({id,name})=>({id,name})));
});
app.get('/api/header/location',(req,res)=>{
 res.json(currentDeliveryLocation(req.storePreferences?.deliveryLocation));
});
app.post('/api/header/location',async(req,res)=>{
 const cityId=req.body?.cityId;
 const city=deliveryCityById.get(Number(cityId));
 if(cityId!==null&&!city)return res.status(400).json({error:'يرجى اختيار مدينة صحيحة'});
 const location=city?{cityId:city.id,city:city.name}:null;
 await db.insert(preferences).values({sessionId:req.storeSession,deliveryLocation:location}).onConflictDoUpdate({target:preferences.sessionId,set:{deliveryLocation:location}});
 res.json(location?{...location,deliveryBadges:deliveryBadgeState(deliveryEligibility(await readDeliveryRule(location)))}:null);
});
app.get('/api/preferences',async(req,res)=>{
 res.json(req.storePreferences||{wishlist:[],addresses:[],defaultAddress:''});
});
app.post('/api/preferences',async(req,res)=>{
 const b=req.body,changes={};
 if(Array.isArray(b.wishlist))changes.wishlist=[...new Set(b.wishlist.map(Number))].filter(id=>productById.has(id)).slice(0,200);
 if(Array.isArray(b.addresses)&&b.addresses.some(address=>address?.shortAddress!=null&&address.shortAddress!==''&&
  (typeof address.shortAddress!=='string'||!/^[A-Za-z]{4}[0-9]{4}$/.test(address.shortAddress))))return res.status(422).json({reason:'invalid-short-address'});
 if(Array.isArray(b.addresses))changes.addresses=b.addresses.filter(a=>a&&typeof a==='object').slice(0,20).map(a=>{
  const fields=Object.fromEntries(['id','label','name','city','district','street','building','postal','notes','phone','formatted','lat','lng','updatedAt'].map(key=>[key,String(a[key]||'').slice(0,key==='id'?100:500)]));
  const shortAddress=a.shortAddress?.toUpperCase()||'';
  return {...fields,shortAddress};
 });
 if(typeof b.defaultAddress==='string')changes.defaultAddress=b.defaultAddress.slice(0,100);
 if(changes.addresses&&changes.defaultAddress!==undefined&&!changes.addresses.some(address=>address.id===changes.defaultAddress))changes.defaultAddress=changes.addresses[0]?.id||'';
 if(!Object.keys(changes).length)return res.status(400).json({error:'لا توجد تغييرات صالحة'});
 // Prune notes atomically with membership so removal cannot leave a note that
 // unexpectedly returns when the same product is added again.
 const updates={...changes};
 if(changes.wishlist)updates.favoriteNotes=sql`COALESCE((SELECT jsonb_object_agg(key,value) FROM jsonb_each(${preferences.favoriteNotes}) WHERE key IN (SELECT jsonb_array_elements_text(${JSON.stringify(changes.wishlist)}::jsonb))), '{}'::jsonb)`;
 await db.insert(preferences).values({sessionId:req.storeSession,...changes}).onConflictDoUpdate({target:preferences.sessionId,set:updates});res.json({success:true});
});
app.post('/api/favorites/:id/remove',async(req,res)=>{
 const productId=Number(req.params.id),quantity=req.body?.quantity,move=quantity!==undefined;
 if(!productById.has(productId))return unavailableProduct(res);
 if(move&&(!Number.isInteger(quantity)||quantity<1||quantity>MAX_FAVORITE_QTY))return res.status(400).json({error:'الكمية غير صحيحة'});
 const rule=move?readDeliveryRule(req.storePreferences?.deliveryLocation):null;
 const cartLimit=Symbol();
 const result=await db.transaction(async tx=>{
  const [removed]=await tx.update(preferences).set({
   wishlist:sql`COALESCE((SELECT jsonb_agg(item ORDER BY item_order) FROM jsonb_array_elements(${preferences.wishlist}) WITH ORDINALITY AS entries(item, item_order) WHERE item <> ${JSON.stringify(productId)}::jsonb), '[]'::jsonb)`,
   favoriteNotes:sql`${preferences.favoriteNotes} - ${String(productId)}`
  }).where(and(eq(preferences.sessionId,req.storeSession),sql`${preferences.wishlist} @> ${JSON.stringify([productId])}::jsonb`))
   .returning({sessionId:preferences.sessionId});
  if(!removed)return move?null:{success:true};
  if(!move)return {success:true};
  if(!await addCartQuantity(tx,req.storeSession,productId,quantity))throw cartLimit;
  return getCart(req,tx);
 }).catch(error=>{if(error===cartLimit)return cartLimit;throw error;});
 if(!result)return res.status(404).json({error:'المنتج غير موجود في المفضلة'});
 if(result===cartLimit)return cartLimitError(req,res);
 if(!move)return res.json(result);
 const totalQuantity=result.items.find(item=>item.productId===productId).quantity;
 res.json({...cartResponse(result),added_item:addedCartItem(productById.get(productId),quantity,totalQuantity,deliveryEligibility(await rule))});
});
// Notes belong to the resolved private visitor/account, never a client-supplied owner.
app.post('/api/favorites/:id/note',async(req,res)=>{
 const id=Number(req.params.id),note=req.body.note;
 if(!productById.has(id)||typeof note!=='string'||note.length>2000)return res.status(400).json({error:'يرجى إدخال ملاحظة لا تتجاوز 2000 حرف'});
 const favoriteNotes=note.trim()
  ? sql`jsonb_set(${preferences.favoriteNotes}, ARRAY[${String(id)}]::text[], ${JSON.stringify(note.trim())}::jsonb)`
  : sql`${preferences.favoriteNotes} - ${String(id)}`;
 const [saved]=await db.update(preferences).set({favoriteNotes}).where(and(eq(preferences.sessionId,req.storeSession),sql`${preferences.wishlist} @> ${JSON.stringify([id])}::jsonb`)).returning({sessionId:preferences.sessionId});
 if(!saved)return res.status(404).json({error:'المنتج غير موجود في المفضلة'});
 res.json({success:true,note:note.trim()});
});
const normalize=s=>String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f\u0640]/g,'').replace(/[٠-٩۰-۹]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.includes(c)?'٠١٢٣٤٥٦٧٨٩'.indexOf(c):'۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).toLowerCase();
const searchTextById=new Map(catalog.map(p=>[p.id,normalize([p.name,translate(p.name),/iPhone/i.test(translate(p.name))?'Apple':'',p.slug,...(p.variants||[]),...(p.variants||[]).map(translate)].join(' '))]));
function search(q){const words=normalize(q.q).split(/\s+/).filter(Boolean);return catalog.filter(p=>words.every(w=>searchTextById.get(p.id).includes(w))&&(!q.cat||p.categories.includes(categories.find(c=>String(c.id)===String(q.cat))?.slug||q.cat))&&(!q.min||p.price>=Number(q.min))&&(!q.max||p.price<=Number(q.max)));}
function comparisonIds(ids){
 return Array.isArray(ids)?[...new Set(ids.filter(id=>productById.has(id)))].slice(0,comparisonLimit):[];
}
async function comparisonRatings(products){
 const summaries=new Map();
 if(!products.length)return summaries;
 const rows=await db.select({id:reviews.productId,count:sql`count(*)`,total:sql`sum(${reviews.rating})`}).from(reviews)
  .where(and(inArray(reviews.productId,products.map(product=>product.id)),eq(reviews.status,'approved'))).groupBy(reviews.productId);
 for(const row of rows)summaries.set(row.id,{count:Number(row.count),total:Number(row.total)});
 for(const product of products){
  const html=snapshot('product.php?slug='+encodeURIComponent(product.slug));
  if(!html)continue;
  const legacy=readLegacyReviews(cheerio.load(html));
  if(!legacy.length)continue;
  const saved=summaries.get(product.id)||{count:0,total:0};
  summaries.set(product.id,{count:saved.count+legacy.length,total:saved.total+legacy.reduce((sum,review)=>sum+review.rating,0)});
 }
 return summaries;
}
function comparisonReturnPath(req){return comparisonBack(req.query.back,req.storeLanguage);}
async function comparisonResponse(req,ids){
 if(req.query.view!=='page')return {ids};
 const products=ids.map(id=>productById.get(id));
 return {ids,markup:comparisonTable(products,req.storeLanguage,await comparisonRatings(products),comparisonReturnPath(req),esc)};
}
app.get('/compare',async(req,res)=>{
 const products=comparisonIds(req.storePreferences?.comparison).map(id=>productById.get(id));
 const page=cheerio.load(comparisonPage(products,req.storeLanguage,await comparisonRatings(products),comparisonReturnPath(req),esc));
 brandStoreHead(page,req.storeLanguage);
 page('head').prepend(storeProgressHead);
 installStoreNotice(page);
 applyStoreTheme(page,req.storePreferences?.accountDarkMode);
 prepareMobileViewport(page,path=>presentationAssets[path]||path);
 versionPresentationAssets(page);
 res.set('Content-Language',req.storeLanguage).type('html').send(Buffer.from(page.html()));
});
app.get('/api/product-comparison',async(req,res)=>res.json(await comparisonResponse(req,comparisonIds(req.storePreferences?.comparison))));
app.post('/api/product-comparison',async(req,res)=>{
 const {action,id}=req.body||{};
 if(!['add','remove','clear'].includes(action)||(action!=='clear'&&!productById.has(id)))return res.sendStatus(400);
 const entry=JSON.stringify([id]);
 const comparison=action==='clear'?[]:action==='add'
  ? sql`CASE WHEN ${preferences.comparison} @> ${entry}::jsonb OR jsonb_array_length(${preferences.comparison}) >= ${comparisonLimit} THEN ${preferences.comparison} ELSE ${preferences.comparison} || ${entry}::jsonb END`
  : sql`COALESCE((SELECT jsonb_agg(value ORDER BY position) FROM jsonb_array_elements(${preferences.comparison}) WITH ORDINALITY AS items(value, position) WHERE value <> to_jsonb(${id}::integer)), '[]'::jsonb)`;
 const [saved]=await db.insert(preferences).values({sessionId:req.storeSession,comparison:action==='add'?[id]:[]})
  .onConflictDoUpdate({target:preferences.sessionId,set:{comparison}}).returning({comparison:preferences.comparison});
 const ids=comparisonIds(saved.comparison);
 res.json({...await comparisonResponse(req,ids),limitReached:action==='add'&&!ids.includes(id)});
});
const searchBatchSize=20;
app.get('/search_suggest.php',async(req,res)=>{
 const list=search(req.query),size=Math.min(40,Math.max(1,Number(req.query.page_size)||searchBatchSize)),page=Math.max(1,Number(req.query.page)||1),start=(page-1)*size,items=list.slice(start,start+size);
 const location=currentDeliveryLocation(req.storePreferences?.deliveryLocation);
 const deliveryBadges=deliveryBadgeState(deliveryEligibility(await readDeliveryRule(location)));
 res.json({items:items.map(p=>{const $=cheerio.load(p.card,null,false);formatProductCards($,undefined,{transferBottomSpace:true});return {id:p.id,name:req.storeLanguage==='en'?bilingualCatalog[p.id].name.en:p.name,image:p.image,html:localizeFragment($.html(),req.storeLanguage),url:'/product.php?slug='+encodeURIComponent(p.slug)}}),total:list.length,has_more:start+size<list.length,cityId:location?.cityId??null,deliveryBadges});
});
app.post('/api/coupon',async(req,res)=>{
 const owner=req.storeSession;
 if(req.body?.remove===true){
  await db.delete(cartCoupons).where(eq(cartCoupons.sessionId,owner));
  return res.json(cartResponse(await getCart(req)));
 }
 const code=typeof req.body?.code==='string'?req.body.code.trim().toUpperCase():'';
 const errors={missing_coupon:'يرجى إدخال كود الخصم',invalid_coupon:'كود الخصم غير صالح',expired_coupon:'انتهت صلاحية كود الخصم',inapplicable_coupon:'كود الخصم لا ينطبق على طلبك'};
 const invalid=(reason='invalid_coupon')=>res.status(400).json({error:errors[reason],reason});
 if(!code)return invalid('missing_coupon');
 if(!/^[A-Z0-9_-]{1,64}$/.test(code))return invalid();
 const result=await db.transaction(async tx=>{
  const cart=await getCart(req,tx);
  const coupon=cart.subtotal?await qualifyingCoupon(tx,owner,cart.subtotal,code):null;
  if(!coupon){
   const [match]=await tx.select({expired:sql`${coupons.expiresAt} <= now()`,started:sql`${coupons.startsAt} <= now()`}).from(coupons).where(eq(coupons.code,code));
   return {reason:match?.expired?'expired_coupon':match?.started?'inapplicable_coupon':'invalid_coupon'};
  }
  await tx.insert(cartCoupons).values({sessionId:owner,code}).onConflictDoUpdate({target:cartCoupons.sessionId,set:{code}});
  return cartResponse({...cart,coupon,total:(cart.subtotal-coupon.discount)/100});
 });
 if(result.reason)return invalid(result.reason);
 res.json(result);
});
const checkoutFields={'full-name':100,address:8000,phone:18};
const checkoutChoices={'pay-mode':['full','installments'],deposit:['1000','1500','2000'],months:['4','8','12','16','20','24']};
app.post('/api/checkout-draft',async(req,res)=>{
 const details={};
 for(const [id,max] of Object.entries(checkoutFields)){
  const value=req.body?.[id];
  if(typeof value!=='string'||value.length>max)return res.sendStatus(400);
  details[id]=value;
 }
 for(const [name,values] of Object.entries(checkoutChoices)){
  if(!values.includes(req.body?.[name]))return res.sendStatus(400);
  details[name]=req.body[name];
 }
 await db.insert(checkoutDrafts).values({sessionId:req.storeSession,details}).onConflictDoUpdate({target:checkoutDrafts.sessionId,set:{details}});
 res.sendStatus(204);
});
const orderLinks=(id,created=false)=>{
 const url='/order.php?id='+id;
 return {success:true,created,url,paymentUrl:'/payment/?order='+id};
};
app.post('/place_order.php',async(req,res)=>{
 const b=req.body;
 if(/^[0-9a-f-]{36}$/.test(b.order_key||'')){
  const [previous]=await db.select({id:orders.id}).from(orders).where(and(eq(orders.idempotencyKey,b.order_key),eq(orders.sessionId,req.storeSession)));
  if(previous)return res.json(orderLinks(previous.id));
 }
 const c=await getCart(req);const fail=(error,reason)=>res.status(400).json({error,reason});
 if(!c.count)return fail('سلة التسوق فارغة','empty_cart');
 if(b.expected_total!==undefined&&b.expected_total!==Math.round(c.total*100))return res.status(409).json({error:'تغيّر المبلغ الإجمالي',reason:'total_changed'});
 if(c.items.some(i=>i.product.variants.length&&!i.variant))return fail('يرجى اختيار نسخة الجهاز','variant_required');
 if(String(b.full_name||'').trim().length<3||String(b.address||'').trim().length<5)return fail('يرجى استكمال البيانات المطلوبة','required');
 if(!/^(?:\+?9665\d{8}|05\d{8})$/.test(b.whatsapp||''))return fail('رقم الجوال غير صحيح','invalid_phone');
 if(!/^[12]\d{9}$/.test(b.national_id||''))return fail('رقم الهوية غير صحيح','invalid_identity');
 if(!['full','installments'].includes(b.pay_mode))return fail('يرجى مراجعة خيارات الدفع','payment_options');
 const down=Number(b.down_payment||0),months=Number(b.installment_months||0);
 if(b.pay_mode==='installments'&&(![1000,1500,2000].includes(down)||down>=c.total||![4,8,12,16,20,24].includes(months)))return fail('يرجى مراجعة خيارات الدفع','payment_options');
 if(!/^[0-9a-f-]{36}$/.test(b.order_key||''))return fail('تعذر إتمام الطلب');
 const orderData={sessionId:req.storeSession,customerName:b.full_name.trim().slice(0,200),address:b.address.trim().slice(0,1000),phone:b.whatsapp,identityLastFour:b.national_id.slice(-4),items:c.items.map(i=>({id:i.productId,name:i.product.name,price:i.product.price,quantity:i.quantity,variant:i.variant})).sort((left,right)=>left.id-right.id),total:Math.round(c.total*100),couponCode:c.coupon?.code??null,discount:c.coupon?.discount||0,payMode:b.pay_mode,downPayment:b.pay_mode==='installments'?Math.round(down*100):0,months:b.pay_mode==='installments'?months:0};
 const saved=await db.transaction(async tx=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${req.storeSession}::text, 0))`);
  const [pending]=await tx.select({id:orders.id}).from(orders).where(and(eq(orders.status,'awaiting_payment_connection'),
   ...Object.entries(orderData).map(([key,value])=>key==='items'
    ? sql`${orders.items} @> ${JSON.stringify(value)}::jsonb AND ${orders.items} <@ ${JSON.stringify(value)}::jsonb`
    : sql`${orders[key]} IS NOT DISTINCT FROM ${value}`))).limit(1);
  if(pending)return pending;
  const [order]=await tx.insert(orders).values({...orderData,idempotencyKey:b.order_key}).onConflictDoNothing().returning({id:orders.id});
  return order&&{...order,created:true};
 });
 let order=saved;if(!order){[order]=await db.select({id:orders.id}).from(orders).where(and(eq(orders.idempotencyKey,b.order_key),eq(orders.sessionId,req.storeSession)));}
 if(!order)return fail('تعذر إتمام الطلب');
 res.json(orderLinks(order.id,Boolean(order.created)));
});
const paymentPreviewAdmin=requireStoreAdmin('/payment/',body=>`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>الدفع</title><main>${body}</main></html>`);
app.get('/payment/', (req,res,next)=>{
 if(req.query.order!==undefined)return next();
 if(isDeployPreview)return paymentPreviewAdmin(req,res,next);
 res.sendStatus(404);
},async(req,res)=>{
 const id=req.query.order;
 let order;
 if(id!==undefined){
  if(typeof id!=='string'||!sessionId(id))return res.status(404).type('text').send('الطلب غير موجود.');
  [order]=await db.select({id:orders.id,total:orders.total,payMode:orders.payMode,downPayment:orders.downPayment,months:orders.months})
   .from(orders).where(and(eq(orders.id,id),eq(orders.sessionId,req.storeSession),eq(orders.status,'awaiting_payment_connection')));
  if(!order)return res.status(404).type('text').send('الطلب غير موجود.');
 }
 const page=cheerio.load(paymentPage(order));
 brandStoreHead(page,'ar');
 prepareMobileViewport(page);
 versionPresentationAssets(page);
 res.set({
  'Content-Language':'ar',
  'Content-Security-Policy':"default-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy':'no-referrer',
  'X-Robots-Tag':'noindex',
 }).type('html').end(page.html());
});
app.post('/contact.php',async(req,res)=>{
 const {name,full_name,email,message}=req.body||{};
 const clean=value=>typeof value==='string'?value.trim():'';
 const fields={name:clean(name)||clean(full_name),email:clean(email),message:clean(message)};
 if(!fields.name||fields.name.length>200||fields.email.length>254||!/^\S+@\S+\.\S+$/.test(fields.email)||fields.message.length<5||fields.message.length>5000)return res.status(400).json({error:'يرجى استكمال بيانات الرسالة'});
 await db.insert(messages).values(fields);
 res.json({success:true,message:'تم إرسال رسالتك بنجاح'});
});
// Bounded cache of immutable presentation only; never cache personalized HTML.
const snapshotCache=new Map();
function snapshot(k){
 if(snapshotCache.has(k)){const value=snapshotCache.get(k);snapshotCache.delete(k);snapshotCache.set(k,value);return value;}
 const f=snapshots[k];if(!f)return null;
 const html=brotliDecompressSync(Buffer.from(f,'base64')).toString();
 snapshotCache.set(k,html);
 if(snapshotCache.size>16)snapshotCache.delete(snapshotCache.keys().next().value);
 return html;
}
const preparedSnapshots=new Map();
const preparedLimit=4_000_000;
let preparedSize=0;
function storeDocument(key){
 let entry=preparedSnapshots.get(key);
 if(entry){
  preparedSnapshots.delete(key);preparedSnapshots.set(key,entry);
  return cheerio.load(entry.template.root().clone()[0]);
 }
 const html=snapshot(key).replaceAll('https://mayasr-ksa.com',storeOrigin).replaceAll('https://identical-online-store.netlify.app',storeOrigin);
 const $=cheerio.load(html);
 brandImportedDocument($);
 $('.site-toast,#searchOverlay').remove();
 $('#toast').empty().removeClass('show').css('display','none');
 $('script:not([src])').each((_,node)=>{
  const code=$(node).html()||'';
  if(code.includes('Header progress bar controller')||code.includes('function buildSpecialLink(')||code.includes('window.__categories ='))$(node).remove();
 });
 $('style').each((_,node)=>$(node).text(($(node).html()||'').replace(/@font-face\s*\{[^}]*duCo_WHeadline16_Bd[^}]*\}/g,'')));
 $('link[href*="fonts.googleapis.com"],link[href*="fonts.gstatic.com"],link[href^="/fonts/tajawal.css"]').remove();
 if(key==='index.php'){
  $('section.products-section').each((_,node)=>{
   const section=$(node),header=section.children('.products-section-header');
   const navigation=header.children('.section-nav'),title=navigation.children('h2');
   const footer=section.children('.load-more'),viewAll=footer.children('a.load-more-btn');
   if(!title.length||!viewAll.length)return;
   section.addClass('home-product-section');
   header.removeClass('products-section-header').addClass('home-product-heading');
   viewAll.removeClass('load-more-btn').addClass('home-product-view-all');
   viewAll.wrapInner('<span class="home-product-view-all-label"></span>');
   header.append(title,viewAll);
   navigation.remove();
   footer.remove();
  });
 }
 if(html.length>preparedLimit)return $;
 while(preparedSnapshots.size&&(preparedSnapshots.size>=12||preparedSize+html.length>preparedLimit)){
  const oldest=preparedSnapshots.keys().next().value;
  preparedSize-=preparedSnapshots.get(oldest).size;preparedSnapshots.delete(oldest);
 }
 entry={template:$,size:html.length};
 preparedSnapshots.set(key,entry);preparedSize+=entry.size;
 return cheerio.load(entry.template.root().clone()[0]);
}
// Catalog-only markup is immutable across customers; never cache a cart or note.
const productCopyCache=new Map();
function cartProductCopy(product){
 if(productCopyCache.has(product.id))return productCopyCache.get(product.id);
 // Use the catalog's formatter so model/details, bilingual copy and price stay identical.
 const $=cheerio.load(`<div class="product-card"><div class="product-info"><a class="product-title" href="/product.php?slug=${encodeURIComponent(product.slug)}">${esc(product.name)}</a><div class="product-price"><span class="current-price"></span></div></div><button class="cart-fab" data-product-id="${product.id}" data-product-price-amount="${product.price}"></button></div>`);
 formatProductCards($);
 const markup=$('.product-title').prop('outerHTML')+$('.product-price').prop('outerHTML');
 productCopyCache.set(product.id,markup);return markup;
}
function cartDiscountMarkup(c){
 const coupon=c.coupon;
 return `<div class="sum-box cart-discount-row"${coupon?"":" hidden"}><span><span data-copy-ar="الخصم" data-copy-en="Discount">الخصم</span> <bdi class="cart-discount-rate" dir="ltr">${coupon?.percent!=null?`(${coupon.percent}%)`:""}</bdi></span><span class="amount cart-discount-amount">${coupon?cartDiscountCurrency(coupon.discount):""}</span></div>`;
}
function cartMarkup(c, language){return `<div class="cart-items">${c.items.map(i=>`<div class="cart2-item store-product-card${/^Samsung Galaxy S26 Ultra(?:[\s,]|$)/i.test(bilingualCatalog[i.productId]?.name?.en||'')?' cart-s26-ultra':''}" data-pid="${i.productId}"><div class="top-row"><a class="cart-product-image" href="/product.php?slug=${encodeURIComponent(i.product.slug)}"><img class="prod-img" src="/${esc(i.product.image)}" alt="${esc(i.product.name)}"></a><div class="name-qty product-info">${cartProductCopy(i.product)}</div></div><div class="cart-quantity" role="group" aria-label="كمية المنتج"><button type="button" class="cart-quantity-plus" aria-label="زيادة الكمية" ${i.quantity>=99?'disabled':''}>+</button><span class="cart-quantity-value" aria-live="polite">${i.quantity}</span><button type="button" class="cart-quantity-less" aria-label="${i.quantity===1?'حذف المنتج':'تقليل الكمية'}">${i.quantity===1?'<i class="fas fa-trash" aria-hidden="true"></i>':'−'}</button></div>${i.product.variants.length?`<div class="variant-pills">${i.product.variants.map(v=>`<button type="button" class="pill ${v===i.variant?'active':''}" data-variant="${esc(v)}">${esc(v)}</button>`).join('')}</div>`:''}</div>`).join('')}</div>${renderCartCoupon(c,language)}<section class="cart-amounts" aria-label="مبالغ الطلب"><div class="sum-box"><span>المجموع الفرعي</span><span class="amount cart-subtotal">${cartSummaryCurrency(c.subtotal/100,Boolean(c.coupon))}</span></div>${cartDiscountMarkup(c)}<div class="sum-box"><span>المبلغ الإجمالي</span><span class="amount total cart-total">${cartTotalMarkup(c)}</span></div></section><div class="sum-actions"><div class="cart-checkout-bar"><a class="btn-primary cart-checkout-button" href="checkout.php"><img src="/images/jarir/cart-title.svg" width="24" height="24" alt="" aria-hidden="true"><span>إنهاء التسوق</span></a><a class="btn-outline cart-continue-button" href="/">متابعة التسوق</a></div></div>`;}
// Keep the reference checkout header isolated from the shared storefront header.
app.get('/checkout.php',async(req,res)=>{
 const [cart,[draft]]=await Promise.all([getCart(req),db.select({details:checkoutDrafts.details}).from(checkoutDrafts).where(eq(checkoutDrafts.sessionId,req.storeSession))]);
 if(!cart.count)return res.redirect('/cart.php');
 if(cart.items.some(item=>item.product.variants.length&&!item.variant))return res.redirect('/cart.php?choose_variant=1');
 const $=cheerio.load(storeBrand.resolveCopy(customerCheckout));
 brandStoreHead($,'ar');
 $('link[as="font"][href^="/customer-checkout/fonts/"]').remove();
 $('head').prepend(fontHead);
 $('head').append('<link rel="stylesheet" href="/customer-checkout/field-focus.css">');
 prepareMobileViewport($);
 $('#payment-notice').remove();
 renderCustomerCheckoutHeader($,'.page-header-image','/cart.php');
 $('head').prepend(storeProgressHead);
 installStoreNotice($);
 $('head').append('<script src="/js/store-page.js" defer></script>');
 for(const id of Object.keys(checkoutFields)) if(draft?.details[id]!==undefined)$('#'+id).attr('value',draft.details[id]);
 for(const [name,values] of Object.entries(checkoutChoices)){
  const value=draft?.details[name];
  if(!values.includes(value))continue;
  const inputs=$(`input[name="${name}"]`).removeAttr('checked');
  inputs.filter(`[value="${value}"]`).attr('checked','');
 }
 if(draft?.details['pay-mode']==='full')$('#installments-panel').attr('hidden','');
 const total=Math.round(cart.total*100);
 const amount=cart.total.toLocaleString('ar-SA',{numberingSystem:'latn',useGrouping:false,maximumFractionDigits:2});
 // The reference keeps its summary hidden; retain that presentation while hydrating real data.
 $('.summary .product h3').text(cart.items.map(item=>item.product.name).join('، '));
 $('.summary .product p').text(cart.items.map(item=>[item.variant,`الكمية ${item.quantity}`].filter(Boolean).join(' · ')).join('، '));
 $('.summary .product > strong, .summary dl > div:first-child dd').html(`${cart.coupon?cart.subtotal/100:amount} <i class="currency-symbol" role="img" aria-label="ريال سعودي">ر.س</i>`);
 $('.summary-total > strong').html(`${amount} <i class="currency-symbol" role="img" aria-label="ريال سعودي">ر.س</i>`);
 const data=JSON.stringify({total,orderKey:randomUUID()}).replace(/</g,'\\u003c');
 $('head').append(`<script id="checkout-data" type="application/json">${data}</script>`);
 applyStoreTheme($,req.storePreferences?.accountDarkMode);
 versionPresentationAssets($);
 res.set('Content-Language','ar').type('html').end($.html());
});
app.get(authRoutes,(req,res)=>{
 const path=req.path.toLowerCase().replace(/\/$/,'');
 if(path==='/register.php')prepareRegistrationDemo(req,res);
 if(path==='/accept-invite.php')res.set('Referrer-Policy','no-referrer');
 res.set('Content-Language',req.storeLanguage).type('html').send(authPage(req));
});
let categoryDirectoryNavigation;
app.get('/categories.php',async(req,res)=>{
 const cart=await getCart(req);
 const $=cheerio.load(categoryDirectoryPage(esc));
 categoryDirectoryNavigation??=storeDocument('index.php')('.home-bottom-nav').toString();
 $('body').append(categoryDirectoryNavigation);
 $('a[href="cart.php"]').attr('href','/cart.php');
 renderBottomNavigation($,'categories.php',{cart:cart.count,favorites:(req.storePreferences?.wishlist||[]).length});
 res.type('html').sendPage($,'/categories.php');
});
app.get(['/p/:id',/.*/],async(req,res)=>{
 const shortProduct=req.params.id===undefined?null:productById.get(Number(req.params.id));
 if(req.params.id!==undefined&&!shortProduct)return res.sendStatus(404);
 const path=shortProduct?'product.php':req.path==='/'?'index.php':req.path.replace(/^\//,'');
 let k=path;
 if(['category.php','product.php'].includes(path)){
  let slug=shortProduct?.slug||String(req.query.slug||'');if(path==='product.php'&&!slug&&req.query.id)slug=productById.get(Number(req.query.id))?.slug||'';
  k=path+'?slug='+encodeURIComponent(slug);
 }else if(path==='special.php'&&String(req.query.type||''))k=path+'?type='+encodeURIComponent(String(req.query.type));
 // URLSearchParams and encodeURIComponent escape Arabic punctuation differently; normalize both.
 if(!routes[k]){try{k=normalizedRoutes.get(decodeURIComponent(k.replace(/\+/g,' ')))||k;}catch{}}
 const orderDetail=path==='order.php';
 const orderId=orderDetail&&typeof req.query.id==='string'?req.query.id:null;
 const isOrders=path==='orders.php'||orderDetail;
 const showDemoOrders=isOrders&&canViewDemoOrders(req.accountUser);
 const demoDetail=orderDetail&&showDemoOrders&&isDemoOrderId(orderId);
 if(orderDetail&&!sessionId(orderId)&&!demoDetail)return res.sendStatus(404);
 const tab=isOrders?orderTab(req.query.tab):'all';
 const isProfile=profilePaths.includes(path);
 const fromProfile=req.query.back==='/profile.php';
 if(isProfile)res.set('X-Robots-Tag','noindex');
 if(isProfile&&!req.accountUser)return res.redirect(302,`/login.php?${new URLSearchParams({lang:req.storeLanguage,redirect:`/${path}`})}`);
 if(isOrders)res.set('X-Robots-Tag','noindex');
 if(path==='orders.php'&&!req.accountUser)return res.redirect(302,`/login.php?${new URLSearchParams({lang:req.storeLanguage,redirect:ordersUrl({tab,fromProfile})})}`);
 if(path==='account.php'&&req.query.section==='reviews')return res.redirect(302,`/reviews.php?lang=${req.storeLanguage}`);
 const snapshotKey=isOrders?'cart.php':isProfile?'account.php':k;
 if(!Object.hasOwn(snapshots,snapshotKey))return res.status(404).type('html').send(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="/store.css"></head><body><p>الصفحة غير موجودة</p><a href="/">العودة للرئيسية</a></body></html>`);
 const deliveryLocation=currentDeliveryLocation(req.storePreferences?.deliveryLocation);
 const product=path==='product.php'?(shortProduct||productBySlug.get(decodeURIComponent(k.slice('product.php?slug='.length).replace(/\+/g,' ')))):null;
 const [currentCart,deliveryRule,productReviewList,$]=await Promise.all([
  getCart(req),readDeliveryRule(deliveryLocation),
  product?db.select().from(reviews).where(and(eq(reviews.productId,product.id),eq(reviews.status,'approved'))).orderBy(desc(reviews.createdAt),desc(reviews.id)):[],
  Promise.resolve().then(()=>storeDocument(snapshotKey))
 ]);
 $('.cart-count').text(currentCart.count).css('display',currentCart.count?'':'none');
 $('a[href="cart.php"]').attr('href','/cart.php');
 const prefs=req.storePreferences;
 const navigationCounts={cart:currentCart.count,favorites:(prefs?.wishlist||[]).length};
 const catalogHeader=['category.php','special.php','product.php'].includes(path);
 if(path!=='favorites.php'&&!renderStoreInformation($,path)){
  renderStoreHeader($,deliveryLocation,esc,req.accountUser,path==='index.php');
  // Keep the complete search control on the homepage only, including its alias.
  $('header.store-jarir-header').toggleClass('sj-internal',path!=='index.php');
 }
 if(path==='favorites.php'||catalogHeader){
  $('header.main-header').replaceWith(storefrontBackHeader(path==='favorites.php'&&fromProfile?'/profile.php':'/',catalogHeader));
  $('head').append(customerCheckoutHeaderStyles);
 }
 renderStoreDrawer($,esc,req.storeLanguage,req.originalUrl,navigationCounts,req.accountUser);
 hydrateStore($,prefs,currentCart);
 if(path==='account.php'){
  if(req.accountSessionExpired){
   $('.account-shell').attr('data-account-session-expired','');
   res.clearCookie('store_account',accountCookieOptions);
   for(const name of ['nf_jwt','nf_refresh'])res.clearCookie(name,identityCookieOptions);
  }
  const [demoSession,profile]=await Promise.all([
   req.accountUser?false:hasRegistrationDemoSession(req),
   req.accountUser?readAccountProfile(req,identityAccessToken(req)):null,
  ]);
  renderAccountPage($,{accountUser:req.accountUser,demoSession,profile,englishReady,language:req.storeLanguage,esc});
 }
 if(isProfile){
  const reviewPage=typeof req.query.page==='string'&&/^[1-9]\d{0,3}$/.test(req.query.page)?Number(req.query.page):1;
  const pageSize=20;
  const [profile,wallet,accountReviews]=await Promise.all([
   ['profile.php','edit-profile.php'].includes(path)?readAccountProfile(req,identityAccessToken(req)):null,
   path==='account-balance.php'?readWallet(req.accountUser.id):null,
   path==='reviews.php'?db.select().from(reviews).where(eq(reviews.userId,req.accountUser.id)).orderBy(desc(reviews.createdAt),desc(reviews.id)).offset((reviewPage-1)*pageSize).limit(pageSize+1):[],
  ]);
  renderProfilePage($,path,{profile,wallet,accountReviews:accountReviews.slice(0,pageSize),reviewPage,moreReviews:accountReviews.length>pageSize,productById,language:req.storeLanguage,esc},subpage);
 }
 if(path==='addresses.php'){
  const account=req.accountUser;
  const [contact]=account?await db.select({phone:accountContacts.phone}).from(accountContacts).where(eq(accountContacts.userId,account.id)):[];
  const name=account?.name?.includes('@')?'':account?.name;
  renderAccountAddresses($,{name,phone:contact?.phone,fromProfile});
 }
 if(path==='contact.php')renderAccountSupport($);
 if(req.accountUser)$('#openReview').attr('data-login','1');
 if(path==='index.php'){
  const reviewsSection=$('.reviews-section');
  reviewsSection.prev('.products-section').addClass('home-final-product-section');
  reviewsSection.remove();
  $('head').append('<link rel="stylesheet" href="/homepage-benefits.css?v=3">');
 }
 if(path==='product.php'){
  if(product){
   const copyForShare=bilingualCatalog[product.id];
   const shareDetails=copyForShare?.details[req.storeLanguage];
   const shareName=shareDetails
    ? `${copyForShare.model[req.storeLanguage].trim()} · ${shareDetails}`
    : copyForShare?.name[req.storeLanguage]||product.name;
   productShareMetadata($,product,shareName,req.storeLanguage,storeOrigin);
   const favorite=(prefs?.wishlist||[]).map(Number).includes(product.id);
   // Share the actual card copy and typography without changing catalog cards.
   const copy=cheerio.load(cartProductCopy(product),null,false);
   // Keep capacity and color inside one border, preserving each language's copy.
   copy('.store-card-details').each((_,node)=>{
    const details=copy(node);
    const ar=(details.attr('data-copy-ar')||details.text()).split(' · ');
    const en=(details.attr('data-copy-en')||details.text()).split(' · ');
    details.removeAttr('data-copy-ar data-copy-en').empty();
    ar.forEach((text,index)=>{
     if(index)details.append(' · ');
     details.append(copy('<span class="pdp-option-text"></span>').text(text).attr('data-copy-ar',text).attr('data-copy-en',en[index]||text));
    });
    details.wrapInner('<span class="pdp-options"></span>');
   });
   const identifiers=jarirIdentifiers[product.slug];
   if(identifiers?.productName===product.name){
    const fields=[['رقم الصنف','SKU',identifiers.sku],['رقم المنتج','Manufacturer Number',identifiers.manufacturerNumber],['الشركة','Brand',identifiers.company]];
    copy('.product-price').before(`<dl class="pdp-identifiers">${fields.map(([ar,en,value])=>`<div><dt data-copy-ar="${esc(ar)}" data-copy-en="${esc(en)}">${esc(ar)}</dt><dd dir="ltr" data-no-translate>${esc(value)}</dd></div>`).join('')}</dl>`);
   }
   copy('.product-price').append('<span class="pdp-price-tax" data-copy-ar="شامل ضريبة القيمة المضافة" data-copy-en="VAT included">شامل ضريبة القيمة المضافة</span>');
   copy('.product-price').after(productCardOffer()+productActions(product,favorite,esc));
   const title=copy('.product-title');
   title.replaceWith(`<h1 class="product-title pdp-title">${title.html()}</h1>`);
   copy('.product-title').after('<a class="pdp-more-link" href="#pdpDetails" aria-controls="pdpDetails"><span data-copy-ar="عرض أكثر" data-copy-en="Show more">عرض أكثر</span><svg viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="m1 1 9 9 9-9"/></svg></a>');
   $('.pdp-reference-info').addClass('store-product-card').html(`<div class="product-info">${copy.html()}</div>`);
   $('.product-page').addClass('store-product-preview');
   $('head').append('<link rel="stylesheet" href="/product-details.css?v=16"><script src="/js/product-details.js?v=19" defer></script>');
   // Remove both relocated benefits and terms, including their layout space.
   $('.product-page .info-card').filter((_,node)=>$(node).children('.info-list').length>0).remove();
   $('.product-page .pdp-rating-card,.product-page .trust-bar,#pdpShareBtn').remove();
   $('#pdpLightbox').attr({role:'dialog','aria-modal':'true','aria-label':req.storeLanguage==='en'?'Product images':'صور المنتج'});
   $('#pdpLightbox').append('<button type="button" class="pdp-lightbox-zoom" id="pdpLightboxZoom" aria-label="تكبير" aria-pressed="false">+</button><output class="pdp-lightbox-counter" id="pdpLightboxCounter" dir="ltr" aria-live="polite" aria-atomic="true"></output>');
   const chevron=direction=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${direction==='right'?'m9 5 7 7-7 7':'m15 5-7 7 7 7'}"/></svg>`;
   $('#pdpLightboxPrev').html(chevron('right'));
   $('#pdpLightboxNext').html(chevron('left'));
   $('#heroDots').remove();
   $('#heroZoomBtn').appendTo('#heroSlider');
   // Render the split purchase control with the catalog price before first paint.
   const purchase=$('#pdpAddBtn');
   purchase.closest('.qc-action-row').addClass('store-purchase');
   const purchaseRow=purchase.closest('.store-purchase');
   purchaseRow.wrap('<div class="store-purchase-bar"></div>');
   $('.store-purchase-bar').appendTo($('.product-page'));
   $('.product-page').append(productDetails(product,esc));
   $('.pdp-additional img').attr({loading:'lazy',decoding:'async'}).removeAttr('fetchpriority');
   purchaseRow.before(`<button type="button" class="store-purchase-favorite product-wishlist${favorite?' active':''}" data-product-id="${esc(product.id)}" aria-label="المفضلة" aria-pressed="${favorite}" onclick="toggleWishlist(this)"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg></button>`);
   purchase.attr('data-unit-price',String(product.price)).html(`<span class="store-purchase-copy"><span class="store-purchase-label" data-copy-ar="أضف إلى السلة" data-copy-en="Add to cart">أضف إلى السلة</span><span class="store-purchase-price" aria-live="polite" aria-atomic="true"><span id="pdpButtonTotal">${esc(Number(product.price).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:2}))}</span><img class="store-purchase-currency" src="/images/Saudi_Riyal_Symbol.svg" alt="ريال"></span></span><svg class="store-purchase-icon" aria-hidden="true" viewBox="0 0 40 44" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h5l4 24h19q3 0 4-4l1-5M27 7v14m-7-7h14"/><circle cx="15" cy="40" r="1.5" fill="currentColor"/><circle cx="31" cy="40" r="1.5" fill="currentColor"/></svg>`);
   $('#pdpQty').html([1,2,3,4].map(q=>`<option value="${q}">${q}</option>`).join(''));
   const legacyReviews=readLegacyReviews($);
   $('#reviews,#reviewModal,.reviews-carousel').remove();
   $('.pdp-details').append(productReviews(product,productReviewList,req.accountUser,esc,legacyReviews));
   $('#pdpTab-reviews').attr({'aria-controls':'pdpReviews','aria-expanded':'false'});
   $('head').append(productReviewStyles);
  }
 }
 // Insert saved cart data into the reference presentation.
 if(path==='cart.php'){
  const c=currentCart;
  if(path==='cart.php'){
   renderEmptyCart($);
   $('.cart-page').addClass('store-cart-page');
   $('.cart2-title').html(`<img src="/images/jarir/cart-title.svg" width="32" height="32" alt="" aria-hidden="true"><span>السلة</span><span class="cart-title-count" dir="rtl" aria-live="polite" aria-atomic="true">(<bdi class="cart-title-quantity">${c.count}</bdi> <span data-copy-ar="المنتجات" data-copy-en="products">المنتجات</span>)</span>`);
   $('head').append('<link rel="stylesheet" href="/cart.css?v=20261126-discount-minus">');
  }
  if(path==='cart.php'&&c.count){
   $('#emptyCart').css('display','none');$('.cart-page').append(cartMarkup(c,req.storeLanguage));
  }

 }
 if(path==='search.php'){
  const list=search(req.query),section=$('section.search-page').addClass('store-search-listing');
  $('.search-summary .term').text(req.query.q||'');$('.search-summary .count').text(list.length+' منتج');
  section.find('.products-grid').html(list.slice(0,searchBatchSize).map(p=>p.card).join('')||'<p>لا توجد نتائج</p>');
  if(list.length>searchBatchSize)section.append('<button data-search-retry type="button" hidden>إعادة المحاولة</button><div data-search-sentinel aria-hidden="true"></div>');
 }
 if(path==='favorites.php'){
  const ids=new Set((req.storePreferences?.wishlist||[]).map(Number));
  const list=catalog.filter(item=>ids.has(item.id));
  renderFavorites($,list,req.storePreferences?.favoriteNotes||{},esc,cartProductCopy,fromProfile);

 }
 if(isOrders){
  const detail=orderDetail;
  const states=!detail&&tab!=='all'?[orderStates[tab]]:orderStateValues;
  const fixtures=showDemoOrders&&(!detail||demoDetail)?demoOrders({productById,states,id:orderId,language:req.storeLanguage}):[];
  const savedOrders=demoDetail?[]:await db.select({id:orders.id,items:orders.items,total:orders.total,status:orders.status,payMode:orders.payMode,downPayment:orders.downPayment,months:orders.months,
   ...(detail?{address:orders.address}:{})
  }).from(orders).where(and(eq(orders.sessionId,req.storeSession),inArray(orders.status,states),detail?eq(orders.id,orderId):undefined)).orderBy(desc(orders.createdAt),desc(orders.id));
  const list=[...fixtures,...savedOrders];
  if(detail&&!list.length)res.status(404);
  const profile=detail&&list.length&&req.accountUser?await readAccountProfile(req,identityAccessToken(req)):null;
  renderAccountOrders($,{list,detail,profile,tab,language:req.storeLanguage,esc,productById,bilingualCatalog,fromProfile});
 }
 if(path==='category.php')renderCategoryListing($,req.query.sort);
 // Apply the same card presentation after favorites and search have populated their grids.
 const delivery=deliveryEligibility(deliveryRule);
 renderDeliveryBadgeState($,deliveryLocation,delivery);
 if($('.product-card .cart-fab').length)formatProductCards($,undefined,{transferBottomSpace:path==='index.php'||path==='search.php',deliveryLimits:delivery.limits});
 if(path==='category.php')addCategoryListCardCopy($);
 const cartProductIds=new Set(currentCart.items.map(item=>String(item.productId)));
 $('.store-product-card .cart-fab').each((_,node)=>{
  const button=$(node);
  if(cartProductIds.has(button.attr('data-product-id')))
   button.addClass('store-card-in-cart').attr('aria-label',req.storeLanguage==='en'?'Remove from cart':'إزالة من السلة');
 });
 // Search dialogs can insert cards even on pages without an initial product grid.
 $('body').append(searchContent.replace('id="ssPage"', 'id="ssPage" hidden'));
 $('head').prepend('<link rel="stylesheet" href="/store-search.css"><script src="/js/store-search.js" defer></script>');
 $('head').append('<link rel="stylesheet" href="/product-cards.css"><script src="/js/product-cards.js" defer></script>');
 if(path==='product.php')$('head').append('<link rel="stylesheet" href="/product-preview.css?v=32">');
 renderStoreBreadcrumb($,path);
 if(path==='edit-profile.php'||path==='change-password.php')$('.home-bottom-nav').remove();
 else renderBottomNavigation($,isProfile?'account.php':path,navigationCounts);
 attachComparison($,comparisonIds(req.storePreferences?.comparison));
 res.type('html').sendPage($,shortProduct?'/product.php':req.path);
});
app.use((err,req,res,next)=>{
 if(res.headersSent)return next(err);
 // Never log request bodies, cookies, query strings or database error details.
 const surface=req.path.startsWith('/api/')?'api':/^\/(?:product\.php|p\/)/.test(req.path)?'product':/^\/(?:checkout\.php|payment\/)/.test(req.path)?'checkout':req.path==='/'?'home':'store';
 console.error('Store request failed',{method:req.method,surface,stage:req.storeLanguage?'render-or-route':'session',softNavigation:req.get('X-Store-Navigation')==='1',code:'STORE_REQUEST_FAILED'});
 res.status(500).set({'Cache-Control':'private, no-store','Netlify-CDN-Cache-Control':'no-store'});
 if(req.path.startsWith('/api/auth/')||req.path.startsWith('/api/account/')||['/api/account-session','/api/account-session/logout'].includes(req.path))return res.json({reason:'request-failed'});
 const documentRequest=req.get('sec-fetch-dest')==='document'||req.get('accept')?.includes('text/html')||
  (req.method==='GET'&&!req.path.startsWith('/api/')&&!['/search_suggest.php','/spl-na.php'].includes(req.path)&&!req.get('accept')?.includes('application/json'));
 if(!documentRequest)return res.json({error:req.storeLanguage==='en'?'Could not complete the action':'تعذر إتمام العملية'});
 const english=req.storeLanguage==='en'||req.query.lang==='en';
 res.set('Content-Language',english?'en':'ar').type('html');
 // Bypass the presentation wrapper: it may be the source of the original error.
 const page=cheerio.load(`<!doctype html><html lang="${english?'en':'ar'}" dir="${english?'ltr':'rtl'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${fontHead}<link rel="stylesheet" href="/store.css"><title>${english?'Please try again':'يرجى المحاولة مجدداً'}</title></head><body><main><h1>${english?'We couldn’t load this page':'تعذر تحميل الصفحة'}</h1><p>${english?'Please try again shortly.':'يرجى المحاولة مجدداً بعد قليل.'}</p><a href="">${english?'Try again':'إعادة المحاولة'}</a> · <a href="/?lang=${english?'en':'ar'}">${english?'Home':'الرئيسية'}</a></main></body></html>`);
 brandStoreHead(page,english?'en':'ar');
 prepareMobileViewport(page,path=>presentationAssets[path]||path);
 return res.end(page.html());
});
export default app;
