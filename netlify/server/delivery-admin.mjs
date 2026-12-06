import categories from '../../content/categories.mjs';
import { readSharedDeliveryRule,saveSharedDeliveryRule } from './delivery-badges.mjs';
import { requireStoreAdmin } from './store-admin.mjs';

const path='/admin/delivery';
const weekdays=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const readDays=value=>{
 const days=Array.isArray(value)?value:[value];
 return days.length&&days.every(day=>typeof day==='string'&&/^[0-6]$/.test(day))?[...new Set(days.map(Number))].sort():null;
};
const datePattern=/^[1-9]\d{3}-\d{2}-\d{2}$/;
const validDate=date=>{
 if(!datePattern.test(date))return false;
 const parsed=new Date(`${date}T00:00:00Z`);
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===date;
};
const sameOrigin=req=>{
 try{return [req.get('host'),req.get('x-forwarded-host')].includes(new URL(req.get('origin')).host);}
 catch{return false;}
};

export function registerDeliveryAdmin(app,{productById,esc}){
 const bySection=new Map();
 for(const product of productById.values()){
  const section=product.categories?.[0]||product.category||'other';
  if(!bySection.has(section))bySection.set(section,[]);
  bySection.get(section).push(product);
 }
 const categoryNames=new Map(categories.map(({slug,name})=>[slug,name]));
 const shell=body=>`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>إدارة التوصيل غداً</title><link rel="stylesheet" href="/fonts/tajawal.css"><link rel="stylesheet" href="/review-admin.css"><style>
 .delivery-settings{display:block}.delivery-settings fieldset{border:1px solid #dde3e9;margin:0 0 18px;padding:18px;min-width:0;background:white;border-radius:10px}.delivery-settings input:not([type="checkbox"]),.delivery-settings textarea{font:inherit;border:1px solid #bdcbd5;border-radius:6px;padding:4px 8px}.delivery-settings input:focus-visible,.delivery-settings textarea:focus-visible,.delivery-settings summary:focus-visible{outline:2px solid #638273;outline-offset:2px}.delivery-settings textarea{box-sizing:border-box;width:100%;max-width:30rem}.delivery-days{display:flex;flex-wrap:wrap;gap:4px 16px}.delivery-settings details{padding:10px 0;border-top:1px solid #dde3e9}.delivery-settings summary{cursor:pointer}.delivery-products label{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:7px 0}.delivery-products input{width:4rem;flex:none}.delivery-product-id{color:#4d5961;font-size:.9em}
 </style></head><body><main><h1>إدارة التوصيل غداً</h1>${body}</main></body></html>`;
 const adminOnly=requireStoreAdmin(path,shell);
 const render=(rule,updated=false)=>{
  const quantities=new Map(rule.products.map(({id,maxQuantity})=>[id,maxQuantity]));
  const time=`${String(Math.floor(rule.cutoffMinute/60)).padStart(2,'0')}:${String(rule.cutoffMinute%60).padStart(2,'0')}`;
  const dayFields=(name,selected=[])=>weekdays.map((day,index)=>`<label><input type="checkbox" name="${name}" value="${index}"${selected.includes(index)?' checked':''}> ${day}</label>`).join('');
  const productFields=[...bySection].map(([slug,products])=>{
   const count=products.filter(({id})=>quantities.has(id)?quantities.get(id)>0:rule.allProductsEligible).length;
   return `<details><summary>${esc(categoryNames.get(slug)??(slug==='other'?'منتجات أخرى':slug))} (${count} مؤهل)</summary><div class="delivery-products">${products.map(({id,name})=>`<label><span>${esc(name)} <bdi class="delivery-product-id">#${id}</bdi></span><input type="number" min="0" max="99" step="1" dir="ltr" name="product_${id}" value="${esc(quantities.get(id)??'')}" aria-label="الكمية القصوى: ${esc(name)}"></label>`).join('')}</div></details>`;
  }).join('');
  return shell(`<p>تسري هذه القاعدة على جميع مدن المتجر. تظهر الشارة بعد اختيار المدينة إذا وافق الطلب الجدول، وعلى ما يصل إلى سبعة منتجات مؤهلة في كل قسم.</p>
 ${updated?'<p role="status">تم حفظ إعدادات التوصيل لجميع المدن.</p>':''}
 <form class="delivery-settings" method="post" action="${path}">
 <fieldset><legend>حالة الشارة</legend><label><input type="checkbox" name="enabled" value="1"${rule.enabled?' checked':''}> تفعيل شارة «التوصيل غداً»</label></fieldset>
 <fieldset><legend>الجدول التشغيلي</legend><label for="cutoff">آخر وقت لقبول الطلبات (بتوقيت الرياض)</label> <input type="text" id="cutoff" name="cutoff" required dir="ltr" placeholder="HH:MM" pattern="([01][0-9]|2[0-3]):[0-5][0-9]|24:00" maxlength="5" value="${time}"><p>استخدم 24:00 إذا كان قبول الطلبات مستمراً حتى نهاية اليوم.</p>
 <p id="order-days-label">أيام قبول الطلبات</p><div class="delivery-days" role="group" aria-labelledby="order-days-label">${dayFields('orderDays',rule.orderDays)}</div>
 <p id="delivery-days-label">أيام التوصيل</p><div class="delivery-days" role="group" aria-labelledby="delivery-days-label">${dayFields('deliveryDays',rule.deliveryDays)}</div>
 <p><label for="closed-dates">تواريخ الاستثناء (تاريخ واحد في كل سطر بصيغة YYYY-MM-DD)</label></p><textarea id="closed-dates" name="closedDates" rows="3" dir="ltr">${esc(rule.closedDates.join('\n'))}</textarea></fieldset>
 <fieldset><legend>المنتجات المؤهلة والكميات</legend><label><input type="checkbox" name="allProductsEligible" value="1"${rule.allProductsEligible?' checked':''}> جميع المنتجات مؤهلة افتراضياً</label>
 <p>الكمية 0 تستبعد المنتج من الشارة. إذا حددت حداً لكل طلب، تظهر الشارة في نافذة تأكيد الإضافة فقط إذا لم تتجاوزه كمية المنتج في السلة. الحقل الفارغ يتبع الأهلية الافتراضية دون حد توصيل خاص بالمنتج.</p>${productFields}</fieldset>
 <button type="submit">حفظ إعدادات التوصيل</button></form>`);
 };
 app.get(path,adminOnly,async(req,res)=>{
  res.type('html').send(render(await readSharedDeliveryRule(),req.query.saved==='1'));
 });
 app.post(path,adminOnly,async(req,res)=>{
  if(!sameOrigin(req))return res.sendStatus(403);
  const body=req.body??{},bad=message=>res.status(400).type('html').send(shell(`<p role="alert">${message}</p><a href="${path}">العودة إلى الإعدادات</a>`));
  const {cutoff}=body;
  if(typeof cutoff!=='string'||!/^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(cutoff)||cutoff==='00:00')return bad('أدخل وقت إغلاق صالحاً بين 00:01 و24:00.');
  const [hour,minute]=cutoff.split(':').map(Number);
  const orderDays=readDays(body.orderDays),deliveryDays=readDays(body.deliveryDays);
  if(!orderDays||!deliveryDays)return bad('اختر يوماً واحداً على الأقل لقبول الطلبات ويوماً واحداً على الأقل للتوصيل.');
  if(typeof body.closedDates!=='string')return bad('قائمة تواريخ الاستثناء غير صالحة.');
  const closedDates=[...new Set(body.closedDates.trim().split(/\s+/).filter(Boolean))].sort();
  if(!closedDates.every(validDate))return bad('أدخل تواريخ استثناء صالحة بصيغة YYYY-MM-DD.');
  const products=[];
  for(const [key,value] of Object.entries(body)){
   if(!key.startsWith('product_'))continue;
   const id=Number(key.slice(8));
   if(!productById.has(id)||key!==`product_${id}`||typeof value!=='string'||value!==''&&!/^(?:0|[1-9]\d?)$/.test(value))return bad('راجع الكميات؛ أدخل رقماً من 0 إلى 99 أو اترك الحقل فارغاً.');
   if(value!=='')products.push({id,maxQuantity:Number(value)});
  }
  await saveSharedDeliveryRule({enabled:body.enabled==='1',allProductsEligible:body.allProductsEligible==='1',cutoffMinute:hour*60+minute,orderDays,deliveryDays,closedDates,products});
  res.redirect(303,`${path}?saved=1`);
 });
}
