// Progressive client-side navigation over the existing Express HTML responses.
(() => {
 'use strict';
 const eligible=url=>url.origin===location.origin&&/^\/(?:index\.php|product\.php|category\.php|special\.php|favorites\.php|cart\.php|search\.php|search|p\/[^/]+|c\/[^/]+)?$/.test(url.pathname);
 if(window.storeNavigation)return;
 const release=document.documentElement.dataset.storeRelease;
 const enabled=()=>document.documentElement.dataset.storeNavigation==='1';
 if(!enabled())return;
 const signature=()=>JSON.stringify([window.storeStorage?.revision,window.storeCart?.revision,document.documentElement.getAttribute('data-delivery-selected'),document.documentElement.getAttribute('data-delivery-badges')]);
 const currentLanguage=()=>window.storeLanguage?.current||document.documentElement.lang||'ar';
 function routeKey(url){const key=new URL(url);if(key.pathname==='/index.php')key.pathname='/';key.searchParams.sort();return key.href;}
 async function fetchPage(url,signal){
  const response=await fetch(url,{signal,priority:'high',credentials:'same-origin',cache:'no-store',headers:{Accept:'text/html','X-Store-Navigation':'1'}});
  if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Page unavailable');
  return {html:await response.text(),finalUrl:response.url};
 }
 const loaded=new Set([...document.scripts].filter(s=>s.src).map(s=>s.src));
 const loading=new Map();
 const routableScript=url=>url.origin===location.origin&&(
  /^\/store-assets\/[a-f\d]{24}\/js\/(?:product-details|favorites|category-motion|category-listing)\.js$/.test(url.pathname)||
  /^\/js\/(?:product-details|favorites|category-motion|category-listing)\.js$/.test(url.pathname)&&url.searchParams.get('v')===release
 );
 function loadController(url){
  if(loaded.has(url))return Promise.resolve();
  if(loading.has(url))return loading.get(url);
  const script=document.createElement('script');script.src=url;script.dataset.storeRouteController='';
  const ready=new Promise((resolve,reject)=>{
   const finish=error=>{clearTimeout(timer);loading.delete(url);if(error){script.remove();reject(error);}else{loaded.add(url);resolve();}};
   const timer=setTimeout(()=>finish(Error('Controller timed out')),8000);
   script.addEventListener('load',()=>finish(),{once:true});
   script.addEventListener('error',()=>finish(Error('Controller unavailable')),{once:true});
  });
  loading.set(url,ready);document.head.append(script);return ready;
 }
 let sequence=0,request,requestTarget,renderedKey,renderedUrl=location.href;
 const key=()=>crypto.randomUUID();
 function stamp(){
  if(!history.state?.storePageKey)history.replaceState({...history.state,storePageKey:key(),storePageLanguage:document.documentElement.lang},'',location.href);
  renderedKey=history.state.storePageKey;
 }
 stamp();
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const positions=new Map();
 function savePosition(){positions.set(renderedKey,{x:scrollX,y:scrollY});if(positions.size>100)positions.delete(positions.keys().next().value);}
 function saveHistoryPosition(){
  if(history.state?.storeSearch||history.state?.storePageKey!==renderedKey)return;
  savePosition();
  history.replaceState({...history.state,storePagePosition:positions.get(renderedKey)},'');
 }
 let scrollFrame;
 window.addEventListener('scroll',()=>{cancelAnimationFrame(scrollFrame);if(!history.state?.storeSearch)scrollFrame=requestAnimationFrame(savePosition);},{passive:true});
 function notice(){
  window.storeNotice.show('pageFailed','error');
 }
 function waitForStyle(link,signal){
  if(link.sheet)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>finish(Error('Stylesheet timed out')),10000);
   function abort(){finish(signal.reason);}
   function finish(error){clearTimeout(timer);signal.removeEventListener('abort',abort);link.onload=link.onerror=null;error?reject(error):resolve();}
   link.onload=()=>finish();link.onerror=()=>finish(Error('Stylesheet unavailable'));
   if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true});
  });
 }
 async function visit(target,{pop=false,state}={}){
  const started=performance.now();
  const url=new URL(target,/^[?#]/.test(String(target))?location.href:document.baseURI);
  if(!enabled()||!eligible(url)||url.hash&&/token=/.test(url.hash)){++sequence;request?.abort();request=undefined;if(!window.navigation)window.storeLoading?.native(url);location.assign(url);return;}
  if(!pop||!url.searchParams.has('lang'))url.searchParams.set('lang',pop?state?.storePageLanguage||currentLanguage():currentLanguage());
  if(!pop&&!request){
   const current=new URL(location.href),destination=new URL(url);
   for(const value of [current,destination]){
    if(value.pathname==='/index.php')value.pathname='/';
    if(!value.searchParams.has('lang'))value.searchParams.set('lang',document.documentElement.lang||'ar');
    value.searchParams.sort();
   }
   if(current.href===destination.href){if(!url.hash)scrollTo({top:0,behavior:'instant'});return;}
  }
  const route=routeKey(url);
  if(!pop&&request&&!request.signal.aborted&&requestTarget===route)return;
  const requestedLanguage=currentLanguage();
  const version=++sequence,previous=request;request=new AbortController();
  requestTarget=route;
  const controller=request;
  const timeout=setTimeout(()=>controller.abort(new DOMException('Page request timed out','TimeoutError')),20000);
  const signal=controller.signal;
  const finishLoading=window.storeProgress?.begin({block:false});
  previous?.abort();
  const staged=[];
  let committing,committed=false;
  try{
   if(window.storeStorage?.hasPending()||window.storeCart?.hasPending()){
    await Promise.all([window.storeStorage?.flush(),window.storeCart?.flush()]);
   }
   if(version!==sequence)return;
   const revisions=signature();
   if(signal.aborted)throw signal.reason;
   const record=await fetchPage(url,signal);
   if(version!==sequence)return;
   const {html}=record,finalUrl=new URL(record.finalUrl);
   finalUrl.hash=url.hash;
   if(finalUrl.origin!==location.origin)throw Error('Unsupported redirect');
   if(!eligible(finalUrl)){if(pop)location.replace(finalUrl);else location.assign(finalUrl);return;}
   const next=new DOMParser().parseFromString(html,'text/html');
   const nextBase=new URL(next.querySelector('base[href]')?.getAttribute('href')||finalUrl,finalUrl);
   const required=[...next.querySelectorAll('script[src]')].map(script=>new URL(script.getAttribute('src'),nextBase).href).filter(url=>!loaded.has(url));
   if(next.documentElement.dataset.storeNavigation!=='1'||next.documentElement.dataset.storeRelease!==release||required.some(url=>!routableScript(new URL(url)))){
    // A new deploy needs its own runtime. Load that document once instead of
    // trapping an existing customer tab behind a permanent connection error.
    if(pop)location.replace(finalUrl.href);else location.assign(finalUrl.href);
    return;
   }
   // Prepare CSS while the old page remains interactive. Activation happens only
   // at commit, including the correct Arabic/English media attributes.
   const styles=new Map();
   const styleRoot=document.head.moveBefore?document:document.head;
   const existingStyles=new Map([...styleRoot.querySelectorAll('link[rel="stylesheet"]:not([data-store-staged])')].map(link=>[link.href,link]));
   await Promise.all([...required.map(loadController),...[...next.head.querySelectorAll('link[rel="stylesheet"]')].map(async source=>{
    const href=new URL(source.getAttribute('href'),nextBase).href;
    const media=source.getAttribute('media'),existing=existingStyles.get(href);
    const applies=!media||matchMedia(media).matches;
    // Reuse live sheets: no refetch, cascade changes or disabled-sheet wait.
    if(existing&&(existing.sheet||!applies)){styles.set(source,{link:existing,media});return;}
    const link=source.cloneNode();link.href=href;link.media='not all';link.dataset.storeStaged='';
    // Disabled media would otherwise queue behind every image of the old page.
    link.fetchPriority='high';
    const ready=applies?waitForStyle(link,signal):Promise.resolve();
    staged.push(link);document.head.append(link);await ready;
    styles.set(source,{link,media});
   })]);
   if(version!==sequence)return;
   if(signal.aborted)throw signal.reason;
   if((!pop&&requestedLanguage!==currentLanguage())||revisions!==signature()){
    await Promise.all([window.storeStorage?.flush(),window.storeCart?.flush()]);
    if(version!==sequence)return;
    if(signal.aborted)throw signal.reason;
    if(!pop)finalUrl.searchParams.set('lang',currentLanguage());
    if(pop)location.replace(finalUrl);else location.assign(finalUrl);
    return;
   }
   cancelAnimationFrame(scrollFrame);
   if(!pop)saveHistoryPosition();
   committing=finalUrl;
   window.storeNotice.clear();
   window.storePage.dispose();
   const runtime=[...document.querySelectorAll('script[src]')];
   const persistentHead=[...document.head.querySelectorAll('meta[name="viewport"],meta[name="theme-color"],style[data-store-font-faces]')];
   const head=[];
   for(const node of [...next.head.childNodes]){
    if(node.nodeName==='SCRIPT')continue;
    if(node.nodeName==='LINK'&&['preload','modulepreload','prefetch','preconnect','dns-prefetch'].includes(node.rel))continue;
    const style=styles.get(node);
    if(style){delete style.link.dataset.storeStaged;if(style.media===null)style.link.removeAttribute('media');else style.link.setAttribute('media',style.media);head.push(style.link);}
    else head.push(persistentHead.find(existing=>node.isEqualNode(existing))||document.importNode(node,true));
   }
   // Keep reused stylesheets attached. Moving them through a detached fragment
   // unloads active sheets and can expose the snapshot's unstyled overlays.
   const retained=new Set([...head,...runtime]);
   for(const node of [...document.head.childNodes])if(!retained.has(node))node.remove();
   let cursor=document.head.firstChild;
   for(const node of [...head,...runtime]){
    if(node===cursor){cursor=cursor.nextSibling;continue;}
    if(node.isConnected&&document.head.moveBefore)document.head.moveBefore(node,cursor);
    else document.head.insertBefore(node,cursor);
   }
   const pageScripts=[...next.querySelectorAll('script[data-store-page-script]')].map(script=>script.textContent);
   const body=next.body;
   body.querySelectorAll('script').forEach(script=>script.remove());
   document.body.replaceWith(body);
   const root=document.documentElement;
   for(const attr of [...root.attributes])if(attr.name!=='style')root.removeAttribute(attr.name);
   for(const attr of next.documentElement.attributes)root.setAttribute(attr.name,attr.value);
   if(pop){history.replaceState({...state,storePageLanguage:next.documentElement.lang,storeSearch:false},'',finalUrl);}
   else history.pushState({storePageKey:key(),storePageLanguage:next.documentElement.lang,storePageHasPrevious:true,storeSearch:false},'',finalUrl);
   renderedKey=history.state.storePageKey;renderedUrl=location.href;committed=true;
   window.storeLanguage?.adopt(next.documentElement.lang==='en'?'en':'ar');
   window.storePage.prepare();
   // Hydrate server state before any controller reads the replacement document.
   // Re-run only explicitly scoped presentation scripts, never persistence,
   // Identity, the language runtime or the router itself.
   for(const text of pageScripts){
    const script=document.createElement('script');script.textContent=text;document.body.append(script);script.remove();
   }
   window.storePage.mount();
   window.storePage.ready();
   window.updateCartBadges?.(window.storeCart?.count||0);
   const position=pop?(positions.get(renderedKey)||state?.storePagePosition):null;
   // Restore scroll in the same task as the DOM commit, before the next paint.
   if(version!==sequence)return;
   if(position)scrollTo({left:position.x,top:position.y,behavior:'instant'});
   else if(finalUrl.hash){try{document.getElementById(decodeURIComponent(finalUrl.hash.slice(1)))?.scrollIntoView();}catch{}}
   else scrollTo({left:0,top:0,behavior:'instant'});
   if(!pop){
    // Reset the tab starting point without turning the product title into a
    // focused control (the browser draws a black focus rectangle around it).
    const body=document.body,tabindex=body.getAttribute('tabindex');
    body.setAttribute('tabindex','-1');body.focus({preventScroll:true});
    if(tabindex===null)body.removeAttribute('tabindex');else body.setAttribute('tabindex',tabindex);
   }
   document.dispatchEvent(new CustomEvent('store:navigation-end',{detail:{url:location.href,source:'network',duration:performance.now()-started}}));
  }catch(error){
   if(version!==sequence||error?.name==='AbortError')return;
   if(committing){
    if(pop||committed)location.replace(committing);else location.assign(committing);
    return;
   }
   if(pop)history.replaceState({storePageKey:renderedKey,storePageLanguage:document.documentElement.lang,storePagePosition:positions.get(renderedKey)},'',renderedUrl);
   notice();
  }finally{
   finishLoading?.();
   clearTimeout(timeout);
   if(!committed)for(const link of staged)link.remove();
   if(version===sequence)request=undefined;
  }
 }
 function prepareSearch(){
  if(history.state?.storePageKey!==renderedKey)return false;
  ++sequence;request?.abort();request=undefined;
  cancelAnimationFrame(scrollFrame);saveHistoryPosition();
  return true;
 }
 window.storeNavigation=Object.freeze({visit,prepareSearch,get pending(){return Boolean(request);}});
 document.addEventListener('click',event=>{
  if(!enabled()||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest?.('a[href]');
  if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self'||link.closest('[data-store-native]'))return;
  const raw=link.getAttribute('href');if(!raw||raw.startsWith('#'))return;
  const url=new URL(link.href,location.href);if(!eligible(url))return;
  if(url.pathname===location.pathname&&url.search===location.search&&url.hash)return;
  event.preventDefault();void visit(url);
 });
 document.addEventListener('submit',event=>{
  const form=event.target;
  if(!enabled()||event.defaultPrevented||(event.submitter?.formMethod||form.method).toLowerCase()!=='get'||(event.submitter?.formTarget||form.target)&& (event.submitter?.formTarget||form.target)!=='_self')return;
  const url=new URL(event.submitter?.formAction||form.action,location.href);if(!eligible(url))return;
  const data=new FormData(form);if(event.submitter?.name)data.append(event.submitter.name,event.submitter.value);
  url.search=new URLSearchParams(data).toString();event.preventDefault();void visit(url);
 });
 window.addEventListener('popstate',event=>{
  cancelAnimationFrame(scrollFrame);
  // Search owns its embedded overlay history; it is not a replacement document.
  if(event.state?.storeSearch&&event.state.storeSearchParentKey===renderedKey&&new URL(renderedUrl).pathname!=='/search'&&document.getElementById('ssPage')){++sequence;request?.abort();request=undefined;return;}
  if(event.state?.storePageKey===renderedKey){++sequence;request?.abort();request=undefined;return;} // Existing overlay/hash entry.
  if(!request&&(!document.getElementById('ssPage')||document.getElementById('ssPage').hidden||new URL(renderedUrl).pathname==='/search'))savePosition();
  void visit(location.href,{pop:true,state:event.state||{storePageKey:key()}});
 });
 // BFCache restores live DOM, including open dialogs and obsolete customer state.
 // Reconcile through the same fresh-document commit used for history navigation.
 window.addEventListener('pageshow',event=>{
  if(event.persisted&&enabled())void visit(location.href,{pop:true,state:history.state});
  else if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
   const position=history.state?.storePagePosition;
   if(position)scrollTo({left:position.x,top:position.y,behavior:'instant'});
  }
 });
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(scrollFrame);saveHistoryPosition();++sequence;request?.abort();request=undefined;});
})();
