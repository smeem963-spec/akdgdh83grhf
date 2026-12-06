(() => {
 'use strict';
 if(window.storeLoading)return;
 const delay=150,deadline=20000,noop=()=>{};
 const block=(kind='')=>`<span class="sk-block ${kind}"></span>`;
 const lines=block('sk-line')+block('sk-line sk-line-short');
 const card=`<div class="store-skeleton-card" aria-hidden="true">${block('sk-card-media')}${lines}${block('sk-price')}</div>`;
 const grid=`<div class="sk-grid">${card.repeat(10)}</div>`;
 const row=`<div class="sk-row">${block('sk-thumb')}<div>${lines}${block('sk-price')}</div></div>`;
 const title=block('sk-heading');
 const homeSection=`<section class="sk-home-section"><div class="sk-home-heading">${title}${block('sk-home-link')}</div><div class="sk-home-grid">${card.repeat(2)}</div></section>`;
 const layouts={
  home:block('sk-banner')+homeSection.repeat(2),
  catalog:title+grid,
  search:grid,
  directory:`<div class="sk-directory">${(`<div>${block('sk-category')}${block('sk-line')}</div>`).repeat(9)}</div>`,
  product:`<div class="sk-product">${block('sk-detail-media')}<div>${title}${lines}${block('sk-price')}${block('sk-panel')}</div></div>`,
  favorites:row.repeat(3),
  cart:title+row.repeat(2)+block('sk-panel'),
  orders:title+row.repeat(3),
  account:title+block('sk-panel')+block('sk-panel')+block('sk-panel')
 };
 function layoutFor(url){
  if(url.origin!==location.origin)return;
  const path=url.pathname;
  if(/^\/(?:index\.php)?$/.test(path))return 'home';
  if(/^\/(?:product\.php|p\/[^/]+)$/.test(path))return 'product';
  if(/^\/(?:category\.php|special\.php|c\/[^/]+)$/.test(path))return 'catalog';
  if(path==='/categories.php')return 'directory';
  if(path==='/search'||path==='/search.php')return 'search';
  if(path==='/favorites.php')return 'favorites';
  if(path==='/cart.php')return 'cart';
  if(/^\/orders?\.php$/.test(path))return 'orders';
  if(/^\/(?:account|profile|account-balance|reviews)\.php$/.test(path))return 'account';
 }
 let pending,placementFrame;
 function place(layer){
  const height=document.documentElement.clientHeight;
  const search=document.querySelector('#ssPage:not([hidden])');
  const header=search?.querySelector('.ss-header')||document.querySelector('body > header, body > .main-header');
  const bottom=search?null:document.querySelector('.home-bottom-nav');
  const headRect=header?.getBoundingClientRect(),footRect=bottom?.getBoundingClientRect();
  const top=headRect&&headRect.top<height/3?Math.max(0,headRect.bottom):0;
  const end=footRect?.height&&footRect.top>top&&footRect.top<height?height-footRect.top:0;
  layer.style.insetBlockStart=`${top}px`;
  layer.style.insetBlockEnd=`${end}px`;
 }
 function schedulePlacement(){
  if(!pending?.layer||placementFrame!==undefined)return;
  placementFrame=requestAnimationFrame(()=>{
   placementFrame=undefined;
   if(pending?.layer)place(pending.layer);
  });
 }
 function navigation(url,signal,{native=false}={}){
  const kind=layoutFor(url);
  if(!kind||signal?.aborted||navigator.onLine===false){pending?.finish();return noop;}
  const layer=pending?.layer;
  if(layer)pending.layer=null;
  pending?.finish();
  const state={layer,finish,native};
  pending=state;
  const timer=setTimeout(show,delay),limit=setTimeout(()=>{
   finish();
   if(native)window.storeNotice?.error('network');
  },deadline);
  function show(){
   const layer=state.layer||document.createElement('div');
   state.layer=layer;
   layer.className='store-skeleton-route';layer.dataset.layout=kind;
   layer.setAttribute('role','progressbar');
   layer.setAttribute('aria-label',document.documentElement.lang==='en'?'Loading page':'جارٍ تحميل الصفحة');
   layer.innerHTML=`<div class="sk-route-inner" aria-hidden="true">${layouts[kind]}</div>`;
   place(layer);
   if(!layer.isConnected)document.body.append(layer);
  }
  function finish(){
   clearTimeout(timer);clearTimeout(limit);
   signal?.removeEventListener('abort',finish);
   state.layer?.remove();
   if(pending===state){pending=undefined;cancelAnimationFrame(placementFrame);placementFrame=undefined;}
  }
  if(layer){clearTimeout(timer);show();}
  signal?.addEventListener('abort',finish,{once:true});
  return finish;
 }
 const native=url=>navigation(url,undefined,{native:true});
 if(window.navigation){
  window.navigation.addEventListener('navigate',event=>{
   if(event.destination.sameDocument||event.downloadRequest!=null||event.formData)return;
   navigation(new URL(event.destination.url),event.signal,{native:true});
  });
  for(const type of ['navigatesuccess','navigateerror'])window.navigation.addEventListener(type,()=>{if(pending?.native)pending.finish();});
 }else{
  window.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const link=event.target.closest?.('a[href]');
   if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self'||link.getAttribute('href').startsWith('#'))return;
   const url=new URL(link.href),here=new URL(location.href);
   if(url.pathname===here.pathname&&url.search===here.search&&url.hash)return;
   native(url);
  });
  window.addEventListener('submit',event=>{
   if(event.defaultPrevented||event.target.method!=='get'||event.target.target&&event.target.target!=='_self')return;
   const action=event.submitter?.getAttribute('formaction')||event.target.action;
   if(action&&(!event.submitter?.hasAttribute('formmethod')||event.submitter.formMethod==='get'))native(new URL(action,document.baseURI));
  });
 }
 window.addEventListener('resize',schedulePlacement,{passive:true});
 window.addEventListener('scroll',schedulePlacement,{passive:true});
 window.addEventListener('pagehide',()=>pending?.finish());
 window.addEventListener('offline',()=>pending?.finish());
 function batch(container){
  let nodes=[];
  const timer=setTimeout(()=>{
   if(!container.isConnected)return;
   const width=innerWidth,count=width<=640?2:width<=900?3:width<1280?4:5;
   const template=document.createElement('template');template.innerHTML=card.repeat(count);
   nodes=[...template.content.children];container.append(template.content);
  },delay);
  return ()=>{clearTimeout(timer);for(const node of nodes)node.remove();nodes=[];};
 }
 const media=[
  '.product-image img','.hero-slide-item img','.hs-slide img','.home-slider-section img',
  '.drawer-categories img','.category-card img','.cat-item img','.category-item img','.category-directory-card img',
  '.fav-image img','.cart-product-image img','.orders-image','.profile-review-product img',
  '.pdp-additional-link img','.account-shell img'
 ].join(',');
 const watched=new WeakMap();
 const observer=window.IntersectionObserver?new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);waitForMedia(entry.target);}
 },{rootMargin:'120px'}):null;
 function finishMedia(image,reveal=false){
  const state=watched.get(image);
  if(state){clearTimeout(state.timer);watched.delete(image);}
  observer?.unobserve(image);
  const waiting=image.hasAttribute('data-store-media-wait');
  image.removeAttribute('data-store-media-wait');
  if(waiting&&reveal){
   image.setAttribute('data-store-media-ready','');
   setTimeout(()=>image.removeAttribute('data-store-media-ready'),180);
  }
 }
 function waitForMedia(image,immediate=false){
  if(!image.isConnected||image.complete||watched.has(image))return;
  const state={};
  watched.set(image,state);
  const show=()=>{
   if(!image.isConnected||image.complete){finishMedia(image);return;}
   image.setAttribute('data-store-media-wait','');
  };
  if(immediate)show();else state.timer=setTimeout(show,delay);
 }
 const mediaPending=image=>!image.complete&&Boolean(image.getAttribute('src')||image.getAttribute('srcset'));
 function watch(image){
  if(!mediaPending(image))return;
  if(observer)observer.observe(image);else waitForMedia(image);
 }
 function scan(node,handle){
  if(node.nodeType!==1)return;
  if(node.matches(media))handle(node);
  node.querySelectorAll(media).forEach(handle);
 }
 for(const event of ['load','error'])document.addEventListener(event,ev=>{
  if(ev.target instanceof HTMLImageElement)finishMedia(ev.target,event==='load');
 },true);
 function primeMedia(){
  const images=[...document.body.querySelectorAll(media)].filter(mediaPending);
  const visible=new Set(images.filter(image=>{
   if(image.loading==='lazy')return false;
   const rect=image.getBoundingClientRect();
   return rect.width&&rect.height&&rect.top<innerHeight&&rect.bottom>0&&rect.left<innerWidth&&rect.right>0;
  }));
  for(const image of images){
   if(visible.has(image))waitForMedia(image,true);else watch(image);
  }
 }
 primeMedia();
 document.addEventListener('store:navigation-end',primeMedia);
 new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='attributes'){
    const image=record.target;
    if(image.matches(media)){finishMedia(image);watch(image);}
   }else{
    for(const node of record.removedNodes)scan(node,image=>{if(!image.isConnected)finishMedia(image);});
    for(const node of record.addedNodes)scan(node,watch);
   }
  }
 }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset']});
 window.storeLoading=Object.freeze({navigation,native,batch,handles:url=>Boolean(layoutFor(url))});
})();
