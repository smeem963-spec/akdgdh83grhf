(() => {
 function initialize(scope) {
  const root=document.querySelector('body.store-favorites .fav-page');
  const dialog=document.querySelector('.fav-dialog[aria-labelledby="favNoteTitle"]'),removeDialog=document.querySelector('.fav-remove-dialog');
  if(!root||!dialog||!removeDialog||root.dataset.favoritesReady)return;
  root.dataset.favoritesReady='true';
  const form=dialog.querySelector('form'),input=dialog.querySelector('textarea'),send=dialog.querySelector('.fav-send'),error=dialog.querySelector('.fav-note-error');
  let activeCard,opener,saving=false,originalNote='';
  const hasText=()=>input.value.trim()!=='';
  const canSubmit=()=>hasText()||input.value.trim()!==originalNote;
  const syncSend=()=>{send.disabled=saving||!canSubmit();};
  const closeButton=dialog.querySelector('.fav-close');
  const active=()=>!scope||scope.active;
  const suspend=()=>{opener=removeOpener=null;if(dialog.open)dialog.close();if(removeDialog.open)removeDialog.close();};
  scope?.cleanup(suspend);scope?.onSuspend(suspend);
  async function request(url,body,beforeCartSync) {
   const response=await window.storeProgress.fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),beforeCartSync});
   const data=await response.json();
   if(!response.ok||data.success!==true)throw Object.assign(Error('favorite-request'),{reason:data.reason});
   return data;
  }
  const removeProduct=removeDialog.querySelector('.fav-remove-product'),removeError=removeDialog.querySelector('.fav-note-error');
  const removeButtons=removeDialog.querySelectorAll('button'),removeContent=removeDialog.querySelector('.fav-remove-content');
  let removeCard,removeOpener,removing=false;
  removeDialog.addEventListener('cancel',event=>{if(removing)event.preventDefault();});
  removeDialog.addEventListener('close',()=>{if(active()&&removeOpener?.isConnected)removeOpener.focus({preventScroll:true});});
  removeDialog.addEventListener('click',async event=>{
   if(removing)return;
   const bounds=removeDialog.getBoundingClientRect();
   if(event.target.closest('.fav-close')||(event.target===removeDialog&&(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom))){removeDialog.close();return;}
   const button=event.target.closest('[data-fav-confirm]'),card=removeCard;
   if(!button||!card?.isConnected)return;
   const id=Number(card.dataset.favoriteId),move=button.dataset.favConfirm==='cart';
   const body=move?{quantity:Number(card.querySelector('select').value)}:{};
   let nextFocus;
   const removeFavorite=async beforeCartSync=>{
    removeError.textContent='';removing=true;
    removeButtons.forEach(control=>control.disabled=true);
    removeContent.setAttribute('aria-busy','true');
    try {
     const result=await window.storeStorage.mutate(async()=>{
      const data=await request('/api/favorites/'+id+'/remove',body,beforeCartSync);
      window.storeStorage.confirmFavoriteRemoval(id);
      return data;
     });
     if(!active())return result;
     const neighbor=card.nextElementSibling||card.previousElementSibling;
     card.remove();
     const count=root.querySelectorAll('.fav-entry').length,empty=root.querySelector('#favoritesEmpty');
     root.querySelector('#favoritesCount').textContent=count;
     empty.hidden=count>0;
     nextFocus=neighbor?.querySelector('[data-fav-action="remove"]')||empty.querySelector('a');
     removeOpener=move?null:nextFocus;
     removeDialog.close();
     return result;
    }finally{
     removing=false;removeButtons.forEach(control=>control.disabled=false);removeContent.removeAttribute('aria-busy');
     if(active()&&removeDialog.open)button.focus({preventScroll:true});
    }
   };
   try {
    if(move)await window.storeCartSuccess.run(removeFavorite,()=>nextFocus,{button,image:()=>card.querySelector('.fav-image')});
    else await removeFavorite();
   }catch(error){if(active()){if(move)window.storeNotice.cartError('cartFailed',error);else window.storeNotice.error('productRemoval',error);}}
  });
  const noteText=entry=>entry.querySelector('.fav-saved-note');
  const noteToggle=entry=>entry.querySelector('[data-fav-action="note"]');
  const writeNote=(entry,note)=>window.storeStorage.mutate(()=>request('/api/favorites/'+entry.dataset.favoriteId+'/note',{note}));
  function showNote(entry,expanded) {
   const panel=entry.querySelector('.fav-note-panel'),button=noteToggle(entry),hasNote=Boolean(noteText(entry).textContent);
   panel.hidden=!hasNote||!expanded;
   if(hasNote){button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded',String(!panel.hidden));}
   else{button.removeAttribute('aria-controls');button.removeAttribute('aria-expanded');}
   const [icon,arabic,english]=!hasNote?['note-add','أضف ملاحظة','Add note']:panel.hidden?['view-note','عرض الملاحظة','View note']:['note-hide','إخفاء','Hide'];
   button.querySelector('img').src=`/images/favorites/${icon}.svg`;
   const label=button.querySelector('span');
   label.dataset.copyAr=arabic;label.dataset.copyEn=english;
   label.textContent=document.documentElement.lang==='en'?english:arabic;
  }
  function close(){if(!saving)dialog.close();}
  dialog.querySelector('.fav-close').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();}});
  dialog.addEventListener('close',()=>{if(active()&&opener?.isConnected)opener.focus();});
  input.addEventListener('input',()=>{syncSend();error.textContent='';});
  // Compact quantity picker (1–5) synchronized with the hidden native select.
  const closeQty=(except)=>root.querySelectorAll('.fav-qty-menu:not([hidden])').forEach(menu=>{if(menu===except)return;menu.hidden=true;menu.parentElement.querySelector('.fav-qty-toggle').setAttribute('aria-expanded','false');});
  root.addEventListener('click',event=>{
   const toggle=event.target.closest('.fav-qty-toggle'),option=event.target.closest('.fav-qty-option');
   if(toggle){const menu=toggle.parentElement.querySelector('.fav-qty-menu');closeQty(menu);menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden)(menu.querySelector('[aria-selected="true"]')||menu.firstElementChild).focus({preventScroll:true});return;}
   if(option){const picker=option.closest('.fav-qty'),value=option.dataset.qty;picker.querySelector('select').value=value;picker.querySelector('.fav-qty-value').textContent=value;picker.querySelectorAll('.fav-qty-option').forEach(o=>o.setAttribute('aria-selected',String(o===option)));closeQty();picker.querySelector('.fav-qty-toggle').focus({preventScroll:true});}
  });
  root.addEventListener('keydown',event=>{
   const option=event.target.closest('.fav-qty-option');
   if(event.key==='Escape'&&option){closeQty();option.closest('.fav-qty').querySelector('.fav-qty-toggle').focus({preventScroll:true});}
   else if(option&&(event.key==='ArrowDown'||event.key==='ArrowUp')){event.preventDefault();const next=event.key==='ArrowDown'?option.nextElementSibling:option.previousElementSibling;next?.focus({preventScroll:true});}
  });
  const outside=event=>{if(!event.target.closest?.('.fav-qty'))closeQty();};
  document.addEventListener('click',outside);scope?.cleanup(()=>document.removeEventListener('click',outside));
  root.addEventListener('click',async event=>{
   const button=event.target.closest('[data-fav-action]');
   if(!button)return;
   const card=button.closest('.fav-entry'),id=Number(card.dataset.favoriteId),action=button.dataset.favAction;
   if(action==='remove'){
    if(removing)return;
    removeCard=card;removeOpener=button;removeError.textContent='';
    const pieces=[...card.querySelectorAll('.fav-model,.fav-spec')].map(part=>part.textContent.trim()).filter(Boolean);
    removeProduct.textContent=pieces.join(document.documentElement.lang==='en'?', ':'، ')||card.getAttribute('aria-label');
    removeDialog.showModal();return;
   }
   if(action==='note'&&noteText(card).textContent){showNote(card,button.getAttribute('aria-expanded')!=='true');return;}
   if(action==='note'||action==='note-edit') {
    activeCard=card;opener=button;
    const product=card.querySelector('.fav-product').cloneNode(true);
    product.querySelectorAll('a').forEach(link=>{const text=document.createElement('div');text.className=link.className;text.append(...link.childNodes);link.replaceWith(text);});
    dialog.querySelector('.fav-note-product').replaceChildren(product);
    originalNote=noteText(card).textContent;input.value=originalNote;
    error.textContent='';syncSend();dialog.showModal();return;
   }
   if(action==='note-delete') {
    const edit=card.querySelector('[data-fav-action="note-edit"]'),deleteError=card.querySelector('.fav-delete-error');
    button.disabled=edit.disabled=true;deleteError.textContent='';
    try {
     const result=await writeNote(card,'');
     if(!active())return;
     const restoreFocus=document.activeElement===button||document.activeElement===document.body;
     noteText(card).textContent=result.note;showNote(card,false);
     if(restoreFocus)noteToggle(card).focus();
    }catch(error){if(active())window.storeNotice.error('noteRemoval',error);}
    finally{button.disabled=edit.disabled=false;}
    return;
   }
   if(action==='cart'){
    try{await window.storeCartSuccess.add(button,id,card.querySelector('select').value);}
    catch(error){if(active())window.storeNotice.cartError('cartFailed',error);}
   }
  });
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(saving||!activeCard?.isConnected)return;
   if(!canSubmit()){window.storeNotice.show('noteRequired','error');return;}
   const card=activeCard;
   saving=true;send.disabled=true;input.readOnly=true;closeButton.disabled=true;form.setAttribute('aria-busy','true');error.textContent='';
   try {
    const result=await writeNote(card,input.value);
    if(!active())return;
    const expanded=noteToggle(card).getAttribute('aria-expanded')==='true';
    const updated=Boolean(originalNote);
    noteText(card).textContent=result.note;originalNote=result.note;
    card.querySelector('.fav-delete-error').textContent='';
    showNote(card,expanded);
    if(!result.note)opener=noteToggle(card);
    dialog.close();
    if(result.note)window.storeNotice.show(updated?'noteSaved':'noteAdded');
   }catch(failure){if(active())window.storeNotice.error(input.value.trim()?'noteFailed':'noteRemoval',failure);}
   finally{saving=false;syncSend();input.readOnly=false;closeButton.disabled=false;form.removeAttribute('aria-busy');}
  });
 }
 if(window.storePage)window.storePage.register(initialize);
 else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>initialize(),{once:true});
 else initialize();
})();
