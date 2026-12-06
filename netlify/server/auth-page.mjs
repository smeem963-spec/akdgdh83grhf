import { fontHead } from './font-head.mjs';
import { storefrontBackIcon } from './customer-checkout-header.mjs';
import { storeBrand } from './store-brand.mjs';
import assets from '../../content/presentation-assets.mjs';
import { signupPasswordMaxBytes, signupPasswordMinLength, signupPasswordPattern } from '../signup-password.mjs';
import { passwordEye, signupRulesList, signupRulesStyles } from './password-fields.mjs';
import { demoEmail, registrationDemoEnabled } from './registration-demo.mjs';

export const authRoutes=['/login.php','/register.php','/forgot-password.php','/account-terms.php','/accept-invite.php'];
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const outlet=(path,lang,redirect)=>path+'?'+new URLSearchParams({lang,...(redirect?{redirect}:{})});
const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const backIcon=icon('<path d="m9 18 6-6-6-6"/>');

function returnPath(req){
 const raw=req.query.redirect;
 if(typeof raw!=='string'||!raw||raw.length>2000||raw.startsWith('//')||raw.includes('\\'))return '';
 try{
  const target=new URL(raw,'https://store.invalid/');
  const hosts=[req.get('host'),req.get('x-forwarded-host')?.split(',')[0].trim()];
  if(!/^https?:$/.test(target.protocol)||target.username||target.password||(raw.startsWith('/')?target.origin!=='https://store.invalid':!hosts.includes(target.host)))return '';
  if(!target.pathname.startsWith('/')||/^\/(?:\/|%2f|%5c)/i.test(target.pathname)||authRoutes.includes(target.pathname.toLowerCase().replace(/\/$/,''))||/^\/(?:api|\.netlify)(?:\/|$)/i.test(target.pathname))return '';
  return target.pathname+target.search+(/token=/i.test(target.hash)?'':target.hash);
 }catch{return '';}
}

