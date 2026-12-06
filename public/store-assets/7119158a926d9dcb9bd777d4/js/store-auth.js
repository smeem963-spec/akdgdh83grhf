import { acceptInvite, handleAuthCallback, logout } from '/store-assets/1ec53a54cb27edbda493939e/js/identity.js';

const root=document.documentElement;
const screen=document.querySelector('.auth-screen');
const english=root.lang==='en';
const text=(arabic,englishCopy)=>english?englishCopy:arabic;
const forms=[...document.querySelectorAll('[data-auth-form]')];
const method=document.querySelector('.auth-method');
const invitePage=document.querySelector('[data-invite-page]');
const inviteForm=invitePage?.querySelector('form');
const inviteInvalid=text('رابط الدعوة غير صالح أو منتهي الصلاحية. اطلب دعوة جديدة.','This invitation link is invalid or expired. Request a new invitation.');
const rules={
 length:value=>value.length>=8,
 upper:value=>/[A-Z]/.test(value),
 lower:value=>/[a-z]/.test(value),
 digit:value=>/[0-9]/.test(value),
 symbol:value=>/[^\p{L}\p{N}\s]/u.test(value)
};
let recoveryToken='';
let inviteToken='';

function feedback(copy,state='error'){
 window.storeNotice.account(copy,state);
}

function fields(form){
 return [...form.querySelectorAll('input[required]:not(:disabled)')];
}

function hasValue(input){
 if(['password','confirmation'].includes(input.name))return input.value!=='';
 return input.value.trim()!=='';
}

function isSaudiMobile(value){
 const digits=value.trim().replace(/[٠-٩۰-۹]/g,digit=>String(digit.codePointAt(0)%16)).replace(/[\s-]/g,'');
 return value.length<=32&&/^(?:\+966|00966|966|0)?5[0-9]{8}$/.test(digits);
}

async function authRequest(path,data){
 return window.storeProgress.request(`/api/auth/${path}?lang=${root.lang}`,{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout?.(18000)
 },async response=>{
  if(!response.ok){
   const details=await response.json().catch(()=>null);
   throw Object.assign(new Error('auth-request'),{status:response.status,details});
  }
  return response.json();
 });
}

function updateButton(form){
 form.querySelector('[type=submit]').disabled=form.dataset.busy==='true'||form.dataset.complete==='true'||
  (form.dataset.authForm==='login'&&method.dataset.mode!=='password')||(form.dataset.authForm==='reset'&&!recoveryToken)||
  (form.dataset.authForm==='invite'&&!inviteToken);
 if(form.dataset.authForm==='login'){
  form.querySelector('.auth-send-code').disabled=form.dataset.busy==='true'||method.dataset.mode!=='code';
 }
}

function fieldError(input){
 const kind=input.form.dataset.authForm;
 const newPassword=kind==='reset'||kind==='invite';
 const passwordLogin=kind==='login'&&input.type==='text'&&input.name==='email';
 if(!hasValue(input)){
  if(kind==='register')return input.name.endsWith('_name')?'accountNameRequired':'accountRegistrationRequired';
  if(input.name==='email')return passwordLogin?'accountIdentifierRequired':'accountEmailRequired';
  if(input.name==='password')return newPassword?'accountNewPasswordRequired':'accountPasswordRequired';
  return 'required';
 }
 const emailValid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(input.value.trim());
 if(input.type==='email'&&(input.validity.typeMismatch||!emailValid))return 'accountEmailInvalid';
 if(input.name==='phone'&&!isSaudiMobile(input.value))return 'accountPhoneInvalid';
 if(passwordLogin&&!emailValid&&!isSaudiMobile(input.value))return input.value.includes('@')?'accountEmailInvalid':'accountPhoneInvalid';
 if(kind==='register'||newPassword){
  if(input.name==='password'&&kind==='register'&&(!new RegExp(input.pattern,'u').test(input.value)||new TextEncoder().encode(input.value).length>Number(input.dataset.passwordMaxBytes)))return 'accountPasswordRules';
  if(input.name==='password'&&newPassword&&!Object.values(rules).every(check=>check(input.value)))return 'accountPasswordRules';
  if(input.name==='confirmation'&&input.value!==input.form.elements.password.value)return 'passwordMismatch';
 }
 return '';
}

