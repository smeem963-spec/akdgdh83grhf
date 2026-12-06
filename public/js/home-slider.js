window.storePage.register(scope=>{
 const slider=document.getElementById('homeSlider');
 const track=document.getElementById('hsTrack');
 const controls=document.getElementById('hsDots');
 if(!slider||!track||!controls)return;
 const slides=Array.from(track.children),dots=Array.from(controls.querySelectorAll('button'));
 const count=slides.length;
 if(count<2)return;
 const images=slides.map(slide=>slide.querySelector('img'));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const viewport=window.visualViewport;
 const isZoomed=()=>Math.abs((viewport?.scale??1)-1)>.01;
 const decoded=new Map(),decoding=new Map();
 let current=0,timer,gesture,animation,requested,blockedClick=false,visible=!scope.IntersectionObserver,suspended=false,zoomed=isZoomed();
 let hover=matchMedia('(hover: hover)').matches&&slider.matches(':hover');
 const loop=index=>(index+count)%count;
 const forwardSlot=()=>getComputedStyle(controls).direction==='rtl'?-1:1;
 const offset=distance=>`translateX(${distance*100}%)`;
 const ready=index=>{
  const image=images[index];
  return image?.complete&&image.naturalWidth>0&&decoded.get(index)===image.currentSrc;
 };
 function warm(index){
  if(ready(index))return Promise.resolve(true);
  if(decoding.has(index))return decoding.get(index);
  const image=images[index];
  if(!image)return Promise.resolve(false);
  if(image.loading==='lazy'){
   image.fetchPriority='low';
   image.loading='eager';
  }
  const pending=image.decode().then(()=>{
   decoded.set(index,image.currentSrc);
   return ready(index);
  },()=>false).finally(()=>decoding.delete(index));
  decoding.set(index,pending);
  return pending;
 }
 function warmNeighbors(){
  void warm(loop(current+1));
  void warm(loop(current-1));
 }
 function position(index,slot){
  slides[index].style.setProperty('--hs-position',`${slot*100}%`);
  slides[index].setAttribute('data-positioned','');
 }
 function stage(){
  slides.forEach((slide,index)=>{
   slide.removeAttribute('data-positioned');
   slide.inert=index!==current;
  });
  position(current,0);
 }
 function mark(index){
  dots.forEach((dot,position)=>{
   dot.classList.toggle('active',position===index);
   if(position===index)dot.setAttribute('aria-current','true');
   else dot.removeAttribute('aria-current');
  });
 }
 function canAuto(){
  return visible&&!suspended&&!zoomed&&document.readyState==='complete'&&!motion.matches&&!document.hidden&&!hover&&!slider.querySelector(':focus-visible');
 }
 function stopAuto(){scope.clearTimeout(timer);}
 function schedule(){
  stopAuto();
  if(!canAuto()||gesture||animation||requested!==undefined)return;
  timer=scope.setTimeout(()=>{
   if(!canAuto()||gesture||animation)return;
   const next=loop(current+1);
   if(ready(next))move(next,forwardSlot());
   else{void warm(next);schedule();}
  },4000);
 }
 function settle(index){
  current=index;
  stage();
  mark(current);
  track.style.removeProperty('transform');
  animation?.cancel();
  animation=undefined;
  warmNeighbors();
  if(requested!==undefined)select();
  else schedule();
 }
 function move(index,slot,from=0){
  stopAuto();
  if(index!==current)position(index,slot);
  const to=index===current?0:-slot;
  if(from===to||motion.matches||!track.animate){settle(index);return;}
  animation=track.animate([{transform:offset(from)},{transform:offset(to)}],{
   duration:Math.round(220+Math.abs(to-from)*300),easing:'cubic-bezier(.25,.1,.25,1)',fill:'forwards'
  });
  const moving=animation;
  moving.finished.then(()=>{if(scope.active&&animation===moving)settle(index);},()=>{});
 }
 async function select(){
  const index=requested;
  if(animation||gesture)return;
  if(index===current){requested=undefined;schedule();return;}
  if(!ready(index)){
   const loaded=await warm(index);
   if(!scope.active||requested!==index||animation||gesture)return;
   if(!loaded){requested=undefined;schedule();return;}
  }
  requested=undefined;
  const forward=loop(index-current);
  move(index,(forward<=count/2?1:-1)*forwardSlot());
 }

 stage();
 track.setAttribute('data-managed','');
 mark(current);
 if(scope.IntersectionObserver)new scope.IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible&&!zoomed&&document.readyState==='complete')warmNeighbors();
  schedule();
 }).observe(slider);
 if(document.readyState==='complete'){if(visible&&!zoomed)warmNeighbors();}
 else scope.listenWindow('load',()=>{if(visible&&!zoomed)warmNeighbors();schedule();},{once:true});
 dots.forEach((dot,index)=>scope.listen(dot,'click',()=>{requested=index;stopAuto();void select();}));
 scope.listen(slider,'pointerenter',event=>{if(event.pointerType==='mouse'){hover=true;stopAuto();}});
 scope.listen(slider,'pointerleave',event=>{if(event.pointerType==='mouse'){hover=false;schedule();}});
 scope.listen(slider,'focusin',stopAuto);
 scope.listen(slider,'focusout',()=>scope.setTimeout(schedule,0));
 scope.listenDocument('visibilitychange',schedule);
 scope.listen(motion,'change',schedule);
 scope.listen(slider,'dragstart',event=>event.preventDefault());
 function cancelGesture(){
  if(!gesture)return;
  const {id}=gesture;
  gesture=undefined;
  blockedClick=true;
  if(slider.hasPointerCapture(id))slider.releasePointerCapture(id);
  track.style.removeProperty('transform');
  stage();
 }
 scope.listenViewport('resize',()=>{
  const next=isZoomed();
  if(next===zoomed)return;
  zoomed=next;
  if(zoomed){
   cancelGesture();
   if(animation){animation.cancel();animation=undefined;stage();}
   requested=undefined;
  }else if(visible&&document.readyState==='complete')warmNeighbors();
  schedule();
 },{passive:true});
 scope.listenWindow('pointerdown',event=>{
  if(event.pointerType==='touch'&&!event.isPrimary&&gesture){cancelGesture();schedule();}
 },{capture:true,passive:true});
 scope.listen(slider,'pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  blockedClick=false;
  if(zoomed)return;
  if(animation||gesture){blockedClick=true;return;}
  const width=slider.clientWidth;
  if(!width)return;
  requested=undefined;
  gesture={id:event.pointerId,x:event.clientX,y:event.clientY,width,forwardSlot:forwardSlot(),axis:null,distance:0,slot:0,index:current};
  stopAuto();
 });
 scope.listenWindow('pointermove',event=>{
  if(gesture?.id!==event.pointerId||gesture.axis==='vertical')return;
  const horizontal=event.clientX-gesture.x,vertical=event.clientY-gesture.y;
  if(!gesture.axis){
   if(Math.max(Math.abs(horizontal),Math.abs(vertical))<8)return;
   gesture.axis=Math.abs(horizontal)>Math.abs(vertical)?'horizontal':'vertical';
   if(gesture.axis==='vertical')return;
   blockedClick=true;
   if(event.buttons)slider.setPointerCapture(event.pointerId);
  }
  const slot=horizontal<0?1:-1,index=loop(current+slot*gesture.forwardSlot);
  if(gesture.index!==index&&!ready(index))void warm(index);
  gesture.slot=slot;
  gesture.index=index;
  gesture.distance=ready(index)&&!motion.matches?Math.max(-1,Math.min(1,horizontal/gesture.width)):0;
  if(gesture.distance){position(index,slot);track.style.transform=offset(gesture.distance);}
  else track.style.removeProperty('transform');
 });
 function endGesture(event,cancelled=false){
  if(!gesture||(!cancelled&&event.pointerId!==gesture.id))return;
  const {axis,distance,index,slot,x,width}=gesture;
  gesture=undefined;
  const commit=!cancelled&&axis==='horizontal'&&-(event.clientX-x)*slot>Math.max(28,width*.12)&&ready(index);
  if(commit)move(index,slot,distance);
  else if(distance)move(current,0,distance);
  else if(requested!==undefined)void select();
  else schedule();
 }
 scope.listenWindow('pointerup',endGesture);
 scope.listenWindow('pointercancel',event=>{if(gesture?.id===event.pointerId)endGesture(event,true);});
 scope.listen(slider,'lostpointercapture',event=>{if(event.target===slider&&gesture?.id===event.pointerId)endGesture(event,true);});
 scope.listenWindow('blur',event=>endGesture(event,true));
 scope.listen(slider,'click',event=>{
  if(event.detail>0&&(blockedClick||animation)){event.preventDefault();event.stopPropagation();}
 },true);
 scope.onSuspend(()=>{
  suspended=true;
  stopAuto();
  gesture=requested=undefined;
  animation?.cancel();animation=undefined;
  track.style.removeProperty('transform');stage();
 });
 scope.listenWindow('pageshow',()=>{suspended=false;zoomed=isZoomed();schedule();});
 scope.cleanup(()=>animation?.cancel());
 schedule();
});
