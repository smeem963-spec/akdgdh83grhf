(() => {
 'use strict';
 const tasks=new Map(),inline=new Set();
 let layer,timer,nativeFinish;
 const blocking=()=>[...tasks.values()].some(Boolean);
 const viewport=window.visualViewport;
 function center(){
  if(!viewport||!layer||layer.hidden)return;
  layer.style.setProperty('--store-progress-x',`${viewport.offsetLeft+viewport.width/2}px`);
  layer.style.setProperty('--store-progress-y',`${viewport.offsetTop+viewport.height/2}px`);
 }
 function hide(){
  clearTimeout(timer);timer=undefined;
  if(!layer)return;
  if(layer.hidePopover&&layer.matches(':popover-open'))layer.hidePopover();
  layer.hidden=true;
 }
 function show(){
  timer=undefined;
  if(!tasks.size||inline.size)return;
  if(!layer){
   layer=document.createElement('div');
   layer.id='store-progress';
   layer.setAttribute('role','progressbar');
   layer.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M 39 9 A 21.2 21.2 0 1 0 39 39"/></svg>';
  }
  if(!layer.isConnected)document.documentElement.append(layer);
  layer.setAttribute('aria-label',document.documentElement.lang==='en'?'Loading':'جارٍ التحميل');
  layer.toggleAttribute('data-blocking',blocking());
  layer.hidden=false;
  center();
  if(layer.showPopover&&!layer.matches(':popover-open')){
   layer.setAttribute('popover','manual');
   layer.showPopover();
  }
 }
 function update(){
  if(!tasks.size||inline.size){hide();return;}
  if(layer&&!layer.hidden){layer.toggleAttribute('data-blocking',blocking());return;}
  if(timer===undefined)timer=setTimeout(show,120);
 }
 function begin({block=true}={}){
  const token=Symbol();tasks.set(token,block);update();
  return ()=>{if(tasks.delete(token))update();};
 }
 function reserveInline(){
  const token=Symbol();inline.add(token);update();
  return ()=>{if(inline.delete(token))update();};
 }
 async function run(operation,options){
  const finish=begin(options);
  try{return await operation();}finally{finish();}
 }
 function requestSignal(input,init){
  const deadline=AbortSignal.timeout(20000);
  const caller=init.signal??(input instanceof Request?input.signal:null);
  return caller?AbortSignal.any([caller,deadline]):deadline;
 }
 function withSignal(operation,signal){
  let abort;
  const cancelled=new Promise((_,reject)=>{
   abort=()=>reject(signal.reason);
   if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true});
  });
  return Promise.race([cancelled,operation]).finally(()=>signal.removeEventListener('abort',abort));
 }
 function timedFetch(input,init={}){
  const signal=requestSignal(input,init);
  return withSignal(window.fetch(input,{...init,signal}),signal);
 }
 function request(input,init={},read,options){
  return run(async()=>{
   const signal=requestSignal(input,init);
   try{return await read(await withSignal(window.fetch(input,{...init,signal}),signal));}
   catch(error){if(signal.aborted)throw signal.reason;throw error;}
  },options);
 }
 async function wait(operation,timeout=20000){
  let deadline;
  try{return await Promise.race([operation,new Promise((_,reject)=>{
   deadline=setTimeout(()=>reject(new DOMException('Request timed out','TimeoutError')),timeout);
  })]);}finally{clearTimeout(deadline);}
 }
 function position(options,found,failed){
  const finish=begin();
  const result=new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,options));
  void wait(result,30000).then(value=>{found(value);finish();},error=>{finish();failed(error.name==='TimeoutError'?{code:3}:error);}).finally(finish);
 }
 function reset(){nativeFinish?.();tasks.clear();inline.clear();hide();}
 const profilePath=/^\/(?:profile|edit-profile|change-password|account-balance|reviews)\.php$/;
 window.navigation?.addEventListener('navigate',event=>{
  const target=new URL(event.destination.url);
  if(location.pathname==='/checkout.php'&&target.origin===location.origin&&target.pathname==='/payment/')return;
  if(!event.formData&&window.storeLoading?.handles(target))return;
  const profileNavigation=profilePath.test(target.pathname)||profilePath.test(location.pathname)&&/^\/(?:account\.php|compare|favorites\.php)$/.test(target.pathname);
  if(event.destination.sameDocument||event.downloadRequest!=null||!['push','replace'].includes(event.navigationType)||target.origin!==location.origin||(!profileNavigation&&!/^\/(?:checkout\.php|orders?\.php|payment\/)$/i.test(target.pathname)))return;
  nativeFinish?.();
  const finish=begin();
  const stop=()=>{
   clearTimeout(deadline);
   event.signal.removeEventListener('abort',stop);
   nativeFinish=undefined;
   finish();
  };
  const deadline=setTimeout(()=>{stop();window.storeNotice?.error('network');},20000);
  nativeFinish=stop;
  event.signal.addEventListener('abort',stop,{once:true});
  if(event.signal.aborted)stop();
 });
 window.navigation?.addEventListener('navigatesuccess',()=>nativeFinish?.());
 window.navigation?.addEventListener('navigateerror',()=>nativeFinish?.());
 window.addEventListener('offline',()=>{if(nativeFinish){nativeFinish();window.storeNotice?.error('network');}});
 for(const type of ['click','submit','keydown','pointerdown','pointerup'])window.addEventListener(type,event=>{
  if(!blocking()||type==='keydown'&&!['Enter',' ','Escape'].includes(event.key))return;
  event.preventDefault();event.stopImmediatePropagation();
 },true);
 window.addEventListener('pagehide',reset);
 window.addEventListener('pageshow',event=>{if(event.persisted)reset();});
 viewport?.addEventListener('resize',center);
 viewport?.addEventListener('scroll',center);
 window.storeProgress={begin,run,request,fetch:timedFetch,wait,withSignal,position,inline:reserveInline};
})();
