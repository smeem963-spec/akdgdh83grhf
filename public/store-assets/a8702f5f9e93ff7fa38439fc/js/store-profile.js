(() => {
 const notices={
  'profile-saved':['تم حفظ التعديلات بنجاح','Changes saved successfully'],
  'email-change-pending':['لتغيير البريد الإلكتروني، أكّد العنوان الجديد من رابط التأكيد. لم يتغير بريدك بعد.','Use the confirmation link to verify the new email address. Your email has not changed yet.'],
  'email-change-unavailable':['تعذر طلب تأكيد البريد الجديد. لم يتغير بريدك.','Could not request verification of the new email address. Your email has not changed.'],
  'email-in-use':['البريد الإلكتروني مرتبط بحساب آخر','This email address is already linked to another account'],
  'current-password':['أدخل كلمة المرور الحالية الصحيحة','Enter your correct current password'],
  'password-unchanged':['اختر كلمة مرور مختلفة عن كلمة المرور الحالية','Choose a different password from your current one'],
  'password-rules':['كلمة المرور لا تستوفي الشروط المذكورة','The password does not meet the listed requirements'],
  'password-mismatch':['كلمتا المرور الجديدتان غير متطابقتين','The new passwords do not match'],
  'invalid-name':['أدخل الاسم الأول واسم العائلة بصورة صحيحة','Enter a valid first and last name'],
  'invalid-email':['أدخل بريداً إلكترونياً صالحاً','Enter a valid email address'],
  'invalid-phone':['أدخل رقم جوال سعودياً صالحاً','Enter a valid Saudi mobile number'],
  'phone-verification-unavailable':['تعديل رقم الجوال غير متاح حتى تفعيل التحقق من الرقم الجديد','Mobile changes are unavailable until new-number verification is enabled'],
  'invalid-amount':['أدخل مبلغاً صحيحاً أكبر من صفر، بمنزلتين عشريتين على الأكثر','Enter an amount greater than zero with up to two decimal places'],
  'wallet-unavailable':['شحن الرصيد غير متاح حالياً، ولم يُخصم أي مبلغ','Top-ups are currently unavailable. You have not been charged.'],
  'identity-unavailable':['تعذر التحقق من الحساب حالياً. حاول مرة أخرى لاحقاً.','Your account could not be verified right now. Please try again later.'],
 };
 const keys={'session-expired':'accountSessionExpired','rate-limited':'accountRateLimited','password-save-failed':'passwordFailed','password-saved':'passwordSaved'};
 const english=()=>document.documentElement.lang==='en';
 const notify=(reason,type='error')=>window.storeNotice.account(keys[reason]??notices[reason]?.[english()?1:0]??'general',type);

 const nameFields=['first_name','last_name'];
 const nameValue=value=>value.trim().replace(/ +/g,' ');
 const emailValue=value=>value.trim().toLowerCase();
 function updateEditor(form){
  const wrapper=form.querySelector('[data-profile-email-proof]');
  const {email,current_password:password}=form.elements;
  const emailChanged=emailValue(email.value)!==emailValue(form.dataset.profileEmail);
  wrapper.hidden=!emailChanged;password.disabled=!emailChanged;
  if(!emailChanged)password.value='';
  const names=nameFields.map(name=>form.elements[name]);
  const namesChanged=names.some(field=>nameValue(field.value)!==nameValue(field.defaultValue));
  const namesValid=names.every(field=>field.validity.valid&&field.value.length<=80&&/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(nameValue(field.value)));
  const emailValid=email.validity.valid&&email.value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(emailValue(email.value));
  form.querySelector('[type="submit"]').disabled=form.querySelector('fieldset').disabled||form.hasAttribute('aria-busy')||
   !(namesValid&&emailValid&&(namesChanged||emailChanged)&&(!emailChanged||(password.value&&password.validity.valid)));
 }

 function updatePassword(form){
  const {current_password:current,password,confirmation}=form.elements;
  const valid=current.value&&current.validity.valid&&new RegExp(password.pattern,'u').test(password.value)&&
   new TextEncoder().encode(password.value).length<=Number(password.dataset.passwordMaxBytes)&&
   password.value===confirmation.value&&password.value!==current.value;
  form.querySelector('[type="submit"]').disabled=form.hasAttribute('aria-busy')||!valid;
 }

 const passwordForm=document.querySelector('[data-profile-form="password"]');
 if(passwordForm){
  const update=()=>updatePassword(passwordForm);
  const setVisibility=(button,visible)=>{
   const input=document.getElementById(button.getAttribute('aria-controls'));
   input.type=visible?'text':'password';
   button.setAttribute('aria-label',visible?button.dataset.hide:button.dataset.show);
   button.children[0].hidden=visible;button.children[1].hidden=!visible;
  };
  const eyes=passwordForm.querySelectorAll('.auth-eye');
  eyes.forEach(button=>button.addEventListener('click',()=>setVisibility(button,button.children[1].hidden)));
  passwordForm.addEventListener('reset',()=>eyes.forEach(button=>setVisibility(button,false)));
  passwordForm.addEventListener('input',update);
  passwordForm.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
 }

 document.querySelectorAll('[data-profile-open]').forEach(button=>{
  button.addEventListener('click',()=>document.getElementById(button.getAttribute('aria-controls')).showModal());
 });
 document.querySelectorAll('[data-profile-close]').forEach(button=>{
  button.addEventListener('click',()=>button.closest('dialog').close());
 });
 const editor=document.querySelector('[data-profile-form="edit"]');
 if(editor){
  editor.addEventListener('input',()=>updateEditor(editor));
  editor.addEventListener('change',()=>updateEditor(editor));
  window.addEventListener('pageshow',event=>{if(!event.persisted)updateEditor(editor);});
  updateEditor(editor);
 }
 document.querySelectorAll('[data-profile-form]').forEach(form=>{
  form.addEventListener('invalid',event=>{
   const field=event.target;
   if(field.name==='email')notify('invalid-email');
   else if(field.name==='current_password')notify('current-password');
   else if(field.name==='amount')notify('invalid-amount');
   else if(['first_name','last_name'].includes(field.name))notify('invalid-name');
   else if(['password','confirmation'].includes(field.name))notify('password-rules');
  },true);
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(form.hasAttribute('aria-busy'))return;
   const kind=form.dataset.profileForm;
   const button=form.querySelector('[type="submit"]');
   if(kind==='edit'){
    updateEditor(form);
    if(button.disabled)return;
   }
   if(kind==='password'){
    updatePassword(form);
    if(button.disabled)return;
   }
   const payload=Object.fromEntries(new FormData(form));
   if(kind==='topup')payload.amount=payload.amount.trim().replace(/[٠-٩۰-۹]/g,digit=>String(digit.codePointAt(0)%16)).replace(/[٫,]/g,'.');
   const logout=kind==='logout';
   form.setAttribute('aria-busy','true');
   button.disabled=true;
   try{
    const outcome=await window.storeProgress.request(form.action,logout?{method:'POST'}:{
     method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
    },async response=>({status:response.status,ok:response.ok,body:await response.json().catch(()=>null)}));
    const reason=outcome.body?.reason;
    if(logout){
     if(!outcome.ok||outcome.body?.success!==true){window.storeNotice.account('signedOutFailed','error');return;}
     form.closest('dialog').close();
     const destination=`/account.php?lang=${english()?'en':'ar'}`;
     window.storeNotice.next('signedOut',destination);
     location.replace(destination);
     return;
    }
    if(!outcome.ok){notify(outcome.status===429?'rate-limited':reason);return;}
    if(kind==='edit'&&['profile-saved','email-change-pending'].includes(reason)){
     for(const name of nameFields){
      const field=form.elements[name];
      const unchanged=field.value===payload[name];
      field.defaultValue=nameValue(payload[name]);
      if(unchanged)field.value=field.defaultValue;
     }
     window.dispatchEvent(new CustomEvent('store:profile-name',{detail:{firstName:outcome.body.firstName}}));
     if(reason==='email-change-pending'){
      if(form.elements.email.value===payload.email)form.elements.email.value=form.dataset.profileEmail;
      notify(reason,'notice');
     }else notify(reason,'success');
     return;
    }
    if(kind==='password'&&reason==='password-saved'){
     form.reset();notify(reason,'success');return;
    }
    notify('request-failed');
   }catch(error){
    window.storeNotice.account(error instanceof TypeError||error?.name==='TimeoutError'?'accountNetwork':logout?'signedOutFailed':'general','error');
   }finally{
    if(form.elements.current_password)form.elements.current_password.value='';
    form.removeAttribute('aria-busy');
    if(kind==='edit')updateEditor(form);
    else if(kind==='password')updatePassword(form);
    else button.disabled=false;
   }
  });
 });

 const privateContent=document.querySelector('[data-profile-private]');
 window.addEventListener('pagehide',()=>{if(privateContent)privateContent.hidden=true;});
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
})();
