window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
(() => {
 // Fit whole product names using real font sizes, never transforms or condensed
 // glyphs. Re-measure after local fonts load, responsive changes, and new cards.
 const titleWidths=new WeakMap();
 function fitTitle(title){
  if(!title.isConnected||!title.clientWidth)return;
  title.style.removeProperty('--store-title-size');
  const base=parseFloat(getComputedStyle(title).fontSize);
  if(title.scrollWidth<=title.clientWidth)return;
  let low=12,high=base;
  while(high-low>.1){
   const size=(low+high)/2;
   title.style.setProperty('--store-title-size',size+'px');
   if(title.scrollWidth>title.clientWidth)high=size;else low=size;
  }
  title.style.setProperty('--store-title-size',low.toFixed(2)+'px');
 }
 const titleObserver=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   if(titleWidths.get(target)===contentRect.width)continue;
   titleWidths.set(target,contentRect.width);fitTitle(target);
  }
 });
 // Measuring every offscreen catalogue title forces hundreds of synchronous
 // layouts. Fit only titles approaching the viewport, before they become visible.
 const visibleTitles=new Set();
 const titleVisibility=IntersectionObserver?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting){visibleTitles.add(target);titleObserver.observe(target);fitTitle(target);}
   else{visibleTitles.delete(target);titleObserver.unobserve(target);}
  }
 },{rootMargin:'300px'}):null;
 scope.cleanup(()=>visibleTitles.clear());
 const observedTitles=new WeakSet();
 const spacedCards=new Map();
 const spacingSelector='.product-card.store-product-card,.store-favorites .fav-card';
 const spacingProperties=['extra-gap','edge-shift','list-image-align','height','media-width','media-height','media-padding','image-width','image-height','price-height','amount-height','detail-inset'].map(name=>'--store-card-'+name);
 const setCardMetric=(card,name,value)=>card.style.setProperty('--store-card-'+name,value+'px');
 function alignCardEdges({card,media,image,footer}){
  const bounds=card.getBoundingClientRect();
  const imageBounds=(image||media).getBoundingClientRect();
  const fittedInset=image?.naturalWidth ? Math.max(0,(imageBounds.height-imageBounds.width*image.naturalHeight/image.naturalWidth)/2) : 0;
  const top=imageBounds.top-bounds.top+fittedInset;
  const bottom=bounds.bottom-footer.getBoundingClientRect().bottom;
  return (top-bottom)/2;
 }
 let spacingFrame;
 function scheduleCardSpacing(){
  if(spacingFrame||!spacedCards.size)return;
  spacingFrame=requestAnimationFrame(()=>{
   spacingFrame=0;
   const root=document.documentElement;
   root.setAttribute('data-store-measuring-cards','baseline');
   try{
    for(const card of spacedCards.keys())for(const property of spacingProperties)card.style.removeProperty(property);
    const spacing=[];
    for(const card of spacedCards.keys()){
     const bounds=card.getBoundingClientRect();
     if(!bounds.width||!bounds.height)continue;
     const favorite=card.classList.contains('fav-card');
     const list=!favorite&&Boolean(card.closest('[data-category-listing][data-cl-view=list]'));
     const media=card.querySelector(favorite?'.fav-image':':scope > .product-image');
     const footer=card.querySelector(favorite?'.fav-actions':':scope > .product-footer');
     if(!media||!footer)continue;
     const detail=card.querySelector(list?'.cl-card-specs':'.store-card-details');
     const gapCount=favorite?4:(list?5:6)+(detail?.offsetHeight?1:0);
     const image=media.querySelector('img');
     const price=card.querySelector('.product-price');
     const amount=price?.querySelector('.current-price');
     const feedback=favorite?card.querySelector('.fav-feedback'):null;
     spacing.push({card,list,favorite,media,image,price,amount,detail,gapCount,extra:bounds.height*.1/gapCount,footer:feedback?.offsetHeight?feedback:footer});
    }
    for(const {card,list,extra} of spacing){
     setCardMetric(card,'extra-gap',extra);
     if(list)card.style.setProperty('--store-card-list-image-align','start');
    }
    const refinements=spacing.filter(({favorite,image,price,amount})=>!favorite&&image&&price&&amount).map(entry=>{
     const {card,list,media,image,price,amount,detail}=entry;
     const mediaBounds=media.getBoundingClientRect();
     const imageBounds=image.getBoundingClientRect();
     const priceHeight=price.getBoundingClientRect().height;
     const style=getComputedStyle(card);
     const availableWidth=parseFloat(style.width)-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth)-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
     const imageWidth=imageBounds.width*1.1;
     const imageHeight=imageBounds.height*1.1;
     const mediaWidth=list?mediaBounds.width:Math.min(availableWidth,Math.max(mediaBounds.width,imageWidth+2));
     const mediaHeight=Math.max(mediaBounds.height,imageHeight+2);
     const detailInset=detail?.offsetHeight?2:0;
     const addedHeight=(list?0:mediaHeight-mediaBounds.height)+priceHeight*.1-detailInset;
     return {card,metrics:{
      height:card.getBoundingClientRect().height,
      'image-width':imageWidth,'image-height':imageHeight,
      'media-width':mediaWidth,'media-height':mediaHeight,'media-padding':0,
      'price-height':priceHeight*1.1,'amount-height':amount.getBoundingClientRect().height*1.1,
      'detail-inset':detailInset,'extra-gap':entry.extra-addedHeight/entry.gapCount
     }};
    });
    for(const {card,metrics} of refinements){
     for(const [name,value] of Object.entries(metrics))setCardMetric(card,name,value);
    }
    root.setAttribute('data-store-measuring-cards','align');
    const shifts=spacing.map(entry=>alignCardEdges(entry));
    spacing.forEach(({card},index)=>setCardMetric(card,'edge-shift',shifts[index]));
    for(const card of spacedCards.keys())spacedCards.set(card,{width:card.offsetWidth,height:card.offsetHeight});
   }finally{root.removeAttribute('data-store-measuring-cards');}
  });
 }
 const spacingObserver=new ResizeObserver(entries=>{
  if(entries.some(({target})=>{
   const size=spacedCards.get(target);
   return size&&(target.offsetWidth!==size.width||target.offsetHeight!==size.height);
  }))scheduleCardSpacing();
 });
 function watchCardSpacing(){
  for(const card of spacedCards.keys())if(!card.isConnected){spacingObserver.unobserve(card);spacedCards.delete(card);}
  for(const card of document.querySelectorAll(spacingSelector)){
   if(spacedCards.has(card))continue;
   spacedCards.set(card,null);
   spacingObserver.observe(card,{box:'border-box'});
   scheduleCardSpacing();
  }
 }
 const boundGalleries=new WeakSet();
 function bindGallery(slider){
  if(boundGalleries.has(slider))return;
  const track=slider.querySelector('.pc-image-track'),dots=[...slider.querySelectorAll('.pc-image-dots span')];
  if(!track||dots.length<2)return;
  boundGalleries.add(slider);
  function showImage(index){
   const image=track.children[index]?.querySelector('img[data-store-gallery-src]');
   if(!image)return;
   image.loading='eager';image.src=image.dataset.storeGallerySrc;image.removeAttribute('data-store-gallery-src');
  }
  const current=()=>Math.min(dots.length-1,Math.round(Math.abs(track.scrollLeft)/(track.clientWidth||1)));
  const warmAdjacent=(index=current())=>{showImage(index-1);showImage(index+1);};
  let frame,startX,dragged=false;
  slider.addEventListener('pointerenter',()=>warmAdjacent(),{passive:true});
  slider.addEventListener('pointerdown',event=>{startX=event.clientX;dragged=false;warmAdjacent();});
  slider.addEventListener('pointermove',event=>{if(Math.abs(event.clientX-startX)>8)dragged=true;});
  slider.addEventListener('click',event=>{if(!dragged)return;event.preventDefault();event.stopPropagation();dragged=false;},true);
  track.addEventListener('scroll',()=>{
   if(frame)return;
   frame=requestAnimationFrame(()=>{frame=0;const index=current();showImage(index);warmAdjacent(index);dots.forEach((dot,position)=>dot.classList.toggle('active',position===index));});
  },{passive:true});
  dots.forEach((dot,index)=>dot.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();showImage(index);
   const direction=getComputedStyle(track).direction==='rtl'?-1:1;
   track.scrollTo({left:track.clientWidth*index*direction,behavior:'smooth'});
  }));
 }
 function watchTitles(){
  document.querySelectorAll('.store-product-card .store-card-model').forEach(title=>{
   if(observedTitles.has(title))return;
   observedTitles.add(title);
   if(titleVisibility)titleVisibility.observe(title);else{visibleTitles.add(title);titleObserver.observe(title);fitTitle(title);}
  });
 }
 let deliveryTimer;
 function paintDeliveryBadges(){
  clearTimeout(deliveryTimer);
  const root=document.documentElement;
  const state=root.hasAttribute('data-delivery-selected')?JSON.parse(root.getAttribute('data-delivery-badges')||'null'):null;
  const remaining=state?.expiresAt-Date.now();
  const eligible=new Set(remaining>0?state.ids:[]);
  document.querySelectorAll('[data-delivery-product]').forEach(badge=>{
   if(eligible.has(Number(badge.dataset.deliveryProduct)))badge.removeAttribute('aria-hidden');
   else badge.setAttribute('aria-hidden','true');
  });
  if(remaining>0)deliveryTimer=setTimeout(paintDeliveryBadges,remaining);
 }
 function paintCart(){
  const cartIds=new Set(window.storeCart?.productIds);
  const english=document.documentElement.lang==='en';
  document.querySelectorAll('.store-product-card .cart-fab').forEach(button=>{
   const added=cartIds.has(button.dataset.productId);
   button.classList.toggle('store-card-in-cart',added);
   button.setAttribute('aria-label',added?(english?'Remove from cart':'إزالة من السلة'):(english?'Add to cart':'إضافة إلى السلة'));
  });
 }
 function paint(){
  watchTitles();
  watchCardSpacing();
  document.querySelectorAll('.pc-image-slider').forEach(bindGallery);
  paintDeliveryBadges();
  paintCart();
  document.querySelectorAll('.store-product-card .product-wishlist').forEach(button=>window.paintWishlistButton?.(button));
 }
 const observer=new MutationObserver(records=>{
  if(records.some(record=>record.attributeName==='data-cl-view'||(record.attributeName==='hidden'&&record.target.matches(spacingSelector))))scheduleCardSpacing();
  if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&(node.matches(spacingSelector)||node.querySelector(spacingSelector))))){paint();scheduleCardSpacing();}
 });
 scope.listenDocument('DOMContentLoaded',()=>{paint();observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-cl-view','hidden']})});
 scope.listenDocument('load',event=>{
  const image=event.target;
  if(image.matches?.('.product-image img,.fav-image img')&&image===image.closest('.product-image,.fav-image').querySelector('img'))scheduleCardSpacing();
 },true);
 document.fonts.ready.then(()=>{
  if(!scope.active)return;
  visibleTitles.forEach(fitTitle);
  scheduleCardSpacing();
 });
 scope.listenWindow('store:cart-change',paint);
 scope.listenWindow('store:delivery-location-change',paintDeliveryBadges);
 scope.listenWindow('store:delivery-badges-change',paintDeliveryBadges);
 scope.listenWindow('pageshow',paintDeliveryBadges);
 scope.listenDocument('visibilitychange',()=>{if(!document.hidden)paintDeliveryBadges();});
 scope.listenWindow('store:language-change',()=>{visibleTitles.forEach(fitTitle);paintCart();scheduleCardSpacing();});
 // Refresh a page restored from the back/forward cache after cart removal.
 scope.listenWindow('pageshow',async event=>{
  if(!event.persisted||document.documentElement.dataset.storeNavigation==='1')return;
  try{
   const snapshot=await window.storeProgress.request('/api/cart',{cache:'no-store'},response=>response.ok?response.json():null,{block:false});
   if(snapshot&&scope.active)window.storeCart?.sync(snapshot);
  }catch{}
 });
})();

});
