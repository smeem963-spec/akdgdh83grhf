window.storePage.register(scope => {
 const copy={
  ar:{success:'تم الإضافة إلى السلة بنجاح!',close:'إغلاق',price:'السعر',quantity:'الكمية:',delivery:'التوصيل',tomorrow:'غداً',currency:'ريال سعودي',continue:'استمر بالتسوق',cart:'الذهاب إلى السلة'},
  en:{success:'Added to your cart!',close:'Close',price:'Price',quantity:'Quantity:',delivery:'Delivery',tomorrow:'Tomorrow',currency:'Saudi riyal',continue:'Continue shopping',cart:'View cart'}
 };
 const language=()=>document.documentElement.lang==='en'?'en':'ar';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const productPage=Boolean(document.querySelector('.product-page #pdpAddBtn'));
 const deliveryTimers=[];
 let dialog, pending=false, generation=0, returnFocus, cancelConfirmation, cancelFlight, releaseBadges, finishAdd;

 function visibleRect(element){
  if(!element?.isConnected||element.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})===false)return;
  const rect=element.getBoundingClientRect();
  const viewport=window.visualViewport;
  const left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0;
  const right=left+(viewport?.width||innerWidth),bottom=top+(viewport?.height||innerHeight);
  if(rect.width&&rect.height&&rect.right>left&&rect.left<right&&rect.bottom>top&&rect.top<bottom)return rect;
 }
 function cartTarget(requireUncovered=false){
  if(motion.matches||document.hidden||!Element.prototype.animate)return;
  for(const link of document.querySelectorAll('.home-bottom-nav .home-bottom-nav__item[href]')){
   if(new URL(link.href).pathname!=='/cart.php')continue;
   const icon=link.querySelector('.store-nav-glyph')||link.querySelector('.home-bottom-nav__icon');
   const rect=visibleRect(icon);
   if(!rect)continue;
   if(!requireUncovered||link.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)))return rect;
  }
 }
 function productImage(button){
  const card=button.closest('.product-card,.fav-entry');
  return card?.querySelector('.product-image,.fav-image')||
   (button.closest('.product-page')?document.getElementById('heroTrack'):null)||
   (button.dataset.cmpCart?document.querySelector(`[data-cmp-product="${CSS.escape(button.dataset.cmpCart)}"] .cmp-product-image`):null);
 }
 function sourceImage(container){
  if(!container)return;
  const frame=container.getBoundingClientRect();
  const images=container.matches('img')?[container]:container.querySelectorAll('img');
  let source,largest=0;
  for(const image of images){
   if(!image.complete||!image.naturalWidth)continue;
   const rect=visibleRect(image);
   if(!rect)continue;
   const overlap=Math.min(rect.right,frame.right)-Math.max(rect.left,frame.left);
   if(overlap>largest){largest=overlap;source={image,rect};}
  }
  if(source){
   const {objectFit,objectPosition}=getComputedStyle(source.image);
   return {src:source.image.currentSrc||source.image.src,rect:source.rect,objectFit,objectPosition};
  }
 }
 function fly(source,target){
  const {src,rect,objectFit,objectPosition}=source;
  const image=document.createElement('img');
  image.className='cart-flight-image';
  image.alt='';
  image.setAttribute('aria-hidden','true');
  image.src=src;
  Object.assign(image.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`,objectFit,objectPosition});
  const originX=rect.left+rect.width/2;
  const dx=target.left+target.width/2-originX,dy=target.top+(target.height-rect.height)/2-rect.top;
  const bend=Math.min(70,Math.hypot(dx,dy)*.2);
  const controlX=dx*.5;
  const controlY=Math.max(12-(rect.top+rect.height/2),dy*.5-bend);
  const endScale=Math.min(.16,target.width/rect.width*.45,target.height/rect.height*.45);
  const frames=Array.from({length:25},(_,index)=>{
   const progress=index/24,remaining=1-progress;
   const x=2*remaining*progress*controlX+progress**2*dx;
   const y=2*remaining*progress*controlY+progress**2*dy;
   return {transform:`translate3d(${x}px,${y}px,0) scale(${1+(endScale-1)*progress})`,opacity:Math.min(1,remaining/.25)};
  });
  document.body.append(image);
  try{
   const animation=image.animate(frames,{duration:500,easing:'cubic-bezier(.32,.08,.25,1)',fill:'both'});
   cancelFlight=()=>animation.cancel();
   return animation.finished.then(()=>true,()=>false).finally(()=>{cancelFlight=undefined;image.remove();});
  }catch{image.remove();}
 }
 function flushBadges(){releaseBadges?.();releaseBadges=undefined;}

 function finish(restoreFocus=false){
  for(const timer of deliveryTimers.splice(0))scope.clearTimeout(timer);
  if(dialog){dialog.close();dialog.remove();dialog=undefined;}
  document.documentElement.removeAttribute('data-cart-success-open');
  if(restoreFocus){
   const target=returnFocus?.();
   if(target?.isConnected)target.focus({preventScroll:true});
  }
  returnFocus=undefined;
 }
 function dismiss(viewCart=false){
  if(!dialog?.open)return;
  finish(!viewCart);
  if(viewCart)scope.navigate('/cart.php');
 }

 function show(items,opener,afterContinue){
  const lang=language(),labels=copy[lang];
  dialog=document.createElement('dialog');
  dialog.className='cart-success';
  dialog.setAttribute('data-no-translate','');
  dialog.setAttribute('aria-labelledby','cartSuccessTitle');
  dialog.innerHTML=`
   <header class="cart-success__top">
    <div class="cart-success__grip" aria-hidden="true"></div>
    <button type="button" class="cart-success__close" autofocus>
     <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m1.33 1.33 13.34 13.34m0-13.34L1.33 14.67"/></svg>
    </button>
   </header>
   <div class="cart-success__content">
    <h2 class="cart-success__status" id="cartSuccessTitle">
     <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>
     <span></span>
    </h2>
    <article class="cart-success__product">
     <img class="cart-success__image" alt="" decoding="async">
     <div class="cart-success__info">
      <h3 class="cart-success__model" id="cartSuccessModel"></h3>
      <p class="cart-success__details"></p>
      <div class="cart-success__price">
       <span class="cart-success__price-label"></span>
       <div class="cart-success__price-row">
        <span class="cart-success__money"><bdi></bdi><img src="/images/saudi-riyal-black.svg" width="13" height="15"></span>
        <span class="cart-success__quantity" dir="${lang==='ar'?'rtl':'ltr'}">${labels.quantity} <bdi dir="ltr"></bdi></span>
       </div>
      </div>
      <div class="cart-success__delivery store-card-delivery" hidden><span></span><strong></strong></div>
     </div>
    </article>
   </div>
   <footer class="cart-success__actions">
    <button type="button" class="cart-success__continue"></button>
    <button type="button" class="cart-success__view"></button>
   </footer>`;
  const find=selector=>dialog.querySelector(selector);
  const close=find('.cart-success__close'),continueShopping=find('.cart-success__continue'),viewCart=find('.cart-success__view');
  close.setAttribute('aria-label',labels.close);
  find('#cartSuccessTitle span').textContent=labels.success;
  const root=document.documentElement;
  const badgeState=JSON.parse(root.getAttribute('data-delivery-badges')||'null');
  const firstProduct=find('.cart-success__product');
  const template=firstProduct.cloneNode(true);
  const modelIds=items.map((item,index)=>{
   const product=index?template.cloneNode(true):firstProduct;
   const field=selector=>product.querySelector(selector);
   const model=field('.cart-success__model'),details=field('.cart-success__details');
   if(index)model.id=`cartSuccessModel-${index}`;
   model.textContent=item.model[lang];
   details.textContent=item.details[lang];details.hidden=!details.textContent;
   field('.cart-success__image').src=item.image;
   field('.cart-success__price-label').textContent=labels.price;
   field('.cart-success__money bdi').textContent=Number(item.price).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:2});
   field('.cart-success__money img').alt=labels.currency;
   field('.cart-success__quantity bdi').textContent=item.quantity;
   const remaining=Math.min(item.delivery?.expiresAt,badgeState?.expiresAt)-Date.now();
   if(remaining>0&&badgeState.ids.includes(item.delivery.productId)&&String(item.delivery.cityId)===root.getAttribute('data-delivery-selected')){
    const delivery=field('.cart-success__delivery');
    delivery.querySelector('span').textContent=labels.delivery;
    delivery.querySelector('strong').textContent=labels.tomorrow;
    delivery.hidden=false;
    deliveryTimers.push(scope.setTimeout(()=>{delivery.hidden=true;},remaining));
   }
   if(index)firstProduct.parentElement.append(product);
   return model.id;
  });
  dialog.setAttribute('aria-describedby',modelIds.join(' '));
  continueShopping.textContent=labels.continue;
  viewCart.textContent=labels.cart;
  const stay=()=>{dismiss();afterContinue?.();};
  close.addEventListener('click',stay);
  continueShopping.addEventListener('click',stay);
  viewCart.addEventListener('click',()=>dismiss(true));
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  dialog.addEventListener('cancel',event=>{event.preventDefault();stay();});
  let backdropPress=false;
  dialog.addEventListener('pointerdown',event=>{backdropPress=event.target===dialog;});
  dialog.addEventListener('click',event=>{if(event.target===dialog&&backdropPress)stay();});
  const grip=find('.cart-success__grip');
  let drag;
  grip.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0)return;
   drag={id:event.pointerId,y:event.clientY};grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointerup',event=>{
   if(drag?.id===event.pointerId&&event.clientY-drag.y>=40)stay();
   drag=undefined;
  });
  grip.addEventListener('lostpointercapture',()=>{drag=undefined;});
  returnFocus=opener;
  document.body.append(dialog);
  dialog.showModal();
  document.documentElement.setAttribute('data-cart-success-open','');
 }

 async function run(work,opener,{button,image=()=>button&&productImage(button),cardButton=false,afterContinue}={}){
  if(!scope.active||pending||dialog)return;
  pending=true;
  const started=generation;
  let source,sourceContainer;
  try{
   const result=await work(productPage?undefined:()=>{
    if(!scope.active||started!==generation||!cartTarget())return;
    sourceContainer=image();
    source=sourceImage(sourceContainer);
    if(source)releaseBadges=window.storeCart?.holdBadges?.();
   });
   if(!scope.active||started!==generation)return;
   if(!result?.success||!result.added_item)throw Error('add-to-cart');
   if(productPage){window.storeNotice.show('cartAdded');return;}
   if(cardButton)button.classList.add('store-card-cart-confirmed');
   if(source&&sourceContainer.isConnected)source=sourceImage(sourceContainer);
   const target=source&&cartTarget(true);
   const flight=target&&fly(source,target);
   const completedFlight=flight&&await flight;
   flushBadges();
   if(!scope.active||started!==generation)return;
   const confirmationDelay=completedFlight?100:(!flight&&cardButton?500:0);
   if(confirmationDelay){
    await new Promise(resolve=>{
     const timer=scope.setTimeout(resolve,confirmationDelay);
     cancelConfirmation=()=>{scope.clearTimeout(timer);resolve();};
    });
    cancelConfirmation=undefined;
   }
   if(!scope.active||started!==generation)return;
   window.storeNotice.clear();
   show(result.added_items??[result.added_item],opener,afterContinue);
  }finally{
   flushBadges();
   if(cardButton)button.classList.remove('store-card-cart-confirmed');
   pending=false;
  }
 }
 async function add(button,productId,quantity){
  if(!scope.active||pending||dialog||!productId||button.disabled)return;
  const cardButton=button.matches('.store-product-card .cart-fab');
  const removing=cardButton&&window.storeCart.productIds.includes(String(productId));
  async function writeCart(beforeCartSync){
   const finish=cardButton?window.storeProgress.inline():window.storeProgress.begin();
   finishAdd=finish;
   button.disabled=true;
   button.setAttribute('aria-busy','true');
   if(cardButton)button.classList.add('store-card-cart-loading');
   try{
    const endpoint=`/${removing?'update_cart':'add_to_cart'}.php?lang=${language()}`;
    const send=cardButton&&!removing?window.fetch:window.storeProgress.fetch;
    const response=await send(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({id:productId,qty:removing?0:quantity}),beforeCartSync});
    const result=await response.json().catch(()=>null);
    if(!response.ok||!result?.success)throw Object.assign(Error(removing?'remove-from-cart':'add-to-cart'),{reason:result?.reason});
    return result;
   }finally{
    button.disabled=false;
    button.removeAttribute('aria-busy');
    if(cardButton)button.classList.remove('store-card-cart-loading');
    finish();
    if(finishAdd===finish)finishAdd=undefined;
   }
  }
  if(!removing)return run(writeCart,()=>button,{button,cardButton});
  pending=true;
  try{
   await writeCart();
  }catch(error){
   if(scope.active)window.storeNotice.error('productRemoval',error);
  }finally{
   pending=false;
  }
 }
 const suspend=()=>{generation++;finishAdd?.();cancelFlight?.();cancelConfirmation?.();flushBadges();finish();};
 scope.listenWindow('resize',()=>cancelFlight?.());
 scope.listenViewport('resize',()=>cancelFlight?.());
 scope.listen(motion,'change',()=>{if(motion.matches)cancelFlight?.();});
 scope.listenDocument('visibilitychange',()=>{if(document.hidden)cancelFlight?.();});
 scope.onSuspend(suspend);
 scope.cleanup(suspend);
 window.storeCartSuccess={add,run};
});
