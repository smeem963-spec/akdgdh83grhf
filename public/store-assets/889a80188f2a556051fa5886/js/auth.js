import {getUser,handleAuthCallback} from '/store-assets/1ec53a54cb27edbda493939e/js/identity.js';

function bindSignOut(link){
 link.href='#';
 link.addEventListener('click',async event=>{
  event.preventDefault();
  if(link.hasAttribute('aria-busy'))return;
  link.setAttribute('aria-busy','true');
  try{
   await window.storeProgress.request('/api/account-session/logout',{method:'POST',signal:AbortSignal.timeout?.(15000)},async response=>{
    if(!response.ok||(await response.json()).success!==true)throw Error('sign-out');
   });
   window.storeNotice.next('signedOut');
   location.reload();
  }catch(error){
   const network=error instanceof TypeError||error.name==='TimeoutError';
   window.storeNotice.account(network?'accountNetwork':'signedOutFailed','error');
   link.removeAttribute('aria-busy');
  }
 });
}

async function initialize(){
const params=new URLSearchParams(location.hash.slice(1));
const callbackPage=params.has('invite_token')?'/accept-invite.php':params.has('recovery_token')?'/forgot-password.php':params.has('confirmation_token')?'/login.php':'';
if(callbackPage){
 const query=new URLSearchParams({lang:document.documentElement.lang==='en'?'en':'ar'});
 location.replace(callbackPage+'?'+query+location.hash);return;
}
if(document.getElementById('account-demo-sign-out'))return;
if(document.querySelector('[data-account-session-expired]')){
 window.storeNotice.account('accountSessionExpired','error');
 return;
}
const signOutLink=document.querySelector('.account-welcome .account-login-btn[href="#"]');
if(signOutLink)bindSignOut(signOutLink);
let callback;
const emailChange=params.has('email_change_token');
try{callback=await (emailChange?window.storeProgress.run(handleAuthCallback):handleAuthCallback());}catch{
 if(emailChange)window.storeNotice.account('confirmationInvalid','error');
}
try{
 const user=await getUser();
 if(user){
  const sync=await window.storeProgress.fetch('/api/account-session',{method:'POST'});
  if(!sync.ok)return;
  const session=await sync.json();
  if(callback?.type==='email_change'&&callback.user?.id===user.id&&session.success===true){
   const destination=`/profile.php?lang=${document.documentElement.lang==='en'?'en':'ar'}`;
   window.storeNotice.next('emailConfirmed',destination);
   location.replace(destination);return;
  }
  if(session.changed){location.reload();return;}
  document.querySelectorAll('#openReview').forEach(b=>b.dataset.login='1');
  const card=document.querySelector('.account-welcome');
  if(card){
   const heading=card.querySelector('h2');
   if(heading){heading.setAttribute('data-customer-content','');heading.textContent=user.name||user.email;}
   const link=card.querySelector('.account-login-btn');
   if(link&&!signOutLink){
    const label=link.querySelector('.account-login-label')||link;
    label.dataset.copyAr='تسجيل الخروج';label.dataset.copyEn='Sign out';
    label.textContent=document.documentElement.lang==='en'?label.dataset.copyEn:label.dataset.copyAr;
    const subtitle=card.querySelector('.account-welcome-head p');if(subtitle)subtitle.hidden=true;
    bindSignOut(link);
   }
  }
 }
}catch{}

}
initialize();