function validate(input){
 const error=fieldError(input);
 const message=document.getElementById(input.id+'-error');
 if(message){message.textContent=window.storeNotice.text(error)||'';message.hidden=!error;}
 if(error)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
 return !error;
}

function updateRules(input){
 const list=document.querySelector(`[data-checks="${input.id}"]`);
 list?.querySelectorAll('[data-rule]').forEach(item=>{item.dataset.valid=String(rules[item.dataset.rule](input.value));});
}

function busy(form,pending){
 form.dataset.busy=String(pending);
 form.querySelector('[type=submit]').setAttribute('aria-busy',String(pending));
 form.querySelectorAll('input').forEach(input=>{input.readOnly=pending;});
 method?.querySelectorAll('button').forEach(button=>{button.disabled=pending;});
 updateButton(form);
}

function enterStore(notice='signedIn',checkOnly=false){
 return window.storeProgress.request(`/api/account-session?lang=${root.lang}${checkOnly?'&check=1':''}`,{method:'POST',signal:AbortSignal.timeout?.(15000)},async response=>{
  const details=await response.json().catch(()=>null);
  if(!response.ok||details?.success!==true)throw Object.assign(Error('store-session'),{status:response.status,details});
 }).then(()=>goToStore(notice));
}

function goToStore(notice){
 window.storeNotice.next(notice,screen.dataset.authReturn);
 location.replace(screen.dataset.authReturn);
}

const authStatus=error=>error.status??error.cause?.status;
const providerCode=error=>error.cause?.json?.error_code??error.json?.error_code;
const connectionFailed=error=>error instanceof TypeError||error.cause instanceof TypeError||error.name==='TimeoutError';
const reasonNotice=new Map(Object.entries({
 'email-required':'accountEmailRequired','identifier-required':'accountIdentifierRequired','password-required':'accountPasswordRequired',
 'invalid-email':'accountEmailInvalid','invalid-phone':'accountPhoneInvalid','invalid-name':'accountNameRequired',
 'registration-required':'accountRegistrationRequired','password-rules':'accountPasswordRules','password-mismatch':'passwordMismatch',
 'invalid-credentials':'credentials','email-unconfirmed':'accountEmailUnconfirmed','sign-in-failed':'accountSignInFailed',
 'recovery-unavailable':'resetUnavailable','verification-unavailable':'codeUnavailable','code-incomplete':'accountCodeIncomplete',
 'session-expired':'accountSessionExpired','delivery-unavailable':'accountRegistrationUnavailable','new-password-required':'accountNewPasswordRequired',
 'reset-invalid':'resetInvalid','reset-expired':'resetExpired','password-save-failed':'passwordFailed'
}));

function authError(error,kind){
 const status=authStatus(error);
 if(status===429||providerCode(error)==='over_email_send_rate_limit')return 'accountRateLimited';
 if(connectionFailed(error))return 'accountNetwork';
 if(reasonNotice.has(error.details?.reason))return reasonNotice.get(error.details.reason);
 if(error.message==='store-session')return [401,403].includes(status)?'accountSessionExpired':'accountSignInFailed';
 if(kind==='register'&&error.details?.reason==='fixture-only')return text('للاختبار: test@example.com · 0500000000','Demo: test@example.com · 0500000000');
 if(kind==='register'&&error.details?.reason==='sign-out-first')return text('يرجى تسجيل الخروج أولاً','Sign out first');
 if(kind==='register')return 'accountRegistrationFailed';
 if(kind==='login')return 'accountSignInFailed';
 if(kind==='recover')return status===503?'resetUnavailable':'accountRecoveryFailed';
 if(kind==='invite'){
  if(providerCode(error)==='weak_password')return 'accountPasswordRules';
  if([400,401,403,404,410,422].includes(status))return inviteInvalid;
  return 'unavailable';
 }
 if(kind==='reset'){
  if(providerCode(error)==='weak_password')return 'accountPasswordRules';
  if([401,403].includes(status))return 'accountSessionExpired';
  return 'passwordFailed';
 }
 if(kind==='code')return status===503?'codeUnavailable':'codeFailed';
 return status>=500?'unavailable':'general';
}

