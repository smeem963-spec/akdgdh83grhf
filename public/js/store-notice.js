(() => {
 const copy={
  cartAdded:['تمت الإضافة إلى السلة','Added to your cart'],
  favoriteAdded:['تمت الإضافة إلى المفضلة','Added to your favorites'],
  favoriteExists:['المنتج موجود في المفضلة','Already in your favorites'],
  couponApplied:['تم تطبيق كود الخصم','Discount code applied'],
  variantSaved:['تم تحديث نسخة المنتج','Product version updated'],
  quantitySaved:['تم تحديث الكمية','Quantity updated'],
  signedIn:['تم تسجيل الدخول بنجاح','Signed in successfully'],
  signedOut:['تم تسجيل الخروج بنجاح','Signed out successfully'],
  signedOutFailed:['تعذر تسجيل الخروج','Could not sign out'],
  sessionExpired:['يرجى تسجيل الدخول مجدداً','Please sign in again'],
  rateLimited:['حاول مرة أخرى لاحقاً','Try again later'],
  accountRecoveryNeutral:['إن كان البريد مسجلاً، تحقّق من صندوق الوارد','If your email is registered, check your inbox'],
  accountRecoveryFailed:['تعذر إرسال رابط استعادة كلمة المرور','Could not send a password recovery link'],
  resetUnavailable:['خدمة الاستعادة غير متاحة حالياً','Recovery is currently unavailable'],
  resetInvalid:['رابط استعادة كلمة المرور غير صالح','Invalid password recovery link'],
  resetExpired:['انتهت صلاحية رابط استعادة كلمة المرور','Password recovery link expired'],
  passwordSaved:['تم تعيين كلمة المرور الجديدة بنجاح','New password saved successfully'],
  passwordFailed:['تعذر تحديث كلمة المرور','Could not update the password'],
  emailConfirmed:['تم تأكيد بريدك الإلكتروني بنجاح','Email confirmed successfully'],
  confirmationInvalid:['رابط التأكيد غير صالح','Invalid confirmation link'],
  accountCreateFailed:['تعذر إنشاء الحساب','Could not create the account'],
  demoCreated:['تم إنشاء حساب الاختبار بنجاح','Your test account was created'],
  accountEmailRequired:['يرجى إدخال بريدك الإلكتروني','Enter your email address'],
  accountIdentifierRequired:['يرجى إدخال البريد الإلكتروني أو رقم الجوال','Enter your email address or mobile number'],
  accountPasswordRequired:['يرجى إدخال كلمة المرور','Enter your password'],
  accountNewPasswordRequired:['يرجى إدخال كلمة المرور الجديدة','Enter your new password'],
  accountEmailInvalid:['يرجى إدخال بريد إلكتروني صحيح','Enter a valid email address'],
  accountPhoneInvalid:['يرجى إدخال رقم جوال صحيح','Enter a valid mobile number'],
  accountEmailUnconfirmed:['يرجى تأكيد بريدك الإلكتروني أولاً','Confirm your email address first'],
  accountNameRequired:['يرجى إدخال الاسم كاملاً','Enter your full name'],
  accountRegistrationRequired:['يرجى استكمال جميع البيانات المطلوبة','Complete all required fields'],
  accountRegistrationUnavailable:['خدمة التسجيل غير متاحة حالياً','Registration is currently unavailable'],
  accountRegistrationFailed:['تعذر إنشاء الحساب، حاول مجدداً','Could not create the account. Try again'],
  accountPasswordRules:['كلمة المرور لا تستوفي الشروط المطلوبة','Password requirements not met'],
  accountSignInFailed:['تعذر تسجيل الدخول، حاول مجدداً','Could not sign in. Try again'],
  accountRateLimited:['يرجى المحاولة مرة أخرى لاحقاً','Please try again later'],
  accountCodeIncomplete:['يرجى إدخال رمز التحقق كاملاً','Enter the full verification code'],
  accountCodeInvalid:['رمز التحقق المدخل غير صحيح','Incorrect verification code'],
  accountCodeWait:['يرجى الانتظار قبل إعادة إرسال الرمز','Wait before resending the code'],
  accountCodeAttempts:['تم تجاوز عدد محاولات التحقق','Too many verification attempts'],
  accountSessionExpired:['انتهت جلستك، يرجى تسجيل الدخول مجدداً','Your session expired. Sign in again'],
  accountNetwork:['تعذر الاتصال، يرجى المحاولة مجدداً','Could not connect. Please try again'],
  addressAdded:['تمت إضافة العنوان','Address added'],
  addressSaved:['تم تحديث العنوان','Address updated'],
  addressDefault:['تم تعيين العنوان الافتراضي','Default address set'],
  addressDefaultFailed:['تعذر تعيين العنوان الافتراضي','Could not set the default address'],
  addressUpdateFailed:['تعذر تحديث العنوان','Could not update the address'],
  addressInvalid:['العنوان الوطني غير صحيح','Invalid national address'],
  addressNotFound:['تعذر العثور على العنوان','Could not find the address'],
  addressSearchFailed:['تعذر البحث عن العنوان','Could not search for the address'],
  addressLimit:['بلغت الحد الأقصى للعناوين','Address limit reached'],
  locationRequired:['يرجى تحديد موقعك','Choose your location'],
  locationFailed:['تعذر تحديد موقعك','Could not determine your location'],
  feedbackSaved:['شكراً لك على مشاركة رأيك','Thank you for your feedback'],
  noteAdded:['تم حفظ ملاحظتك','Your note was saved'],
  noteSaved:['تم تحديث ملاحظتك','Your note was updated'],
  noteRequired:['يرجى كتابة ملاحظتك','Please write a note'],
  reviewRequired:['يرجى كتابة تقييمك','Please write a review'],
  comparisonFailed:['تعذر تحديث المقارنة','Could not update the comparison'],
  languageSaved:['تم تحديث اللغة','Language updated'],
  languageFailed:['تعذر تحديث اللغة','Could not update the language'],
  noChanges:['لا توجد تغييرات لحفظها','No changes to save'],
  reviewSaved:['شكراً لك على تقييمك','Thank you for your review'],
  reviewFailed:['تعذر إرسال التقييم','Could not submit the review'],
  couponInvalid:['كود الخصم غير صالح','Invalid discount code'],
  couponExpired:['انتهت صلاحية كود الخصم','Discount code expired'],
  couponInapplicable:['كود الخصم لا ينطبق على طلبك','Discount code does not apply'],
  couponRequired:['يرجى إدخال كود الخصم','Enter a discount code'],
  couponFailed:['تعذر تطبيق كود الخصم','Could not apply the discount code'],
  couponRemoval:['تعذر إزالة كود الخصم','Could not remove the discount code'],
  credentials:['بيانات تسجيل الدخول غير صحيحة','Incorrect sign-in details'],
  codeInvalid:['رمز التحقق غير صحيح','Incorrect verification code'],
  codeExpired:['انتهت صلاحية رمز التحقق','The verification code has expired'],
  passwordMismatch:['كلمتا المرور غير متطابقتين','The passwords do not match'],
  passwordRules:['كلمة المرور لا تستوفي الشروط','Password requirements not met'],
  required:['يرجى استكمال البيانات المطلوبة','Please complete the required fields'],
  emailInvalid:['البريد الإلكتروني غير صحيح','Invalid email address'],
  phoneInvalid:['رقم الجوال غير صحيح','Invalid mobile number'],
  stock:['الكمية المطلوبة غير متوفرة','The requested quantity is unavailable'],
  quantityLimit:['بلغت الحد الأقصى للكمية','Maximum quantity reached'],
  quantityFailed:['تعذر تحديث الكمية','Could not update the quantity'],
  variantUnavailable:['النسخة المطلوبة غير متوفرة','Product version unavailable'],
  variantRequired:['يرجى اختيار نسخة الجهاز','Choose a device version'],
  variantFailed:['تعذر تحديث نسخة المنتج','Could not update the product version'],
  productUnavailable:['المنتج غير متوفر حالياً','Product currently unavailable'],
  cartFailed:['تعذرت الإضافة إلى السلة','Could not add to your cart'],
  productRemoval:['تعذر حذف المنتج','Could not remove the product'],
  cartEmpty:['سلة التسوق فارغة','Your cart is empty'],
  favoriteFailed:['تعذرت الإضافة إلى المفضلة','Could not add to your favorites'],
  addressFailed:['تعذر حفظ العنوان','Could not save the address'],
  addressRemoval:['تعذر حذف العنوان','Could not delete the address'],
  noteFailed:['تعذر حفظ الملاحظة','Could not save the note'],
  noteRemoval:['تعذر حذف الملاحظة','Could not delete the note'],
  feedbackFailed:['تعذر إرسال ملاحظاتك','Could not send your feedback'],
  codeFailed:['تعذر إرسال رمز التحقق','Could not send the verification code'],
  codeUnavailable:['خدمة التحقق غير متاحة حالياً','Verification is currently unavailable'],
  pageFailed:['تعذر تحميل الصفحة','Could not load the page'],
  dataFailed:['تعذر تحميل البيانات','Could not load the data'],
  unavailable:['الخدمة غير متاحة حالياً','Service currently unavailable'],
  deliverySaved:['تم تحديث مدينة التوصيل','Delivery city updated'],
  deliveryFailed:['تعذر تحديث مدينة التوصيل','Could not update the delivery city'],
  orderFailed:['تعذر إتمام الطلب','Could not complete the order'],
  orderChanged:['تغيّر المبلغ الإجمالي','Order total changed'],
  identityInvalid:['رقم الهوية غير صحيح','Invalid identity number'],
  paymentOptions:['يرجى مراجعة خيارات الدفع','Check your payment options'],
  draftFailed:['تعذر حفظ البيانات','Could not save the details'],
  network:['تعذر الاتصال، حاول مجدداً','Could not connect. Try again'],
  general:['تعذر إتمام العملية','Could not complete the action']
 };
 const routes=new Set(['signedIn','signedOut','passwordSaved','emailConfirmed']);
 const handoffKey='barq:notice-handoff';
 const headerSelector='.main-header, .account-titlebar, .address-titlebar, .auth-bar, .auth-login-navigation, body > header, .customer-checkout-header, .checkout-header, .payment-header, .dl-page-heading, .ss-toolbar';
 let host, label, symbol, timer, frame, current, observedHeader, request=0;
 const headerObserver=typeof ResizeObserver==='function'?new ResizeObserver(schedulePosition):null;
 const overlay=()=>host?.hasAttribute('popover')&&host.matches(':popover-open');
 const language=()=>document.documentElement.lang==='en'?1:0;
 const text=key=>copy[key]?.[language()];
 const styleReady=()=>document.querySelector('link[data-store-notice-style]')?.sheet;

 function schedulePosition(){
  if(current&&!frame)frame=requestAnimationFrame(()=>{frame=0;position();});
 }
 function position(){
  if(!host?.isConnected)return;
  const header=[...document.querySelectorAll(headerSelector)].find(node=>!node.closest('[inert]')&&node.getClientRects().length);
  if(header!==observedHeader){headerObserver?.disconnect();if(header)headerObserver?.observe(header);observedHeader=header;}
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop||0;
  const rect=header?.getBoundingClientRect();
  const height=viewport?.height||window.innerHeight;
  if(viewport){
   host.style.setProperty('--notice-width',`${viewport.width}px`);
   host.style.setProperty('--notice-center',`${viewport.offsetLeft+viewport.width/2}px`);
  }
  const edge=rect&&rect.top<top+height/2?Math.max(top+rect.height,rect.bottom):top;
  const availableTop=Math.max(top+4,top+height-host.offsetHeight-8);
  host.style.setProperty('--notice-top',`${Math.min(edge+10,availableTop)}px`);
 }
 function create(){
  host=document.createElement('div');host.id='store-notice';host.hidden=true;
  host.setAttribute('data-no-translate','');
  if(typeof host.showPopover==='function')host.setAttribute('popover','manual');
  const namespace='http://www.w3.org/2000/svg';
  const icon=document.createElementNS(namespace,'svg');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
  const circle=document.createElementNS(namespace,'circle');
  circle.setAttribute('cx','12');circle.setAttribute('cy','12');circle.setAttribute('r','9.5');
  symbol=document.createElementNS(namespace,'path');icon.append(circle,symbol);
  label=document.createElement('span');label.dir='auto';host.append(icon,label);document.body.append(host);
 }
 function hide(immediate=false){
  request++;clearTimeout(timer);current=null;headerObserver?.disconnect();observedHeader=null;
  if(!host)return;
  host.removeAttribute('data-visible');
  const finish=()=>{if(overlay())host.hidePopover();host.hidden=true;label.textContent='';};
  if(immediate)finish();else timer=setTimeout(finish,170);
 }
 function show(message,type='success',fontReady=false,account=false){
  const value=String(text(message)??message??'').trim();
  if(!value)return;
  const version=++request;
  if(!document.body||!styleReady()){
   const run=()=>{if(version===request)show(message,type,false,account);};
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});
   else document.querySelector('link[data-store-notice-style]')?.addEventListener('load',run,{once:true});
   return;
  }
  const font=account?'400 13px Tajawal':'400 15px Tajawal';
  if(!fontReady&&document.fonts&&!document.fonts.check(font,value)){
   const resume=()=>{if(version===request)show(message,type,true,account);};
   document.fonts.load(font,value).then(resume,resume);
   return;
  }
  if(!host?.isConnected)create();
  const kind=type==='success'?'success':account&&type==='notice'?'notice':'error';
  const next=`${account}:${kind}:${value}`;
  clearTimeout(timer);
  if(current!==next){
   current=next;host.dataset.kind=kind;host.toggleAttribute('data-account-notice',account);
   host.setAttribute('role',kind==='error'?'alert':'status');host.setAttribute('aria-atomic','true');
   symbol.setAttribute('d',kind==='error'?'m9 9 6 6m0-6-6 6':kind==='notice'?'M12 11v5m0-8v.1':'m8.5 12 2.5 2.5 4.5-5');
   host.hidden=false;label.textContent=value;
   if(host.hasAttribute('popover')&&!overlay())host.showPopover();
   position();host.setAttribute('data-visible','');
  }
  const duration=Math.min(7500,3000+Math.max(0,Array.from(value).length-42)*52);
  timer=setTimeout(hide,duration);
 }
 function next(key,destination=location.href){
  if(!routes.has(key))return;
  const url=new URL(destination,location.href);
  if(url.origin!==location.origin)return;
  try{sessionStorage.setItem(handoffKey,JSON.stringify({key,page:url.pathname+url.search,expires:Date.now()+30000}));}catch{}
 }
 function restore(){
  let entry;
  try{entry=JSON.parse(sessionStorage.getItem(handoffKey));sessionStorage.removeItem(handoffKey);}catch{}
  if(entry&&routes.has(entry.key)&&entry.expires>Date.now()&&entry.page===location.pathname+location.search)show(entry.key,'success',false,true);
 }
 const cartReasons={quantity_limit:'quantityLimit',out_of_stock:'stock',product_unavailable:'productUnavailable',variant_unavailable:'variantUnavailable'};
 const orderReasons={empty_cart:'cartEmpty',total_changed:'orderChanged',variant_required:'variantRequired',required:'required',invalid_phone:'phoneInvalid',invalid_identity:'identityInvalid',payment_options:'paymentOptions',draft_failed:'draftFailed'};
 const failure=(key,error)=>show(key||((error instanceof TypeError||error?.name==='TimeoutError')?'network':'general'),'error');
 window.storeNotice={show,text,next,account:(message,type)=>show(message,type,false,true),clear:()=>hide(true),error:failure,cartError:(key,error)=>failure(cartReasons[error?.reason]||key,error),orderError:error=>failure(orderReasons[error?.reason]||'orderFailed',error)};
 window.addEventListener('pageshow',restore);
 window.addEventListener('pagehide',()=>hide(true));
 window.addEventListener('scroll',schedulePosition,{passive:true});
 window.addEventListener('resize',schedulePosition,{passive:true});
 window.addEventListener('store:language-change',()=>{if(current)hide(true);});
 window.addEventListener('store:language-save-error',()=>show('languageFailed','error'));
 window.visualViewport?.addEventListener('scroll',schedulePosition,{passive:true});
 window.visualViewport?.addEventListener('resize',schedulePosition,{passive:true});
})();
