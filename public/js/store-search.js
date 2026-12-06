window.storePage.register(scope => {
 const {setTimeout,clearTimeout,requestAnimationFrame,IntersectionObserver}=scope;
(() => {
 function batchLoader(grid,sentinel,retry,{scroller=null,showTotal}={}){
  const margin=320;
  let current;
  const observer=IntersectionObserver?new IntersectionObserver(entries=>{
   if(!current?.failed&&entries.some(entry=>entry.isIntersecting))load();
  },{root:scroller,rootMargin:`0px 0px ${margin}px`}):null;
  function check(){
   if(!current||!current.hasMore||current.failed||!sentinel.getClientRects().length)return;
   const bottom=scroller?scroller.getBoundingClientRect().bottom:window.innerHeight;
   if(sentinel.getBoundingClientRect().top<=bottom+margin)load();
  }
  function watch(){if(observer)observer.observe(sentinel);else requestAnimationFrame(check);}
  function stop(){
   current?.controller.abort();current?.finishLoading?.();current=null;observer?.disconnect();
   retry.hidden=true;grid.removeAttribute('aria-busy');
  }
  async function load(){
   const active=current;
   if(!active?.hasMore||active.busy)return;
   active.busy=true;active.failed=false;observer?.disconnect();retry.hidden=true;
   const root=document.documentElement,cityId=root.getAttribute('data-delivery-selected');
   const params=new URLSearchParams(active.params);params.set('page',active.nextBatch);params.set('lang',root.lang);
   grid.setAttribute('aria-busy','true');
   active.finishLoading=window.storeLoading?.batch(grid);
   try{
    const data=await window.storeProgress.read('/search_suggest.php?'+params,{signal:active.controller.signal},response=>{
     if(!response.ok)throw Error();
     return response.json();
    });
    if(!scope.active||active!==current||active.controller.signal.aborted)return;
    const results=document.createDocumentFragment();
    for(const item of data.items){
     const id=String(item.id);if(active.ids.has(id))continue;
     const template=document.createElement('template');template.innerHTML=item.html;
     results.append(template.content);active.ids.add(id);
    }
    active.finishLoading?.();grid.append(results);
    active.nextBatch++;active.hasMore=data.has_more;
    showTotal?.(data.total);
    if(cityId===root.getAttribute('data-delivery-selected')){
     const state=cityId===String(data.cityId)?data.deliveryBadges:null;
     if(state)root.setAttribute('data-delivery-badges',JSON.stringify(state));
     else root.removeAttribute('data-delivery-badges');
     window.dispatchEvent(new Event('store:delivery-badges-change'));
    }
   }catch(error){
    if(!scope.active||active!==current||active.controller.signal.aborted)return;
    active.failed=true;retry.hidden=false;window.storeNotice.error('dataFailed',error);
   }finally{
    active.finishLoading?.();
    if(scope.active&&active===current){
     active.busy=false;grid.removeAttribute('aria-busy');
     if(active.hasMore&&!active.failed)watch();
    }
   }
  }
  scope.listen(retry,'click',load);
  if(!observer){scope.listen(scroller||window,'scroll',check,{passive:true});scope.listenWindow('resize',check);}
  scope.cleanup(stop);
  scope.onSuspend(()=>{
   if(!current)return;
   current.controller.abort();current.finishLoading?.();observer?.disconnect();
   current={...current,controller:new AbortController(),busy:false,finishLoading:null};
   grid.removeAttribute('aria-busy');
  });
  scope.listenWindow('pageshow',event=>{if(event.persisted&&current?.hasMore&&!current.failed)watch();});
  return {
   stop,
   start(params,nextBatch=1){
    stop();
    const ids=new Set(Array.from(grid.querySelectorAll('.cart-fab[data-product-id]'),button=>button.dataset.productId));
    current={params,nextBatch,ids,controller:new AbortController(),hasMore:true,busy:false,failed:false};
    if(nextBatch===1)load();else watch();
   },
   get busy(){return current?.busy;}
  };
 }

 const legacySentinel=document.querySelector('section.search-page [data-search-sentinel]');
 if(legacySentinel){
  const section=legacySentinel.closest('section.search-page'),params=new URLSearchParams(location.search);
  const request=new URLSearchParams();
  for(const name of ['q','cat','min','max'])for(const value of params.getAll(name))request.append(name,value);
  batchLoader(section.querySelector('.products-grid'),legacySentinel,section.querySelector('[data-search-retry]')).start(request,2);
 }
 const page=document.getElementById('ssPage');if(!page)return;
 const query=page.querySelector('#ssQuery'),form=page.querySelector('#ssForm'),back=page.querySelector('#ssBack'),grid=page.querySelector('#ssResults'),status=page.querySelector('#ssStatus'),more=page.querySelector('#ssMore');
 const embedded=page.hidden;
 const batches=batchLoader(grid,page.querySelector('[data-search-sentinel]'),more,{scroller:embedded?page:null,showTotal(total){
  const text=total?`${total} منتج`:'لا توجد نتائج مطابقة';if(status.textContent!==text)status.textContent=text;
 }});
 scope.cleanup(()=>{clearTimeout(timer);delete window.openStoreSearch;});
 let timer,term='',returnFocus,oldTitle,oldOverflow;
 const siblings=new Map();
 function backUrl(){try{const u=new URL(new URLSearchParams(location.search).get('return')||'/',location.origin);if(u.origin===location.origin&&u.pathname!=='/search')back.href=u.pathname+u.search;}catch{}}
 function update(){const n=query.value.trim().length;page.querySelector('#ssHint').hidden=n!==1;page.querySelector('#ssPopular').hidden=n>0;page.querySelector('#ssSubmit').hidden=n<2;}
 function syncUrl(){const u=new URL(location.href);if(term)u.searchParams.set('q',term);else u.searchParams.delete('q');u.searchParams.delete('page');history.replaceState(history.state,'',u);}
 function search(){
  clearTimeout(timer);batches.stop();term=query.value.trim();grid.replaceChildren();status.textContent='';update();syncUrl();
  if(term.length>=2)batches.start(new URLSearchParams({q:term}));
 }
 query.addEventListener('input',()=>{update();batches.stop();clearTimeout(timer);timer=setTimeout(search,120);});
 form.addEventListener('submit',e=>{e.preventDefault();if(!batches.busy||query.value.trim()!==term)search();});
 page.querySelector('#ssPopular').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();query.value=new URL(a.href).searchParams.get('q')||'';search();});

 function restore(restoreFocus=false){
  page.hidden=true;batches.stop();clearTimeout(timer);document.body.style.overflow=oldOverflow;
  for(const [node,inert]of siblings)node.inert=inert;siblings.clear();document.title=oldTitle;
  if(restoreFocus&&returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  returnFocus=null;
 }
 scope.onSuspend(()=>{if(embedded&&!page.hidden)restore();});
 function show(trigger){
  if(!page.hidden)return;
  window.storeNotice.clear();returnFocus=trigger||document.activeElement;oldTitle=document.title;oldOverflow=document.body.style.overflow;
  page.classList.add('ss-overlay');page.hidden=false;page.scrollTop=0;document.body.style.overflow='hidden';
  for(const node of document.body.children){if(node===page||node.matches('script,style,link,.cmp-bar,.cmp-confirm,.cmp-feedback,#store-notice'))continue;siblings.set(node,node.inert);node.inert=true;}
  const language=document.documentElement.lang==='en'?'en':'ar';
  document.title=`${language==='en'?'Search':'البحث'} | ${globalThis.storeBrand.names[language]}`;backUrl();query.value=new URLSearchParams(location.search).get('q')||'';search();
 }
 if(!embedded){backUrl();query.value=new URLSearchParams(location.search).get('q')||'';search();return;}
 window.openStoreSearch=(target,trigger)=>{
  if(!page.hidden||window.storeNavigation?.prepareSearch()===false)return;
  if(document.documentElement.lang==='en')target.searchParams.set('lang','en');
  history.pushState({...history.state,storePageKey:crypto.randomUUID(),storeSearchParentKey:history.state?.storePageKey,storeSearch:true},'',target);
  show(trigger);
  query.focus({preventScroll:true});
 };
 back.addEventListener('click',e=>{e.preventDefault();history.back();});
 scope.listenWindow('popstate',()=>{if(window.storeNavigation?.pending)return;if(location.pathname==='/search'&&history.state?.storeSearch)show();else if(!page.hidden)restore(true);});
 scope.listenDocument('keydown',e=>{if(e.key==='Escape'&&!page.hidden&&!document.querySelector('dialog[open]')){e.preventDefault();history.back();}});
 // Catch search links before the store's pending-write navigation guard. Opening
 // this already-present public view never discards the current document or writes.
 scope.listenWindow('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const link=e.target.closest('a[href]');if(!link||link.target&&link.target!=='_self'||link.hasAttribute('download'))return;
  const target=new URL(link.href,location.href);if(target.origin!==location.origin||target.pathname!=='/search'||page.contains(link))return;
  if(link.matches('.sj-search'))target.searchParams.set('return',location.pathname+location.search);
  e.preventDefault();e.stopImmediatePropagation();window.openStoreSearch(target,link);
 },true);
})();

});