for(const form of forms){
 const kind=form.dataset.authForm;
 const sendCode=form.querySelector('.auth-code-panel .auth-send-code');
 sendCode?.addEventListener('click',async()=>{
  const email=form.elements.email;
  if(method.dataset.mode!=='code'||form.dataset.busy==='true')return;
  if(!validate(email)){feedback(fieldError(email));return;}
  busy(form,true);
  try{
   await authRequest('otp/request',{email:email.value.trim()});
  }catch(error){
   if(method.dataset.mode==='code')feedback(authError(error,'code'));
  }finally{busy(form,false);}
 });
 form.addEventListener('focusout',event=>{
  const input=event.target;
  if(input.matches('input[required]')&&input.value&&!input.disabled)validate(input);
 });
 form.addEventListener('input',event=>{
  const input=event.target;
  if(form.dataset.busy==='true')return;
  if(input.name==='email'&&kind==='recover')form.dataset.complete='false';
  if(input.hasAttribute('aria-invalid'))validate(input);
  if(input.name==='password'){
   updateRules(input);
   if(form.elements.confirmation?.value)validate(form.elements.confirmation);
  }
  updateButton(form);
 });
 form.addEventListener('change',()=>updateButton(form));
 form.addEventListener('focusin',()=>updateButton(form));
 form.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing)return;
  if(sendCode&&method.dataset.mode==='code'&&event.target===form.elements.email){
   event.preventDefault();
   updateButton(form);
   sendCode.click();
   return;
  }
  if(!event.target.matches('input[enterkeyhint=next]'))return;
  event.preventDefault();
  const inputs=fields(form);
  inputs[inputs.indexOf(event.target)+1]?.focus();
 });
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(form.querySelector('[type=submit]').disabled)return;
  const invalid=fields(form).filter(input=>!validate(input));
  if(invalid.length){
   invalid[0].focus();feedback(fieldError(invalid[0]));return;
  }
  const data=Object.fromEntries(new FormData(form));
  const email=data.email?.trim();
  busy(form,true);
  let navigating=false;
  try{
   if(kind==='login'){
    await window.storeProgress.run(async()=>{
     const result=await authRequest('password',{identifier:email,password:data.password});
     if(result.success!==true)throw Error('unexpected-sign-in-response');
     await enterStore('signedIn',true);
    });navigating=true;
   }else if(kind==='register'){
    const result=await authRequest('register',{email,password:data.password,confirmation:data.confirmation,phone:data.phone,first_name:data.first_name,last_name:data.last_name});
    form.dataset.complete='true';
    form.elements.password.value='';form.elements.confirmation.value='';
    form.hidden=true;
    document.getElementById('auth-register-intro').hidden=true;
    startRegistrationVerification(result);
   }else if(kind==='recover'){
    const result=await authRequest('recovery',{email});
    if(result.reason!=='recovery-neutral')throw Error('unexpected-recovery-response');
    feedback('accountRecoveryNeutral','notice');
   }else if(kind==='invite'){
    await window.storeProgress.run(async()=>{
     await acceptInvite(inviteToken,data.password);
     inviteToken='';
     form.reset();
     form.dataset.complete='true';
     await logout().catch(()=>{});
    });
    const destination=invitePage.dataset.login;
    window.storeNotice.next('passwordSaved',destination);
    location.replace(destination);
    navigating=true;
   }else{
    const result=await authRequest('recovery/reset',{token:recoveryToken,password:data.password,confirmation:data.confirmation});
    if(result.reason!=='password-saved')throw Error('unexpected-reset-response');
    recoveryToken='';
    form.dataset.complete='true';
    try{await enterStore('passwordSaved');navigating=true;}
    catch{feedback('passwordSaved','success');}
   }
  }catch(error){
   const copy=authError(error,kind);
   if(kind==='invite'&&copy===inviteInvalid){
    inviteToken='';form.reset();form.hidden=true;
   }
   if(kind==='reset'&&['reset-invalid','reset-expired'].includes(error.details?.reason)){
    recoveryToken='';form.reset();
    document.querySelector('#auth-recovery-reset').hidden=true;
    document.querySelector('#auth-recovery-request').hidden=false;
    forms[0].elements.email.focus();
   }
   feedback(copy);
  }
  finally{if(!navigating)busy(form,false);}
 });
 updateButton(form);
}