export function authPage(req){
 const lang=req.storeLanguage==='en'?'en':'ar';
 const text=(ar,en)=>escape(lang==='en'?en:ar);
 const redirect=returnPath(req);
 const destination=new URL(redirect||'/account.php','https://store.invalid');
 destination.searchParams.set('lang',lang);
 const backToStore=escape(destination.pathname+destination.search+destination.hash);
 const loginBack=destination.pathname==='/orders.php'?escape(outlet('/account.php',lang)):backToStore;
 const route=path=>escape(outlet(path,lang,redirect));
 const policy=escape(outlet('/privacy-policy.php',lang));
 const [login,register,forgot,terms,invite]=authRoutes;
 const page=req.path.toLowerCase().replace(/\/$/,'');
 const isLogin=page===login;
 const isRegister=page===register;
 const isTerms=page===terms;
 const isRecovery=page===forgot;
 const isInvite=page===invite;
 const {ar,en}=storeBrand.names;
 const welcome=text('أهـلا بـك فـي بـرق',`Welcome to ${en}`);
 const labelEmail=text('البريد الإلكتروني','Email address');
 const labelIdentifier=text('رقم الجوال أو البريد الإلكتروني','Mobile number or email address');
 const labelMobile=text('رقم الجوال','Mobile number');
 const labelPassword=text('كلمة المرور','Password');
 const nameField=(id,name,label,autocomplete)=>field(id,name,label,`type="text" autocomplete="${autocomplete}" maxlength="80" enterkeyhint="next" required`);
 const emailField=(id,next=false)=>field(id,'email',labelEmail,`type="email" dir="ltr" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" enterkeyhint="${next?'next':'send'}" required`,'xyz@example.com');
 function field(id,name,label,attributes,placeholder=label,eye=false,description='',prefix=''){
  const box=`<div class="auth-box${eye?' auth-box-password':''}">
   <input id="${id}" name="${name}" aria-describedby="${id}-error${description?' '+description:''}" placeholder="${placeholder}" ${attributes}>
   ${eye?passwordEye(id,text):''}
   </div>`;
  return `<div class="auth-field"><label for="${id}">${label}</label>${prefix?`<div class="auth-phone-row">${prefix}${box}</div>`:box}<p class="auth-field-error" id="${id}-error" hidden></p></div>`;
 }
 const mobileField=field('register-phone','phone',labelMobile,'type="tel" dir="ltr" inputmode="tel" autocomplete="tel-national" maxlength="32" enterkeyhint="next" required',labelMobile,false,'register-phone-prefix',
  '<span class="auth-box auth-phone-prefix" id="register-phone-prefix" dir="ltr"><img src="/images/account-flags/sa.svg" alt="" width="22" height="15"><span>+966</span></span>');
 const password=(id,label=labelPassword,options={})=>field(id,options.confirm?'confirmation':'password',label,
  `type="password" autocomplete="${options.current?'current-password':'new-password'}" ${options.current?'':`minlength="${options.minLength??8}"`} ${options.pattern?`pattern="${escape(options.pattern)}" data-password-max-bytes="${signupPasswordMaxBytes}"`:''} enterkeyhint="${options.next?'next':'done'}" required`,label,true,options.description||(options.rules?id+'-rules':''));
 const requirements=id=>`<ul class="auth-rules" id="${id}-rules" data-checks="${id}">
  <li data-rule="length">${text('٨ أحرف على الأقل','At least 8 characters')}</li>
  <li data-rule="upper">${text('حرف لاتيني كبير واحد على الأقل','At least one uppercase letter')}</li>
  <li data-rule="lower">${text('حرف لاتيني صغير واحد على الأقل','At least one lowercase letter')}</li>
  <li data-rule="digit">${text('رقم واحد على الأقل','At least one number')}</li>
  <li data-rule="symbol">${text('رمز خاص واحد على الأقل، مثل @ أو #','At least one special character, such as @ or #')}</li>
 </ul>`;
 const confirmation=(id)=>password(id,text('تأكيد كلمة المرور','Confirm password'),{confirm:true});
 const submit=label=>`<button class="auth-submit" type="submit" disabled><span>${label}</span></button>`;
 const confirmEmail=text('تأكيد البريد الإلكتروني','Confirm email');
 const heading=isLogin?'':isRegister?text('إنشاء حساب','Create an account'):isTerms?text('الشروط والأحكام','Terms and conditions'):isInvite?text('قبول الدعوة','Accept invitation'):text('استعادة كلمة المرور','Reset password');
 const sendCode=`<button class="auth-send-code" type="button" disabled>${text('أرسل رمز التحقق','Send verification code')}</button>`;
 const back=isTerms?route(register):route(login);
 const simpleNavigation=href=>`<div class="auth-login-navigation"><a class="auth-login-back" href="${href}">${storefrontBackIcon}<span>${text('العودة','Back')}</span></a></div>`;
 const loginForm=`<section class="auth-intro">
  <img class="auth-logo" src="${storeBrand.image(216)}" width="80" height="80" alt="" fetchpriority="high">
  <h1>${welcome}</h1><p data-auth-login-intro data-password="${text('سجّل دخولك برقم الجوال أو البريد الإلكتروني','Sign in with your mobile number or email address')}" data-code="${text('سجّل دخولك بالبريد الإلكتروني','Sign in with your email address')}">${text('سجّل دخولك برقم الجوال أو البريد الإلكتروني','Sign in with your mobile number or email address')}</p>
 </section>
 <div class="auth-method" role="group" aria-label="${text('طريقة تسجيل الدخول','Sign-in method')}" data-mode="password">
  <button type="button" data-auth-mode="code" aria-pressed="false">${text('الدخول برمز التحقق','Verification code')}</button>
  <button type="button" data-auth-mode="password" aria-pressed="true">${text('الدخول بكلمة المرور','Password')}</button>
 </div>
 <form class="auth-form" data-auth-form="login" method="post" novalidate>
  ${field('login-email','email',labelIdentifier,`type="text" dir="ltr" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" enterkeyhint="next" data-password-label="${labelIdentifier}" data-code-label="${labelEmail}" data-password-placeholder="${text('أدخل رقم الجوال أو البريد الإلكتروني','Enter your mobile number or email address')}" required`,text('أدخل رقم الجوال أو البريد الإلكتروني','Enter your mobile number or email address'))}
  <div class="auth-password-panel">${password('login-password',labelPassword,{current:true})}
   <a class="auth-forgot" href="${route(forgot)}">${text('نسيت كلمة المرور؟','Forgot password?')}</a>
   ${submit(text('الدخول','Sign in'))}
  </div>
  <div class="auth-code-panel" hidden>${sendCode}</div>
 </form>`;
 const registerForm=`<section class="auth-intro" id="auth-register-intro">
  <h1>${welcome}</h1><p>${text('أنشئ حسابك باستخدام بريدك الإلكتروني','Create an account using your email address')}</p>
  ${registrationDemoEnabled?`<p class="auth-note">${text('بيئة اختبار: استخدم البريد والجوال التجريبيين وكلمة مرور غير مستخدمة في حساباتك.','Test environment: use the demo email and mobile number and a password you do not use elsewhere.')}</p>`:''}
 </section>
 <form class="auth-form" data-auth-form="register" method="post" novalidate>
  <div class="auth-name-row">${nameField('first-name','first_name',text('الاسم الأول','First name'),'given-name')}${nameField('last-name','last_name',text('اسم العائلة','Last name'),'family-name')}</div>
  ${mobileField}${emailField('register-email',true)}
  ${password('register-password',labelPassword,{next:true,minLength:signupPasswordMinLength,pattern:signupPasswordPattern,description:'register-password-rules'})}
  <div>
   ${confirmation('register-confirmation')}
   ${signupRulesList('register-password-rules',text)}
  </div>
  ${submit(text('تسجيل','Register'))}
 </form>
 ${registrationDemoEnabled?`<section class="auth-verify auth-otp" id="auth-register-confirmation" data-auth-heading="${confirmEmail}" hidden>
  <div class="auth-intro">
  <h1 tabindex="-1">${text('رمز التفعيل','Activation code')}</h1>
  <p id="auth-otp-instructions">${text('أدخل الرمز المكوّن من 4 أرقام لتأكيد بريدك الإلكتروني.','Enter the 4-digit code to confirm your email address.')} <bdi class="auth-otp-email" dir="ltr">${demoEmail}</bdi></p>
  <p class="auth-note">${text('معاينة تجريبية: لا يُرسل أي بريد. الرمز صالح لمدة ٥ دقائق.','Demo preview: no email is sent. The code is valid for 5 minutes.')}</p>
  <p id="auth-demo-fixture" hidden>${text('رمز الاختبار الحالي:','Current test code:')} <bdi dir="ltr"></bdi></p>
  </div>
  <form class="auth-form" id="auth-verify-form" method="post" novalidate>
   <input id="auth-otp-code" class="auth-otp-code" type="text" dir="ltr" inputmode="numeric" autocomplete="one-time-code" enterkeyhint="done" spellcheck="false" aria-label="${text('رمز التفعيل','Activation code')}" aria-describedby="auth-otp-instructions" required>
   ${submit(confirmEmail)}
   <div class="auth-otp-resend">
    <p class="auth-otp-resend-prompt">${text('لم تتلقَ رمز التحقق؟','Didn’t receive a verification code?')}</p>
    <bdi class="auth-otp-timer" dir="ltr" role="timer" aria-label="${text('الوقت المتبقي لإعادة الإرسال','Time remaining before resend')}" hidden></bdi>
    <button type="button" class="auth-resend" disabled><span>${text('إعادة إرسال رمز التفعيل','Resend activation code')}</span></button>
   </div>
  </form>
 </section>
 <section class="auth-verify" id="auth-register-success" hidden>
  <div class="auth-intro"><h1 tabindex="-1">${text('تم تأكيد البريد الإلكتروني','Email confirmed')}</h1><p>${text('أصبح الحساب التجريبي جاهزاً.','Your demo account is ready.')}</p></div>
  <a class="auth-submit" href="${escape(outlet('/account.php',lang))}">${text('الدخول إلى الحساب التجريبي','Continue to demo account')}</a>
 </section>`:''}`;
 const recoveryForm=`<section id="auth-recovery-request" class="auth-recovery">
  <div class="auth-intro">
   <img class="auth-logo" src="${storeBrand.image(216)}" width="74" height="74" alt="${text(ar,en)}" fetchpriority="high">
   <h1>${text('نسيت كلمة المرور؟','Forgot password?')}</h1><p>${text('أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.','Enter your email address and we’ll send you a link to reset your password.')}</p>
  </div>
  <form class="auth-form" data-auth-form="recover" method="post" novalidate>${emailField('recovery-email')}${submit(text('متابعة','Continue'))}</form>
 </section>
 <section id="auth-recovery-reset" class="auth-recovery" hidden>
  <div class="auth-intro"><h1>${text('تعيين كلمة مرور جديدة','Set a new password')}</h1><p>${text('اختر كلمة مرور جديدة لحسابك.','Choose a new password for your account.')}</p></div>
  <form class="auth-form" data-auth-form="reset" method="post" novalidate>
   <div>${password('reset-password',text('كلمة المرور الجديدة','New password'),{next:true,rules:true})}${requirements('reset-password')}</div>
   ${confirmation('reset-confirmation')}${submit(text('حفظ كلمة المرور','Save password'))}
  </form>
 </section>`;
 const inviteForm=`<section class="auth-recovery" data-invite-page data-login="${escape(outlet(login,lang))}">
  <div class="auth-intro"><h1>${heading}</h1><p>${req.accountUser
   ?text('افتح الدعوة في نافذة خاصة لتجهيز الحساب دون تغيير جلستك الحالية.','Open the invitation in a private window to keep your current session.')
   :text('عيّن كلمة المرور لحسابك، ثم سجّل الدخول من واجهة المتجر.','Set your account password, then sign in to the store.')}</p></div>
  ${req.accountUser?'':`<form class="auth-form" data-auth-form="invite" method="post" novalidate hidden>
   <div>${password('invite-password',text('كلمة المرور الجديدة','New password'),{next:true,rules:true})}${requirements('invite-password')}</div>
   ${confirmation('invite-confirmation')}${submit(text('حفظ كلمة المرور','Save password'))}
  </form>`}
 </section>`;
 const termsPage=`<section class="auth-intro"><h1>${heading}</h1><p>${text(`راجع سياسات متجر ${ar} المنشورة.`,`Review the published ${en} store policies.`)}</p></section>
 <ul class="auth-policy-list"><li><a href="${escape(outlet('/returns-policy.php',lang))}">${text('سياسة الاستبدال والاسترجاع','Returns and exchange policy')}</a></li><li><a href="${policy}">${text('سياسة الخصوصية','Privacy policy')}</a></li></ul>`;
 const stylesheet=assets['/store-auth.css']||'/store-auth.css';
 const script=assets['/js/store-auth.js']||'/js/store-auth.js';
 return `<!doctype html><html lang="${lang}" dir="${lang==='en'?'ltr':'rtl'}" data-store-theme="${req.storePreferences?.accountDarkMode?'dark':'light'}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
 <title>${heading||text('تسجيل الدخول','Sign in')} | ${text(ar,en)}</title>${fontHead}
 <link rel="stylesheet" href="${stylesheet}">${isRegister?signupRulesStyles:''}<link rel="license" href="/customer-checkout/vendor/lucide/LICENSE">
 ${isRecovery?`<script>if(new URLSearchParams(location.hash.slice(1)).has('recovery_token'))document.documentElement.dataset.recovery='checking'</script>`:''}
 ${isTerms?'':`<link rel="modulepreload" href="${assets['/js/identity.js']||'/js/identity.js'}"><script type="module" src="${script}"></script>`}</head>
 <body><div class="auth-screen${isLogin?' auth-login':isRegister?' auth-register':isRecovery||isInvite?' auth-recovery-page':''}" data-auth-return="${backToStore}">
 ${isLogin||isRecovery||isInvite?simpleNavigation(isLogin?loginBack:back):`<header class="auth-bar"><div><a href="${back}" class="auth-back" aria-label="${text('رجوع','Back')}">${backIcon}</a><span>${heading}</span>${isRegister?'':`<img class="auth-bar-brand" src="${storeBrand.image(64)}" width="26" height="26" alt="${text(ar,en)}">`}</div></header>`}
 <main class="auth-content">
 <noscript><p class="auth-note">${text('فعّل جافاسكربت لاستخدام المصادقة.','Enable JavaScript to use authentication.')}</p></noscript>
 ${isLogin?loginForm:isRegister?registerForm:isTerms?termsPage:isInvite?inviteForm:recoveryForm}
 </main>${isLogin?`<footer class="auth-footer"><p>${text('ليس لديك حساب؟','Don’t have an account?')} <a href="${route(register)}">${text('إنشاء حساب','Create an account')}</a></p></footer>`:''}</div></body></html>`;
}
