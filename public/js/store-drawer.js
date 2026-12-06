window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
(() => {
 const drawer=document.getElementById('catDrawer');if(!drawer)return;
 const panel=drawer.querySelector('.drawer-panel'),trigger=document.querySelector('.menu-btn')||document.getElementById('favoritesCategoriesBtn');
 const accountTrigger=panel.querySelector('.sd-account-trigger');
 const accountPanel=panel.querySelector('.sd-account-panel');
 const back=accountPanel?.querySelector('.sd-account-back');
 const logout=accountPanel?.querySelector('.sd-account-logout');
 const mainSections=panel.querySelectorAll(':scope > .drawer-header,:scope > .drawer-body');
 function showAccount(open,restoreFocus=true){
  if(!accountPanel)return;
  panel.dataset.sdAccountView=open?'account':restoreFocus?'main':'';
  accountTrigger.setAttribute('aria-expanded',String(open));
  accountPanel.inert=!open;
  mainSections.forEach(section=>{section.inert=open;});
  if(open||restoreFocus)(open?back:accountTrigger).focus({preventScroll:true});
 }
 accountTrigger?.addEventListener('click',()=>showAccount(true));
 back?.addEventListener('click',()=>showAccount(false));
 logout?.addEventListener('click',async()=>{
  if(logout.hasAttribute('aria-busy'))return;
  logout.setAttribute('aria-busy','true');
  try{
   await window.storeProgress.request('/api/account-session/logout',{method:'POST',signal:AbortSignal.timeout?.(15000)},async response=>{
    if(!response.ok||(await response.json()).success!==true)throw Error('sign-out');
   });
   const lang=document.documentElement.lang==='en'?'en':'ar';
   const destination=document.querySelector('[data-profile-private]')||location.pathname==='/orders.php'?`/account.php?lang=${lang}`:'';
   window.storeNotice.next('signedOut',destination||location.href);
   document.body.setAttribute('data-sd-account-refresh','');
   if(destination)location.replace(destination);else location.reload();
  }catch(error){
   window.storeNotice.account(error instanceof TypeError||error.name==='TimeoutError'?'accountNetwork':'signedOutFailed','error');
   logout.removeAttribute('aria-busy');
  }
 });
 scope.listenWindow('store:profile-name',({detail})=>{
  if(typeof detail?.firstName!=='string'||!detail.firstName)return;
  document.querySelectorAll('[data-sd-first-name]').forEach(name=>{
   name.textContent=detail.firstName;
   const named=name.closest('[data-sd-named]');
   named.hidden=false;
   named.previousElementSibling.hidden=true;
  });
 });
 scope.onSuspend(()=>{
  showAccount(false,false);
  document.body.setAttribute('data-sd-account-refresh','');
 });
 scope.listenWindow('pageshow',event=>{if(event.persisted&&!window.storeNavigation&&!document.querySelector('[data-profile-private]'))location.reload();});
 // Keep native details semantics, delaying only the final close until motion ends.
 drawer.querySelectorAll('.sd-category').forEach(category=>{
  const summary=category.querySelector(':scope > summary'),models=category.querySelector(':scope > .sd-models');
  if(!summary||!models)return;
  const motion=document.createElement('div');motion.className='sd-models-motion';
  models.before(motion);motion.appendChild(models);
  category.classList.add('sd-animated');
  let expanded=category.open,frame=0,closeTimer=0;
  category.dataset.sdExpanded=String(expanded);summary.setAttribute('aria-expanded',String(expanded));
  function finishClose(){if(!expanded)category.open=false;}
  motion.addEventListener('transitionend',event=>{if(event.target===motion&&event.propertyName==='grid-template-rows')finishClose();});
  summary.addEventListener('click',event=>{
   event.preventDefault();expanded=!expanded;cancelAnimationFrame(frame);clearTimeout(closeTimer);
   summary.setAttribute('aria-expanded',String(expanded));
   if(expanded){
    category.open=true;
    frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{category.dataset.sdExpanded='true';});});
   }else{
    if(category.contains(document.activeElement))summary.focus();
    category.dataset.sdExpanded='false';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishClose();
    else closeTimer=setTimeout(finishClose,240);
   }
  });
 });
 let opener=null,wasOpen=false;
 function sync(){const open=drawer.classList.contains('open');if(open===wasOpen)return;wasOpen=open;trigger?.setAttribute('aria-expanded',String(open));if(open){opener=document.activeElement;panel.focus();}else{showAccount(false,false);opener?.focus();}}
 new MutationObserver(sync).observe(drawer,{attributes:true,attributeFilter:['class']});
 trigger?.setAttribute('aria-controls','catDrawer');trigger?.setAttribute('aria-expanded','false');
 drawer.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&panel.dataset.sdAccountView==='account'){
   event.preventDefault();event.stopPropagation();showAccount(false);return;
  }
  if(event.key!=='Tab')return;
  const items=[...panel.querySelectorAll('a[href],button,summary')].filter(el=>el.getClientRects().length&&!el.disabled&&!el.closest('[inert]'));
  if(!items.length)return;const first=items[0],last=items.at(-1);
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 drawer.addEventListener('click',event=>{if(event.target.closest('a[href]')){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';document.getElementById('bottomCategoriesBtn')?.classList.remove('is-active');window.setBottomNavActive?.();}});
 // Submit natively: the server saves the language before rendering the home page.
})();

});
