import { overviewIcon } from './profile-overview-icons.mjs';
import { signupPasswordMaxBytes, signupPasswordPattern } from '../signup-password.mjs';
import { passwordEye, signupRulesList, signupRulesStyles } from './password-fields.mjs';
import { refinedPageStyles, regularIcon } from './refined-page.mjs';
import { productReviewStyles } from './product-reviews.mjs';
import { profileHeaderBackIcon } from './customer-checkout-header.mjs';

const glyphs={
 edit:'<path d="M2 21a8 8 0 0 1 10.821-7.487"/><path d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/><circle cx="10" cy="8" r="5"/>',
 receipt:'<path d="M5 3.5 7.3 5l2.4-1.5L12 5l2.3-1.5L16.7 5 19 3.5v17L16.7 19l-2.4 1.5L12 19l-2.3 1.5L7.3 19 5 20.5zM9 9h6m-6 3.5h6"/><path class="profile-icon-accent" d="M9 16h3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 compare:'<path d="M8 3 4 7l4 4M4 7h16m-4 14 4-4-4-4m4 4H4"/>',
 heart:'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
 logout:'<path d="m16 17 5-5-5-5m5 5H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
 mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
 next:'<path d="m15 18-6-6 6-6"/>',
 back:'<path d="m9 18 6-6-6-6"/>',
 close:'<path d="M18 6 6 18m0-12 12 12"/>',
};

const iconSet=(shapes,weight)=>(name,kind='')=>`<svg class="profile-icon ${kind}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
const icon=iconSet(glyphs,1.75);
const balanceWalletIcon=`<svg class="profile-icon profile-wallet-icon" viewBox="112 249 300 300" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
 <path d="M305 326v-39q0-19-20-19H163c-19 0-32 13-32 32v200c0 19 10 29 30 29h170c19 0 32-12 32-31v-41M189 326h142c19 0 32 13 32 32v41" stroke="#252b30" stroke-width="13"/>
 <rect x="304" y="399" width="88" height="58" rx="13" stroke="#ed1c24" stroke-width="14"/>