const verifySection=document.getElementById('auth-register-confirmation');
const verifyForm=document.getElementById('auth-verify-form');
const demoSuccess=document.getElementById('auth-register-success');
const verifyInput=document.getElementById('auth-otp-code');
const verifyButton=verifyForm?.querySelector('[type=submit]');
const resendButton=verifyForm?.querySelector('.auth-resend');
const resendCountdown=verifyForm?.querySelector('.auth-otp-timer');
let verification={};
let waitingForVerification=false;
let resendTimer;

function showRegistrationStep(section){
 verifySection.hidden=section!==verifySection;
 demoSuccess.hidden=section!==demoSuccess;
 if(section===verifySection)root.dataset.authStep='verification';
 else delete root.dataset.authStep;
 const title=section.querySelector('h1');
 screen.querySelector('.auth-bar > div > span').textContent=section.dataset.authHeading||title.textContent;
 title.focus({preventScroll:true});
 window.scrollTo(0,0);
}

function updateVerificationButtons(){
 clearTimeout(resendTimer);
 const seconds=Math.max(0,Math.ceil((verification.resendAfter-Date.now())/1000))||0;
 const stopped=verification.locked||verification.expiredChallenge;
 verifyButton.disabled=waitingForVerification||stopped;
 verifyButton.setAttribute('aria-busy',String(waitingForVerification));
 const canResend=verification.canResend&&!stopped;
 resendButton.disabled=waitingForVerification||!canResend||seconds>0;
 resendCountdown.hidden=!canResend;
 resendCountdown.classList.toggle('auth-otp-timer-urgent',canResend&&seconds>0&&seconds<=10);
 if(canResend){
  resendCountdown.textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  if(seconds)resendTimer=setTimeout(updateVerificationButtons,1000);
 }
}

function applyVerificationState(result){
 if('retryAfter' in result)verification={...result,resendAfter:Date.now()+result.retryAfter*1000};
 if(result.reason==='restart')verification.expiredChallenge=true;
 const fixture=document.getElementById('auth-demo-fixture');
 fixture.hidden=!verification.fixtureCode;
 fixture.querySelector('bdi').textContent=verification.fixtureCode||'';
 updateVerificationButtons();
}

function startRegistrationVerification(result){
 if(result.verified){showRegistrationStep(demoSuccess);return;}
 showRegistrationStep(verifySection);
 applyVerificationState(result);
 if(result.locked)feedback(verificationError('locked'));
}

function verificationError(reason){
 switch(reason){
 case 'invalid':return 'accountCodeInvalid';
 case 'code-incomplete':return 'accountCodeIncomplete';
 case 'expired':return 'codeExpired';
 case 'locked':return 'accountCodeAttempts';
 case 'cooldown':return 'accountCodeWait';
 case 'resend-limit':return 'accountRateLimited';
 case 'restart':return text('انتهت جلسة التحقق','Verification session expired');
 default:return 'general';
 }
}

async function submitRegistrationVerification(resend){
 if((resend?resendButton:verifyButton).disabled)return;
 const code=verifyInput.value;
 if(resend&&verification.resendAfter>Date.now()){feedback('accountCodeWait');return;}
 if(!resend&&!/^\d{4}$/.test(code)){feedback('accountCodeIncomplete');return;}
 waitingForVerification=true;
 verifyInput.readOnly=true;
 updateVerificationButtons();
 try{
  const result=await authRequest(`register/${resend?'resend':'verify'}`,resend?{}:{code});
  if(result.verified){
   showRegistrationStep(demoSuccess);
   feedback('demoCreated','success');
   return;
  }
  applyVerificationState(result);
  verifyInput.value='';
  feedback(text('أُصدر رمز اختبار جديد','New test code issued'),'success');
  verifyInput.focus();
 }catch(error){
  const details=error.details||{};
  if(details.reason==='completed'){showRegistrationStep(demoSuccess);return;}
  applyVerificationState(details);
  feedback(details.reason?verificationError(details.reason):authError(error,resend?'code':'register'));
  if(details.reason==='invalid'){
   verifyInput.value='';
   verifyInput.focus();
  }
 }finally{
  waitingForVerification=false;
  verifyInput.readOnly=false;
  if(demoSuccess.hidden)updateVerificationButtons();
  else clearTimeout(resendTimer);
 }
}

function verificationDigits(value){
 return value.replace(/[٠-٩۰-۹]/g,digit=>String(digit.codePointAt(0)%16)).replace(/\D/g,'').slice(0,4);
}

