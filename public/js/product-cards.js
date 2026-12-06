window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
(() => {
 // Fit whole product names using real font sizes, never transforms or condensed
 // glyphs. Re-measure after local fonts load, responsive changes, and new cards.
 const titleWidths=new WeakMap();
 function fitTitle(title){
  if(!title.isConnected||!title.clientWidth)return;
  const previous=title.style.getPropertyValue('--store-title-size');
  title.style.removeProperty('--store-title-size');
  const base=parseFloat(getComputedStyle(title).fontSize);
  if(title.scrollWidth>title.clientWidth){
   let low=12,high=base;
   while(high-low>.1){
    const size=(low+high)/2;
    title.style.setProperty('--store-title-size',size+'px');
    if(title.scrollWidth>title.clientWidth)high=size;else low=size;
   }
   title.style.setProperty('--store-title-size',low.toFixed(2)+'px');
  }
  if(previous!==title.style.getPropertyValue('--store-title-size'))scheduleCardBalance(title.closest('.store-product-card'));
 }
 const titleObserver=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const width=target.clientWidth;
   if(titleWidths.get(target)===width)continue;
   titleWidths.set(target,width);fitTitle(target);
  }
 });
 // Measuring every offscreen catalogue title forces hundreds of synchronous
 // layouts. Fit only titles approaching the viewport, before they become visible.
 const activeTitles=new Map();
 const spacedCards=new Map();
 const dirtyCards=new Set();
 const knownCards=new Set();
 const spacingSelector='.product-card.store-product-card,.store-favorites .fav-card';
 const imageScale=.95;
 const balanceProperties=['image-scale','media-offset','info-offset','price-offset','status-offset','footer-offset'].map(name=>'--store-card-'+name);
 const spacingProperties=['extra-gap','edge-shift','list-image-align','height','media-width','media-height','media-padding','image-width','image-height','price-height','amount-height','detail-inset'].map(name=>'--store-card-'+name).concat(balanceProperties);
 const setCardMetric=(card,name,value)=>card.style.setProperty('--store-card-'+name,value+'px');
 function alignCardEdges({card,media,image,footer}){
  const bounds=card.getBoundingClientRect();
  const imageBounds=(image||media).getBoundingClientRect();
  const fittedInset=image?.naturalWidth ? Math.max(0,(imageBounds.height-imageBounds.width*image.naturalHeight/image.naturalWidth)/2) : 0;
  const top=imageBounds.top-bounds.top+fittedInset;
  const bottom=bounds.bottom-footer.getBoundingClientRect().bottom;
  return (top-bottom)/2;
 }
 const warrantyCanvas=document.createElement('canvas').getContext('2d');
 function warrantyTextBottom(label,inkInsets){
  const bounds=label.getBoundingClientRect();
  if(!warrantyCanvas)return bounds.bottom;
  const {fontWeight,fontSize,fontFamily,direction}=getComputedStyle(label);
  const font=`${fontWeight} ${fontSize} ${fontFamily}`;
  const text=label.textContent;
  const key=JSON.stringify([font,direction,text,bounds.height]);
  if(!inkInsets.has(key)){
   warrantyCanvas.font=font;
   warrantyCanvas.direction=direction;
   const ink=warrantyCanvas.measureText(text);
   const inset=(bounds.height-ink.fontBoundingBoxAscent+ink.fontBoundingBoxDescent)/2-ink.actualBoundingBoxDescent;
   inkInsets.set(key,Number.isFinite(inset)?inset:0);
  }
  return bounds.bottom-inkInsets.get(key);
 }
 function balanceCardGaps({card,list,image,price,footer},inkInsets){
  const status=price?.nextElementSibling;
  const badge=status?.matches('.store-card-status')&&[...status.children].find(child=>child.offsetHeight);
  const action=footer.querySelector(':scope > :is(button,a)');
  if(!image||!badge||!action)return;
  const bounds=card.getBoundingClientRect();
  const imageBounds=image.getBoundingClientRect();
  const priceBounds=price.getBoundingClientRect();
  const badgeBounds=badge.getBoundingClientRect();
  const actionBounds=action.getBoundingClientRect();
  const warranty=price.previousElementSibling?.querySelector(':scope.store-card-warranty > span');
  const warrantySpace=warranty?priceBounds.top-warrantyTextBottom(warranty,inkInsets):0;
  const fittedHeight=image.naturalWidth?Math.min(imageBounds.height,imageBounds.width*image.naturalHeight/image.naturalWidth):imageBounds.height;
  const imageTop=imageBounds.top+(imageBounds.height-fittedHeight)/2;
  const freedHeight=fittedHeight*(1-imageScale);
  const bottomSpace=bounds.bottom-priceBounds.bottom-badgeBounds.height-actionBounds.height;
  const mediaSpace=list?0:imageTop-bounds.top+freedHeight;
  const gap=(bottomSpace+warrantySpace+mediaSpace)/(3+Number(!list)+Number(Boolean(warranty)));
  const mediaOffset=bounds.top+gap-imageTop-freedHeight/2;
  const priceOffset=warranty?gap-warrantySpace:0;
  return {
   'media-offset':mediaOffset,
   'info-offset':list?0:mediaOffset-freedHeight/2,
   'price-offset':priceOffset,
   'status-offset':priceBounds.bottom+priceOffset+gap-badgeBounds.top,
   'footer-offset':bounds.bottom-gap-actionBounds.bottom
  };
 }
 const balancedCards=new WeakMap();
 const pendingBalances=new Set();
 let balanceFrame;
 function applyCardBalances(entries){
  const inkInsets=new Map();
  for(const {card} of entries)for(const property of balanceProperties)card.style.removeProperty(property);
  const balances=entries.map(entry=>({card:entry.card,offsets:balanceCardGaps(entry,inkInsets)}));
  for(const {card,offsets} of balances){
   card.style.setProperty('--store-card-image-scale',imageScale);
   if(offsets)for(const [name,value] of Object.entries(offsets))if(value)card.style.setProperty('--store-card-'+name,`0 ${value}px`);
  }
 }
 function scheduleCardBalance(card){
  if(!balancedCards.has(card))return;
  pendingBalances.add(card);
  if(balanceFrame)return;
  balanceFrame=requestAnimationFrame(()=>{
   balanceFrame=0;
   const entries=[...pendingBalances].filter(card=>card.isConnected&&card.offsetWidth).map(card=>balancedCards.get(card));
   pendingBalances.clear();
   applyCardBalances(entries);
  });
 }
 let spacingFrame;
 function scheduleCardSpacing(card){
  if(card){if(spacedCards.has(card))dirtyCards.add(card);}
  else for(const active of spacedCards.keys())dirtyCards.add(active);
  if(spacingFrame||!dirtyCards.size||document.hidden)return;
  spacingFrame=requestAnimationFrame(measureCardSpacing);
 }
 function measureCardSpacing(){
   spacingFrame=0;
   const batch=[...dirtyCards].filter(card=>card.isConnected&&spacedCards.has(card));
   dirtyCards.clear();
   if(!batch.length)return;
   const grids=new Set(batch.map(card=>card.parentElement).filter(grid=>grid.matches('.home-product-section > .products-grid:not([data-store-card-layout-ready])')));
   for(const grid of grids)grid.setAttribute('data-store-card-measuring','');
   for(const card of batch)card.setAttribute('data-store-card-measuring','baseline');
   try{
    for(const card of batch)for(const property of spacingProperties)card.style.removeProperty(property);
    const spacing=[];
    for(const card of batch){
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
     const grid=card.parentElement;
     if(grid.matches('.home-product-section > .products-grid'))grid.setAttribute('data-store-card-layout-ready','');
    }
    for(const card of batch)card.setAttribute('data-store-card-measuring','align');
    const shifts=spacing.map(entry=>alignCardEdges(entry));
    spacing.forEach(({card},index)=>setCardMetric(card,'edge-shift',shifts[index]));
    const balanced=spacing.filter(({favorite})=>!favorite);
    for(const entry of balanced)balancedCards.set(entry.card,entry);
    applyCardBalances(balanced);
    for(const card of batch)spacedCards.set(card,{width:card.offsetWidth,height:card.offsetHeight});
   }finally{
    for(const card of batch)card.removeAttribute('data-store-card-measuring');
    for(const grid of grids)grid.removeAttribute('data-store-card-measuring');
   }
 }
 const spacingObserver=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const size=spacedCards.get(target);
   if(size&&(target.offsetWidth!==size.width||target.offsetHeight!==size.height))scheduleCardSpacing(target);
  }
 });
 function activateSpacing(card){
  if(spacedCards.has(card))return;
  const title=card.querySelector('.store-card-model');
  if(title){
   activeTitles.set(card,title);
   titleWidths.set(title,title.clientWidth);
   titleObserver.observe(title);
   fitTitle(title);
  }
  spacedCards.set(card,null);
  spacingObserver.observe(card,{box:'border-box'});
  scheduleCardSpacing(card);
 }
 function deactivateSpacing(card){
  const title=activeTitles.get(card);
  if(title){titleObserver.unobserve(title);activeTitles.delete(card);}
  spacingObserver.unobserve(card);
  spacedCards.delete(card);
  dirtyCards.delete(card);
 }
 const spacingVisibility=IntersectionObserver?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!target.isConnected||!knownCards.has(target))continue;
   if(isIntersecting)activateSpacing(target);
   else deactivateSpacing(target);
  }
 },{rootMargin:'500px'}):null;
 function watchCardSpacing(){
  for(const card of knownCards)if(!card.isConnected){spacingVisibility?.unobserve(card);deactivateSpacing(card);knownCards.delete(card);}
  for(const card of document.querySelectorAll(spacingSelector)){
   if(knownCards.has(card))continue;
   knownCards.add(card);
   if(spacingVisibility)spacingVisibility.observe(card);else activateSpacing(card);
  }
 }
 const boundGalleries=new WeakSet();
 const observedGalleries=new WeakSet();
 const galleryVisibility=IntersectionObserver?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   galleryVisibility.unobserve(target);
   if(target.isConnected)bindGallery(target);
  }
 },{rootMargin:'500px'}):null;
 const pendingGalleries=new Set();
 function bindGallery(slider){
  if(boundGalleries.has(slider))return;
  pendingGalleries.delete(slider);
  galleryVisibility?.unobserve(slider);
  const track=slider.querySelector('.pc-image-track'),dots=[...slider.querySelectorAll('.pc-image-dots span')];
  if(!track||dots.length<2)return;
  boundGalleries.add(slider);
  function showImage(index){
   const slide=track.children[index];
   if(!slide)return;
   const existing=slide.querySelector('img[data-store-gallery-src]');
   const source=slide.dataset.storeGallerySrc||existing?.dataset.storeGallerySrc;
   if(!source)return;
   const image=existing||track.firstElementChild?.querySelector('img')?.cloneNode(false)||document.createElement('img');
   image.removeAttribute('src');image.removeAttribute('srcset');image.removeAttribute('sizes');image.removeAttribute('fetchpriority');
   image.removeAttribute('data-store-gallery-src');image.removeAttribute('data-store-media-wait');image.removeAttribute('data-store-media-ready');
   image.loading='eager';image.decoding='async';image.src=source;
   if(!existing)slide.append(image);
   slide.removeAttribute('data-store-gallery-src');
  }
  const current=()=>Math.min(dots.length-1,Math.round(Math.abs(track.scrollLeft)/(track.clientWidth||1)));
  const warmAdjacent=(index=current())=>{showImage(index-1);showImage(index+1);};
  let frame,pointer,dragged=false;
  slider.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')warmAdjacent();},{passive:true});
  slider.addEventListener('pointerdown',event=>{
   if(event.isPrimary){pointer={id:event.pointerId,x:event.clientX};dragged=false;}
   else if(event.pointerType==='touch'&&pointer){pointer=undefined;dragged=true;}
  });
  slider.addEventListener('pointermove',event=>{if(pointer&&pointer.id===event.pointerId&&Math.abs(event.clientX-pointer.x)>8)dragged=true;});
  slider.addEventListener('pointerup',event=>{if(pointer?.id===event.pointerId)pointer=undefined;});
  slider.addEventListener('pointercancel',event=>{if(pointer?.id===event.pointerId){pointer=undefined;dragged=true;}});
  slider.addEventListener('click',event=>{if(!dragged||event.detail===0)return;event.preventDefault();event.stopPropagation();dragged=false;},true);
  track.addEventListener('scroll',()=>{
   if(frame||document.hidden)return;
   frame=requestAnimationFrame(()=>{frame=0;const index=current();showImage(index);warmAdjacent(index);dots.forEach((dot,position)=>dot.classList.toggle('active',position===index));});
  },{passive:true});
  dots.forEach((dot,index)=>dot.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();showImage(index);
   const direction=getComputedStyle(track).direction==='rtl'?-1:1;
   track.scrollTo({left:track.clientWidth*index*direction,behavior:'smooth'});
  }));
 }
 function watchGalleries(){
  for(const slider of pendingGalleries)if(!slider.isConnected){galleryVisibility.unobserve(slider);pendingGalleries.delete(slider);observedGalleries.delete(slider);}
  document.querySelectorAll('.pc-image-slider').forEach(slider=>{
   if(observedGalleries.has(slider)||boundGalleries.has(slider))return;
   observedGalleries.add(slider);
   if(galleryVisibility){pendingGalleries.add(slider);galleryVisibility.observe(slider);}else bindGallery(slider);
  });
 }
 scope.cleanup(()=>pendingGalleries.clear());
 for(const event of ['pointerdown','focusin'])scope.listenDocument(event,event=>{
  const slider=event.target.closest?.('.pc-image-slider');
  if(slider)bindGallery(slider);
 },true);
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
  watchCardSpacing();
  watchGalleries();
  paintDeliveryBadges();
  paintCart();
  document.querySelectorAll('.store-product-card .product-wishlist').forEach(button=>window.paintWishlistButton?.(button));
 }
 const observer=new MutationObserver(records=>{
  for(const {attributeName,target} of records){
   if(attributeName==='data-cl-view')scheduleCardSpacing();
   if(attributeName==='hidden'&&target.matches(spacingSelector))scheduleCardSpacing(target);
  }
  if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&(node.matches(spacingSelector)||node.querySelector(spacingSelector)))))paint();
 });
 scope.listenDocument('DOMContentLoaded',()=>{
  paint();
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-cl-view','hidden']});
 });
 scope.listenDocument('load',event=>{
  const image=event.target;
  const media=image.matches?.('.product-image img,.fav-image img')&&image.closest('.product-image,.fav-image');
  if(!media||image!==media.querySelector('img'))return;
  const card=media.closest(spacingSelector);
  const entry=balancedCards.get(card);
  if(entry&&spacedCards.has(card)&&card.offsetWidth)scheduleCardBalance(card);
  else if(card?.classList.contains('fav-card')&&spacedCards.has(card))scheduleCardSpacing(card);
 },true);
 document.fonts.ready.then(()=>{
  if(!scope.active)return;
  activeTitles.forEach(fitTitle);
  scheduleCardSpacing();
 });
 scope.listenWindow('store:cart-change',paintCart);
 scope.listenWindow('store:delivery-location-change',paintDeliveryBadges);
 scope.listenWindow('store:delivery-badges-change',paintDeliveryBadges);
 scope.listenWindow('pageshow',paintDeliveryBadges);
 scope.listenDocument('visibilitychange',()=>{
  if(document.hidden){clearTimeout(deliveryTimer);return;}
  paintDeliveryBadges();
  if(dirtyCards.size&&!spacingFrame)spacingFrame=requestAnimationFrame(measureCardSpacing);
 });
 scope.onSuspend(()=>clearTimeout(deliveryTimer));
 scope.listenWindow('store:language-change',()=>{activeTitles.forEach(fitTitle);paintCart();scheduleCardSpacing();});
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