</svg>`;
const passwordEditIcon='<svg class="refined-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6m0 3H2"/><path d="m10 14 1-4.5 7-7a1.5 1.5 0 0 1 2.1 0l1.4 1.4a1.5 1.5 0 0 1 0 2.1l-7 7Z"/></svg>';
export const profilePageIcon=iconSet({
 user:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 edit:'<path d="M21 11.6v.4a9 9 0 1 1-8-8.94M6.25 18.9a6.4 6.4 0 0 1 11.5 0"/><circle cx="12" cy="11.25" r="3.75"/><circle cx="18.75" cy="5.25" r="1.65"/><path d="M18.75 3.6V2.7m0 5.1v-.9m1.43-2.48.78-.45m-4.42 2.55.78-.45m2.86 0 .78.45m-4.42-2.55.78.45"/>',
 orders:'<rect x="3" y="4.5" width="18" height="15" rx=".75"/><path d="M8.25 8.25a3.75 3.75 0 0 0 7.5 0"/>',
 address:'<path d="M19.5 9.75c0 6-7.5 12-7.5 12s-7.5-6-7.5-12a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="9.75" r="3"/>',
 wallet:'<path d="M4 6.5V17.25A1.75 1.75 0 0 0 5.75 19H20a1 1 0 0 0 1-1V7.5H5.75A1.75 1.75 0 0 1 5.75 4H18"/><circle cx="16.9" cy="13.2" r=".95" fill="currentColor" stroke="none"/>',
 compare:'<path d="m6.5 4.5-3 3 3 3m-3-3h16m-2 6 3 3-3 3m3-3h-16"/>',
 heart:'<path d="M12 21s-9.75-5.45-9.75-11.4A5 5 0 0 1 12 8.2a5 5 0 0 1 9.75 1.4C21.75 15.55 12 21 12 21Z"/>',
 star:'<path d="m12 2.35 3.03 6.5 7.02.56-5.35 4.65 1.65 7.1L12 17.2l-6.35 3.96 1.65-7.1-5.35-4.65 7.02-.56L12 2.35Z"/>',
 logout:'<path d="M10.5 3.75h-6v16.5h6m0-8.25H21m-4-4 4 4-4 4"/>',
 language:'<path d="M12.5 7h6.75A1.75 1.75 0 0 1 21 8.75v10.5A1.75 1.75 0 0 1 19.25 21h-6.5A1.75 1.75 0 0 1 11 19.25V17"/><rect x="3" y="3" width="9.5" height="14" rx="1.75"/><path d="m5.4 13 2.35-6 2.35 6m-4.1-1.6h3.5M14 12h5m-2.5-1.5V12m1.4 0a7.1 7.1 0 0 1-3.85 5.4m.55-3.45a7.6 7.6 0 0 0 4.25 3.45"/>',
 support:'<path d="M4.5 12.25v-1.5a7.5 7.5 0 0 1 15 0v1.5m0 6a3.3 3.3 0 0 1-3.25 2.5H13"/><rect x="3.25" y="12" width="4.5" height="6.5" rx="2.25"/><rect x="16.25" y="12" width="4.5" height="6.5" rx="2.25"/>',
 payment:'<rect x="2.75" y="5" width="18.5" height="14" rx="2.5"/><path d="M3 9.75h18M6 15h3.5m2.75 0h1.5"/>',
 mobile:'<rect x="6" y="2.75" width="12" height="18.5" rx="2.25"/><path d="M11.25 17.75h1.5"/>',
 next:'<path d="m15.5 4.5-7.5 7.5 7.5 7.5"/>',
 back:glyphs.back,
},1.35);
const copy=(ar,en)=>`<span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span>`;
const row=(href,glyph,ar,en,kind='',drawIcon=icon)=>`<a class="profile-row ${kind}" href="${href}">${drawIcon(glyph)}${copy(ar,en)}${drawIcon('next','profile-chevron')}</a>`;
const primary=(ar,en,disabled=false)=>`<button type="submit" class="profile-primary"${disabled?' disabled':''}>${copy(ar,en)}</button>`;
const heading={
 'profile.php':['ملفي الشخصي','My profile','/account.php'],
 'edit-profile.php':['تعديل الملف الشخصي','Edit profile','/profile.php'],
 'change-password.php':['تغيير كلمة المرور','Change password','/edit-profile.php'],
 'account-balance.php':['رصيد الحساب','Account balance','/profile.php'],
 'reviews.php':['تقييماتي','My reviews','/profile.php'],
};

export function profileAssets($,isOverview=false){
 const license=isOverview?'/vendor/phosphor/LICENSE':'/customer-checkout/vendor/lucide/LICENSE';
 $('head').append(`<link rel="stylesheet" href="/store-profile.css?v=20261128-profile-alignment"><link rel="license" href="${license}"><script defer src="/js/store-profile.js"></script>`);
}

export function profileCard(profile,esc,isOverview=false){
 const phone=profile.phone?`${profile.phone.slice(0,5)} ••••• ${profile.phone.slice(-3)}`:'';
 const detail=(glyph,ar,en,value)=>`<div class="profile-contact">${isOverview?'':icon(glyph)}<dt class="profile-sr">${copy(ar,en)}</dt><dd>${value?`<bdi dir="ltr" data-customer-content>${esc(value)}</bdi>`:copy('غير مضاف','Not added')}</dd></div>`;
 return `<section class="profile-card profile-identity"><div class="profile-avatar">${profilePageIcon('user')}</div><div class="profile-identity-text">
  <h2>${profile.name?`<bdi data-customer-content>${esc(profile.name)}</bdi>`:copy('حسابي','My account')}</h2>
  <dl>${detail('phone','رقم الجوال','Mobile number',phone)}${detail('mail','البريد الإلكتروني','Email',profile.email)}</dl></div></section>`;
}

export const profileEntry=()=>row('/profile.php','user','ملفي الشخصي','My profile','account-row profile-entry',(name,kind)=>name==='user'?profilePageIcon(name,'account-section-icon'):icon(name,kind));

function dialog(name,ar,en,body,drawIcon=icon){
 return `<dialog class="profile-dialog" id="profile-${name}" aria-labelledby="profile-${name}-title"><div class="profile-dialog-head"><h2 id="profile-${name}-title">${copy(ar,en)}</h2><button class="profile-close" type="button" data-profile-close>${drawIcon('close')}<span class="profile-sr">${copy('إغلاق','Close')}</span></button></div>${body}</dialog>`;
}

function overview(profile,esc){
 const option=(href,glyph,ar,en)=>row(href,glyph,ar,en,'',profilePageIcon);
 return `${profileCard(profile,esc,true)}<nav class="profile-options" aria-labelledby="profile-title">
  ${option('/edit-profile.php','edit','تعديل الملف الشخصي','Edit profile')}
  ${option('/orders.php?back=%2Fprofile.php','orders','طلباتي','My orders')}
  ${option('/addresses.php?back=%2Fprofile.php','address','عنواني','My address')}
  ${option('/account-balance.php','wallet','رصيد الحساب','Account balance')}
  ${option('/compare?back=%2Fprofile.php','compare','المقارنة','Compare')}
  ${option('/favorites.php?back=%2Fprofile.php','heart','المفضلة','Favorites')}
  ${option('/reviews.php','star','تقييماتي','My reviews')}
  <button class="profile-row profile-signout" type="button" data-profile-open="logout" aria-haspopup="dialog" aria-controls="profile-logout">${profilePageIcon('logout')}${copy('تسجيل الخروج','Sign out')}${profilePageIcon('next','profile-chevron')}</button>
 </nav>${dialog('logout','تسجيل الخروج','Sign out',`<p>${copy('هل ترغب في تسجيل الخروج من حسابك؟','Would you like to sign out of your account?')}</p>
  <form method="post" action="/api/account-session/logout" data-profile-form="logout" class="profile-dialog-actions"><button class="profile-secondary" type="button" data-profile-close autofocus>${copy('إلغاء','Cancel')}</button>${primary('تسجيل الخروج','Sign out')}</form>`,overviewIcon)}`;
}

const passwordField=(name,ar,en,autocomplete,disabled=false)=>`<label class="profile-field">${copy(ar,en)}<input name="${name}" type="password" autocomplete="${autocomplete}" maxlength="${autocomplete==='current-password'?1024:72}" ${disabled?'disabled ':''}required></label>`;

function editor(profile,esc,language){
 const unavailable=profile.canEdit?'':`<p class="profile-hint">${copy('سجّل الدخول مجدداً لتعديل بيانات الحساب.','Sign in again to edit your account details.')} <a href="/login.php?redirect=%2Fedit-profile.php">${copy('سجّل الدخول','Sign in')}</a></p>`;
 const nameField=(name,ar,en,value,autocomplete)=>`<label class="profile-field">${copy(ar,en)}<input name="${name}" dir="auto" type="text" maxlength="80" autocomplete="${autocomplete}" value="${esc(value)}" required></label>`;
 const maskedPhone=profile.phone.length>4?`${profile.phone.startsWith('+966')?'+966 ':''}•••••${profile.phone.slice(-4)}`:'';
 return `<form class="profile-form profile-editor" method="post" action="/api/auth/profile" data-profile-form="edit" data-profile-email="${esc(profile.email)}" aria-labelledby="profile-editor-heading">
  <h2 class="profile-editor-heading" id="profile-editor-heading">${copy('معلومات الحساب','Account information')}</h2>
  <div class="profile-phone"><div class="profile-field">${copy('الهاتف','Mobile number')}</div>
   ${maskedPhone?`<bdi dir="ltr" data-customer-content>${esc(maskedPhone)}</bdi>`:copy('غير مضاف','Not added')}
   <p class="profile-hint">${copy('تعديل الرقم غير متاح حتى تفعيل التحقق من ملكية الرقم الجديد.','Mobile changes require verification of the new number.')}</p>
  </div>
  ${unavailable}<fieldset ${profile.canEdit?'':'disabled'}>
   ${nameField('first_name','الاسم الأول','First name',profile.firstName,'given-name')}
   ${nameField('last_name','اسم العائلة','Last name',profile.lastName,'family-name')}
   <label class="profile-field">${copy('البريد الإلكتروني','Email')}<input name="email" type="email" dir="ltr" value="${esc(profile.email)}" maxlength="254" autocomplete="email" required></label>
   <div data-profile-email-proof hidden>${passwordField('current_password','كلمة المرور الحالية','Current password','current-password',true)}<p class="profile-hint">${copy('لن يتغير البريد إلا بعد تأكيد العنوان الجديد.','Your email stays the same until you confirm the new address.')}</p></div>
  </fieldset>
  <a class="profile-password-link" href="/change-password.php?lang=${language}">${passwordEditIcon}${copy('تغيير كلمة المرور','Change password')}</a>
  <div class="profile-save">${primary('حفظ','Save',true)}</div>
 </form>`;
}

function passwordForm(language){
 const text=(ar,en)=>language==='en'?en:ar;
 const rulesId='profile-password-rules';
 const field=(name,ar,en,autocomplete)=>{
  const id=`profile-${name}`;
  const rules=name==='password'?` pattern="${signupPasswordPattern}" aria-describedby="${rulesId}" data-password-max-bytes="${signupPasswordMaxBytes}"`:'';
  return `<div class="profile-field"><label for="${id}">${copy(ar,en)}</label><div class="profile-password-box">
   <input id="${id}" name="${name}" type="password" dir="auto" autocomplete="${autocomplete}" maxlength="${name==='current_password'?1024:signupPasswordMaxBytes}" autocapitalize="none" spellcheck="false"${rules} required>
   ${passwordEye(id,text)}</div></div>`;
 };
 return `<form class="profile-form profile-password-form" method="post" action="/api/auth/change-password" data-profile-form="password">
  ${field('current_password','كلمة المرور الحالية','Current password','current-password')}
  ${field('password','كلمة المرور الجديدة','New password','new-password')}
  <div>${field('confirmation','تأكيد كلمة المرور الجديدة','Confirm new password','new-password')}${signupRulesList(rulesId,text)}</div>
  <div class="profile-save">${primary('تغيير كلمة المرور','Change password',true)}</div>
 </form>`;
}

const dateFormat=language=>new Intl.DateTimeFormat(language==='en'?'en-SA':'ar-SA-u-ca-gregory',{dateStyle:'medium',timeZone:'Asia/Riyadh'});
const timestamp=(date,format)=>`<time datetime="${date.toISOString()}">${format.format(date)}</time>`;
const amount=(halalas,sign='')=>`<span class="profile-amount" dir="ltr"><span>${sign}${(halalas/100).toFixed(2)}</span><img src="/images/Saudi_Riyal_Symbol.svg" alt="ريال سعودي" width="18" height="18"></span>`;

function balancePage(wallet,language){
 const date=dateFormat(language);
 return `<section class="profile-card profile-balance"><div class="profile-balance-summary">${balanceWalletIcon}<div class="profile-balance-value"><h2>${copy('الرصيد الحالي','Current balance')}</h2>${amount(wallet.balance)}</div></div>
  <button type="button" class="profile-primary" data-profile-open="topup" aria-haspopup="dialog" aria-controls="profile-topup">${icon('plus')}${copy('إضافة رصيد','Add balance')}</button></section>
  <section class="profile-history" aria-labelledby="profile-history-title"><h2 id="profile-history-title">${copy('سجل العمليات','Transaction history')}</h2>
  ${wallet.entries.length?`<ul class="profile-list">${wallet.entries.map(entry=>`<li class="profile-card profile-transaction"><div><strong>${entry.kind==='topup'?copy('إضافة رصيد','Balance added'):copy('استخدام رصيد','Balance used')}</strong>${timestamp(entry.createdAt,date)}</div><div>${amount(entry.amount,entry.kind==='topup'?'+':'−')}<span class="profile-status">${copy('مكتملة','Completed')}</span></div></li>`).join('')}</ul>`:`<div class="profile-empty profile-wallet-empty">${icon('receipt')}<div><p>${copy('لا توجد عمليات حتى الآن','No transactions yet')}</p><p class="profile-wallet-hint">${copy('ستظهر عمليات رصيد حسابك هنا','Your balance transactions will appear here')}</p></div></div>`}</section>
  ${dialog('topup','إضافة رصيد','Add balance',`<form method="post" action="/api/account/wallet/top-up" data-profile-form="topup" class="profile-form"><label class="profile-field">${copy('المبلغ بالريال السعودي','Amount in Saudi riyals')}<input type="text" name="amount" inputmode="decimal" dir="ltr" maxlength="10" placeholder="${language==='en'?'Enter amount':'أدخل المبلغ'}" required autofocus></label>
  <p class="profile-hint">${copy('شحن الرصيد غير متاح حالياً حتى اعتماد بوابة دفع تدعم الخدمة وربطها بالمتجر.','Top-ups are not available until a payment gateway that supports them is approved and connected.')}</p>${primary('متابعة إلى الدفع','Continue to payment')}</form>`)}`;
}

function reviewsPage({accountReviews,productById,esc,reviewPage,moreReviews}){
 if(!accountReviews.length&&reviewPage===1)return `<div class="refined-empty">${regularIcon('star',32)}<h2>${copy('لم تضف أي تقييمات بعد','You haven’t added any reviews yet')}</h2><p>${copy('ستظهر تقييماتك للمنتجات هنا','Your product reviews will appear here')}</p></div>`;
 const statuses={approved:['منشور','Published'],rejected:['غير منشور','Not published']};
 return `<ul class="profile-list">${accountReviews.map(review=>{
  const product=productById.get(review.productId),rating=Math.max(0,Math.min(5,review.rating)),status=statuses[review.status];
  return `<li class="profile-card profile-review">
   ${product?`<a class="profile-review-product" href="/p/${product.id}"><img src="/${esc(product.image.replace(/^\//,''))}" width="40" height="40" loading="lazy" alt=""><span data-customer-content>${esc(product.name)}</span></a>`:`<span class="profile-review-product">${copy('منتج غير متاح','Unavailable product')}</span>`}
   <div class="profile-stars"><span class="profile-sr">${copy(`${rating} من 5 نجوم`,`${rating} out of 5 stars`)}</span>${Array.from({length:5},(_,index)=>`<span class="profile-rating-star${index<rating?' profile-star-filled':''}" aria-hidden="true">★</span>`).join('')}</div>
   ${review.summary?`<p class="profile-review-summary" data-customer-content dir="auto">${esc(review.summary)}</p>`:''}${review.comment?`<p class="profile-review-comment" data-customer-content dir="auto">${esc(review.comment)}</p>`:''}
   ${status?`<span class="profile-status">${copy(...status)}</span>`:''}</li>`;
 }).join('')}</ul>${reviewPage>1||moreReviews?`<nav class="profile-pagination">${reviewPage>1?`<a href="/reviews.php?page=${reviewPage-1}">${copy('السابق','Previous')}</a>`:''}${moreReviews?`<a href="/reviews.php?page=${reviewPage+1}">${copy('التالي','Next')}</a>`:''}</nav>`:''}`;
}

export function renderProfilePage($,path,options,renderSubpage){
 const {profile,language,wallet,esc}=options;
 const [ar,en,back]=heading[path];
 const isOverview=path==='profile.php';
 const isEditing=path==='edit-profile.php',isPassword=path==='change-password.php',isReviews=path==='reviews.php';
 const content=isOverview?overview(profile,esc):isEditing?editor(profile,esc,language):isPassword?passwordForm(language):path==='account-balance.php'?balancePage(wallet,language):reviewsPage(options);
 renderSubpage($,'.account-shell',[ar,en],back,content);
 profileAssets($,isOverview);
 $('body').addClass('account-profile-page').toggleClass('account-profile-overview',isOverview).toggleClass('account-profile-editor',isEditing).toggleClass('account-password-page',isPassword).toggleClass('account-reviews-page',isReviews).toggleClass('account-wallet-page',path==='account-balance.php');
 if(isEditing||isPassword||isReviews)$('head').append(refinedPageStyles);
 if(isReviews)$('head').append(productReviewStyles);
 if(isPassword)$('head').append(signupRulesStyles);
 $('.account-shell').attr('data-profile-private','');
 const titlebar=$('.account-titlebar').addClass('profile-titlebar');
 titlebar.find('h1').attr('id','profile-title');
 if(isOverview){
  titlebar.addClass('profile-overview-titlebar');
  titlebar.find('.account-back').html(profilePageIcon('back','profile-chevron'));
 }else{
  titlebar.addClass('profile-subpage-header');
  titlebar.find('.account-back').addClass('profile-header-back').html(profileHeaderBackIcon);
 }
 $('title').text(`${language==='en'?en:ar} | ${language==='en'?'Barq':'برق'}`);
}