verifyInput?.addEventListener('input',()=>{
 const {value,selectionStart}=verifyInput;
 const digits=verificationDigits(value);
 if(value===digits)return;
 const caret=verificationDigits(value.slice(0,selectionStart)).length;
 verifyInput.value=digits;
 verifyInput.setSelectionRange(caret,caret);
});
verifyForm?.addEventListener('submit',event=>{event.preventDefault();void submitRegistrationVerification(false);});
resendButton?.addEventListener('click',()=>void submitRegistrationVerification(true));

document.querySelectorAll('.auth-eye').forEach(button=>{
 button.addEventListener('click',()=>{
  const input=document.getElementById(button.getAttribute('aria-controls'));
  const visible=input.type==='password';
  input.type=visible?'text':'password';
  button.setAttribute('aria-label',visible?button.dataset.hide:button.dataset.show);
  button.children[0].hidden=visible;button.children[1].hidden=!visible;
 });
});

method?.addEventListener('click',event=>{
 const button=event.target.closest('[data-auth-mode]');
 if(!button||method.dataset.mode===button.dataset.authMode)return;
 window.storeNotice.clear();
 const code=button.dataset.authMode==='code';
 const form=forms[0];
 method.dataset.mode=button.dataset.authMode;
 method.querySelectorAll('button').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 form.querySelector('.auth-password-panel').hidden=code;
 form.querySelector('.auth-code-panel').hidden=!code;
 form.elements.password.disabled=code;
 const email=form.elements.email;
 email.type=code?'email':'text';
 email.labels[0].textContent=code?email.dataset.codeLabel:email.dataset.passwordLabel;
 email.placeholder=code?'xyz@example.com':email.dataset.passwordPlaceholder;
 email.setAttribute('enterkeyhint',code?'send':'next');
 email.removeAttribute('aria-invalid');
 document.getElementById(email.id+'-error').hidden=true;
 const intro=document.querySelector('[data-auth-login-intro]');
 intro.textContent=code?intro.dataset.code:intro.dataset.password;
 updateButton(form);
});

window.addEventListener('pageshow',event=>{
 if(!event.persisted){forms.forEach(updateButton);return;}
 if(recoveryToken||inviteToken){location.reload();return;}
 forms.forEach(form=>busy(form,false));
});

async function confirmLink(){
 const params=new URLSearchParams(location.hash.slice(1));
 if(invitePage){
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  if(!inviteForm)return;
  const tokens=params.getAll('invite_token');
  if(tokens.length!==1||!tokens[0].trim()||tokens[0].length>512){feedback(inviteInvalid);return;}
  inviteToken=tokens[0];
  inviteForm.hidden=false;
  updateButton(inviteForm);
  return;
 }
 if(params.has('invite_token')){
  location.replace('/accept-invite.php?'+new URLSearchParams({lang:root.lang})+location.hash);
  return;
 }
 const recovery=params.has('recovery_token');
 const confirmation=params.has('confirmation_token');
 if(!recovery&&!confirmation)return;
 const page=recovery?'/forgot-password.php':'/login.php';
 if(location.pathname.toLowerCase().replace(/\/$/,'')!==page){
  location.replace(page+location.search+location.hash);return;
 }
 if(recovery){
  recoveryToken=params.get('recovery_token');
  history.replaceState(null,'',location.pathname+location.search);
  delete root.dataset.recovery;
  if(!recoveryToken){feedback('resetInvalid');return;}
  document.querySelector('#auth-recovery-request').hidden=true;
  document.querySelector('#auth-recovery-reset').hidden=false;
  updateButton(forms[1]);
  return;
 }
 const form=forms[0];
 busy(form,true);
 try{
  const entered=await window.storeProgress.run(async()=>{
   const result=await window.storeProgress.wait(handleAuthCallback());
   if(result?.type!=='confirmation')throw Error();
   try{await enterStore('emailConfirmed');return true;}
   catch{return false;}
  });
  if(!entered){feedback('emailConfirmed','success');busy(form,false);}
 }catch(error){
  if(authStatus(error)===429)feedback('accountRateLimited');
  else if(authStatus(error)>=500||error.name==='MissingIdentityError')feedback('unavailable');
  else if(connectionFailed(error))feedback('accountNetwork');
  else feedback('confirmationInvalid');
  history.replaceState(null,'',location.pathname+location.search);
  busy(form,false);
 }
}

void confirmLink();
