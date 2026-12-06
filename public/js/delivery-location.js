window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
(() => {
 const el=id=>document.getElementById(id),sheet=el('dlSheet');
 if(!sheet)return;
 const query=el('dlSheetQuery'),options=el('dlOptions'),status=el('dlStatus'),retry=el('dlSheetRetry');
 const title=el('dlSheetTitle'),back=el('dlBackLabel'),changeCity=el('dlChangeCity'),clearCity=el('dlClearCity');
 let cities=[],saved=null,busy=false,opener=null,retryAction=null,request=0,view='cities',reader;
 const cancelRead=()=>{++request;reader?.abort();reader=null;};
 const suspend=()=>{cancelRead();opener=null;if(sheet.open)sheet.close();};
 scope.cleanup(suspend);scope.onSuspend(suspend);
 const normalize=s=>String(s||'').normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/[ىی]/g,'ي').replace(/ة/g,'ه').replace(/[\u064b-\u065f\u0670]/g,'').toLowerCase().trim();
 function read(url,signal){return window.storeProgress.read(url,{signal},response=>{if(!response.ok)throw Error('request');return response.json();});}
 function message(text,action=null){status.textContent=text;retryAction=action;retry.hidden=!action;}
 function render(){
  const list=cities,fragment=document.createDocumentFragment();
  for(const item of list.filter(item=>normalize(item.name).includes(normalize(query.value)))){
   const button=document.createElement('button');button.type='button';button.textContent=item.name;button.disabled=busy;
   button.setAttribute('aria-pressed',String(item.id===saved?.cityId));
   button.addEventListener('click',()=>save(item));fragment.append(button);
  }
  if(!fragment.childNodes.length&&!busy&&list.length){const p=document.createElement('p');p.textContent='لا توجد نتائج';fragment.append(p);}
  options.replaceChildren(fragment);
 }
 function heading(){retry.textContent='إعادة المحاولة';query.value='';title.textContent='اختر المدينة';back.textContent='موقع التوصيل';query.placeholder='البحث…';query.setAttribute('aria-label','البحث عن المدينة');options.setAttribute('aria-label','المدن');options.closest('.dl-sheet-body').scrollTop=0;title.focus();}
 function setView(next){
  view=next;const summary=next==='summary',loading=next==='loading';
  sheet.classList.toggle('dl-summary-view',summary);el('dlSummary').hidden=!summary;
  title.hidden=summary||loading;query.closest('label').hidden=summary||loading;options.hidden=summary||loading;
  back.textContent=summary?'اختر المدينة':'موقع التوصيل';
  sheet.setAttribute('aria-labelledby',summary||loading?'dlBackLabel':'dlSheetTitle');
  if(summary)el('dlSavedCity').textContent=saved.city;
 }
 async function load(initial=false){
  cancelRead();
  const version=request,controller=new AbortController();reader=controller;
  const timeout=setTimeout(()=>controller.abort(new DOMException('Request timed out','TimeoutError')),15000);
  busy=true;query.disabled=true;message('');render();
  try{
   const result=await window.storeProgress.run(async()=>{
    if(initial){
     const location=await read('/api/header/location',controller.signal);if(version!==request)return;
     saved=location;
     if(saved?.city)return {summary:true};
    }
    return {list:await read('/api/header/locations',controller.signal)};
   });
   if(version!==request||!result)return;
   busy=false;query.disabled=false;message('');
   if(result.summary){setView('summary');el('dlChangeCity').focus();return;}
   if(initial){setView('cities');heading();}
   cities=result.list;render();
  }
  catch(error){if(!scope.active||version!==request)return;busy=false;message('',()=>load(initial));render();window.storeNotice.error('dataFailed',error);}
  finally{clearTimeout(timeout);if(reader===controller)reader=null;}
 }
 function cityStep(){cancelRead();busy=false;query.disabled=false;setView('cities');heading();message('');render();if(!cities.length)load();}
 async function save(city){
  if(busy)return;busy=true;query.disabled=true;message('');render();
  const controls=[el('dlBack'),el('dlClose'),changeCity,clearCity];
  controls.forEach(button=>{button.disabled=true;});
  try{
   const location=await window.storeProgress.request('/api/header/location',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cityId:city?.id??null}),signal:AbortSignal.timeout?.(15000)},response=>{
    if(!response.ok)throw Error('save');return response.json();
   });if(!scope.active)return;
   saved=location;
   const label=saved?.city||'اختر المدينة';
   const root=document.documentElement;
   if(saved)root.setAttribute('data-delivery-selected',saved.cityId);
   else root.removeAttribute('data-delivery-selected');
   if(saved?.deliveryBadges)root.setAttribute('data-delivery-badges',JSON.stringify(saved.deliveryBadges));
   else root.removeAttribute('data-delivery-badges');
   window.dispatchEvent(new Event('store:delivery-location-change'));
   if(el('sjLocationLabel'))el('sjLocationLabel').textContent=label;
   if(el('dlSelection'))el('dlSelection').textContent=saved?'موقع التوصيل: '+label:'لم يتم تحديد مدينة';
   if(el('dlChooseCity'))el('dlChooseCity').firstElementChild.textContent=label;
   busy=false;sheet.close();window.storeNotice.show('deliverySaved');
  }catch(error){if(!scope.active)return;busy=false;query.disabled=false;message('',()=>save(city));retry.textContent='إعادة المحاولة';render();window.storeNotice.error('deliveryFailed',error);}
  finally{if(scope.active)controls.forEach(button=>{button.disabled=false;});}
 }
 function open(){opener=document.activeElement;setView('loading');message('');sheet.showModal();load(true);}
 for(const id of ['sjDelivery','dlChooseCity'])el(id)?.addEventListener('click',open);
 changeCity.addEventListener('click',cityStep);
 clearCity.addEventListener('click',()=>save(null));
 query.addEventListener('input',render);
 el('dlBack').addEventListener('click',()=>{if(view==='cities'&&saved?.city){cancelRead();busy=false;message('');setView('summary');el('dlChangeCity').focus();}else sheet.close();});
 el('dlClose').addEventListener('click',()=>sheet.close());
 retry.addEventListener('click',()=>retryAction?.());
 sheet.addEventListener('cancel',event=>{if(busy&&el('dlClose').disabled)event.preventDefault();});
 sheet.addEventListener('click',event=>{if(event.target!==sheet||el('dlClose').disabled)return;const r=sheet.getBoundingClientRect();if(event.clientY<r.top||event.clientX<r.left||event.clientX>r.right)sheet.close();});
 sheet.addEventListener('close',()=>{cancelRead();busy=false;opener?.focus({preventScroll:true});});
 if(el('dlReturn')){
  try{const url=new URL(new URLSearchParams(location.search).get('return')||'/',location.origin);if(url.origin===location.origin&&url.pathname!=='/delivery-location')el('dlReturn').href=url.pathname+url.search;}catch{}
  el('dlCityQuery')?.closest('label').remove();el('dlPageStatus')?.remove();el('dlRetry')?.remove();
 }
})();

});
