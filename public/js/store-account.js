(() => {
 function select(form,value){
  for(const option of form.querySelectorAll('button[type=submit]')){
   if(option.value===value)option.setAttribute('aria-current','true');
   else option.removeAttribute('aria-current');
  }
 }

 function initializeDialog(dialog){
  const handle=dialog.querySelector('.account-language-handle');
  let start;
  dialog.querySelector('[data-sheet-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{start=undefined;dialog.style.removeProperty('transform');});
  handle.addEventListener('pointerdown',event=>{
   if(!event.isPrimary)return;
   event.preventDefault();
   start=event.clientY;
   handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove',event=>{
   if(start!==undefined)dialog.style.transform=`translateY(${Math.max(0,event.clientY-start)}px)`;
  });
  function finish(event){
   const dismiss=event.type==='pointerup'&&start!==undefined&&event.clientY-start>55;
   start=undefined;
   dialog.style.removeProperty('transform');
   if(dismiss)requestAnimationFrame(()=>{if(dialog.open)dialog.close();});
  }
  handle.addEventListener('pointerup',finish);
  handle.addEventListener('pointercancel',finish);
 }

 function bindSheet(name,save){
  const dialog=document.querySelector(`#account-${name}-sheet`);
  if(!dialog)return;
  const opener=document.querySelector(`#account-${name}-open`);
  const form=dialog.querySelector('form');
  let pending=false;
  initializeDialog(dialog);
  opener.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('close',()=>opener.focus({preventScroll:true}));
  form.addEventListener('submit',async event=>{
   const option=event.submitter;
   if(!option||name==='language'&&!window.storeLanguage?.set)return;
   event.preventDefault();
   if(pending)return;
   if(option.getAttribute('aria-current')==='true'){dialog.close();window.storeNotice.show('noChanges','error');return;}
   pending=true;
   form.setAttribute('aria-busy','true');
   try{
    if(!await window.storeProgress.run(()=>save(option)))throw Error('Preference unavailable');
    select(form,option.value);
    if(dialog.open)dialog.close();
    window.storeNotice.show('languageSaved');
   }catch(error){
    if(!dialog.open)dialog.showModal();
    window.storeNotice.error('languageFailed',error);
   }finally{
    pending=false;
    form.removeAttribute('aria-busy');
   }
  });
 }

 bindSheet('language',option=>window.storeLanguage.set(option.value,{requireSave:true}));
 const demoSignOut=document.getElementById('account-demo-sign-out');
 demoSignOut?.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=event.submitter;
  if(button?.disabled)return;
  if(button)button.disabled=true;
  try{
   await window.storeProgress.request(demoSignOut.action,{method:'POST',headers:{Accept:'application/json'},signal:AbortSignal.timeout?.(15000)},async response=>{
    if(!response.ok||(await response.json()).success!==true)throw Error('sign-out');
   });
   const next=`/account.php?lang=${document.documentElement.lang}`;
   window.storeNotice.next('signedOut',next);location.assign(next);
  }catch(error){
   const network=error instanceof TypeError||error.name==='TimeoutError';
   window.storeNotice.account(network?'accountNetwork':'signedOutFailed','error');
  }
  finally{if(button)button.disabled=false;}
 });
 window.addEventListener('store:language-change',()=>{
  const form=document.querySelector('#account-language-sheet form');
  if(!form)return;
  const language=document.documentElement.lang;
  select(form,language);
  const value=document.querySelector('#account-language-open .account-language-value');
  value.lang=language;
  value.textContent=language==='en'?'English':'العربية';
 });

 const editor=document.querySelector('#addressEditor');
 if(!editor)return;
 const labelSelect=document.querySelector('#addressLabel');
 const labelTrigger=document.querySelector('#address-label-trigger');
 const labelValue=document.querySelector('#address-label-value > span');
 const picker=document.querySelector('#address-label-dialog');
 const options=[...picker.querySelectorAll('.address-picker-option')];
 const guide=document.querySelector('#short-address-guide');
 const guideTrigger=document.querySelector('#short-address-help');
 const guideTitle=document.querySelector('#short-address-guide-title');
 const guideScroll=guide.querySelector('.address-guide-scroll');
 const handle=guide.querySelector('.address-guide-handle');
 const form=document.querySelector('#addressForm');
 const caption=document.querySelector('#address-label-caption');
 let drag;

 function syncLabel(){
  const selected=options.find(option=>option.value===labelSelect.value) || options[0];
  if(labelSelect.value!==selected.value)labelSelect.value=selected.value;
  const {copyAr,copyEn}=selected.firstElementChild.dataset;
  labelValue.dataset.copyAr=copyAr;
  labelValue.dataset.copyEn=copyEn;
  labelValue.textContent=document.documentElement.lang==='en'?copyEn:copyAr;
  options.forEach(option=>option.setAttribute('aria-pressed',String(option===selected)));
  return selected;
 }

 function bindAddressDialog(dialog,trigger,onOpen){
  trigger.hidden=false;
  trigger.addEventListener('click',()=>{
   if(editor.hidden||dialog.open)return;
   dialog.showModal();
   onOpen();
  });
  dialog.querySelector('[data-address-dialog-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{if(!editor.hidden&&!dialog.open)trigger.focus({preventScroll:true});});
 }

 if(typeof picker.showModal==='function'){
  bindAddressDialog(picker,labelTrigger,()=>syncLabel().focus({preventScroll:true}));
  bindAddressDialog(guide,guideTrigger,()=>{
   guideScroll.scrollTop=0;
   guideTitle.focus({preventScroll:true});
  });
  labelSelect.hidden=true;
  caption.htmlFor=labelTrigger.id;
  labelSelect.addEventListener('change',syncLabel);
  form.addEventListener('reset',()=>queueMicrotask(syncLabel));
  options.forEach(option=>option.addEventListener('click',()=>{
   labelSelect.value=option.value;
   labelSelect.dispatchEvent(new Event('change',{bubbles:true}));
   picker.close();
  }));
  handle.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0)return;
   drag={id:event.pointerId,start:event.clientY};
   handle.setPointerCapture(event.pointerId);
   guide.dataset.dragging='';
  });
  handle.addEventListener('pointermove',event=>{
   if(drag?.id===event.pointerId)guide.style.setProperty('--address-guide-drag',`${Math.max(0,event.clientY-drag.start)}px`);
  });
  function resetDrag(){
   drag=undefined;
   delete guide.dataset.dragging;
   guide.style.removeProperty('--address-guide-drag');
  }
  handle.addEventListener('pointerup',event=>{
   if(drag?.id!==event.pointerId)return;
   const dismiss=event.clientY-drag.start>48;
   resetDrag();
   if(dismiss)guide.close();
  });
  handle.addEventListener('lostpointercapture',resetDrag);
  guide.addEventListener('close',resetDrag);
  window.addEventListener('pagehide',()=>{
   if(picker.open)picker.close();
   if(guide.open)guide.close();
  });
  syncLabel();
 }
 const closeEditor=()=>editor.dispatchEvent(new Event('account:close-address-editor'));
 const back=document.querySelector('#account-address-back');
 const titles=['list','add','edit'].map(name=>document.querySelector(`#account-address-${name}-title`));
 const setTitle=index=>titles.forEach((title,position)=>{title.hidden=position!==index;});
 const addressId=()=>document.querySelector('#addressId').value;
 const removal=document.querySelector('#account-address-delete-sheet');
 initializeDialog(removal);
 window.storeAccountConfirmAddressDelete=button=>new Promise(resolve=>{
  removal.returnValue='';
  removal.addEventListener('close',()=>{button.focus({preventScroll:true});resolve(removal.returnValue==='delete');},{once:true});
  removal.showModal();
 });
 back.addEventListener('click',event=>{if(!editor.hidden){event.preventDefault();closeEditor();}});
 new MutationObserver(()=>{
  if(editor.hidden){
   if(picker.open)picker.close();
   if(guide.open)guide.close();
   setTitle(0);
   if(history.state?.accountAddressEditor)history.back();
   back.focus({preventScroll:true});
  }else{
   if(!labelTrigger.hidden)syncLabel();
   setTitle(addressId()?2:1);
   if(!history.state?.accountAddressEditor)history.pushState({accountAddressEditor:true,addressId:addressId()},'');
  }
 }).observe(editor,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('popstate',event=>{
  if(!event.state?.accountAddressEditor&&!editor.hidden)closeEditor();
  if(event.state?.accountAddressEditor&&editor.hidden){
   const id=event.state.addressId;
   const button=id?document.querySelector(`.saved-address-card[data-id="${CSS.escape(id)}"] [data-action=edit]`):document.querySelector('#addAddressBtn');
   if(button)button.click();else history.replaceState(null,'');
  }
 });
})();
