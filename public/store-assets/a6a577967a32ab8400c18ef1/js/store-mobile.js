(() => {
 const viewport=window.visualViewport;
 if(!viewport)return;
 const root=document.documentElement;
 const editable='input:not([type]),input:is([type="text"],[type="search"],[type="email"],[type="tel"],[type="url"],[type="password"],[type="number"]),textarea,[contenteditable="true"],[contenteditable="plaintext-only"]';
 let frame, reveal=false, keyboard=false;

 function reset(){
  if(!keyboard)return;
  keyboard=false;
  root.removeAttribute('data-store-keyboard');
  for(const name of ['top','height','bottom'])root.style.removeProperty(`--store-visual-${name}`);
 }

 function update(){
  frame=undefined;
  const shouldReveal=reveal;reveal=false;
  const field=document.activeElement;
  const editing=field?.matches(editable)&&!field.matches(':disabled,[readonly],[inputmode="none"]');
  const {height,offsetTop,scale}=viewport;
  const occluded=root.clientHeight-height;
  if(Math.abs(scale-1)>.01||occluded<120||!editing&&!keyboard){reset();return;}
  keyboard=true;
  root.style.setProperty('--store-visual-top',`${offsetTop}px`);
  root.style.setProperty('--store-visual-height',`${height}px`);
  root.style.setProperty('--store-visual-bottom',`${occluded}px`);
  root.setAttribute('data-store-keyboard','');
  if(!editing||!shouldReveal)return;
  const bounds=field.getBoundingClientRect();
  if(bounds.bottom>offsetTop+height-8||bounds.top<offsetTop){
   field.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  }
 }

 function schedule(shouldReveal){
  reveal||=shouldReveal;
  if(frame===undefined)frame=requestAnimationFrame(update);
 }

 viewport.addEventListener('resize',()=>schedule(true),{passive:true});
 viewport.addEventListener('scroll',()=>{if(keyboard)schedule(false);},{passive:true});
 document.addEventListener('focusin',()=>schedule(true));
 document.addEventListener('focusout',()=>schedule(false));
 document.addEventListener('store:navigation-end',()=>schedule(false));
 window.addEventListener('pageshow',()=>schedule(false));
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=undefined;reveal=false;reset();});
 schedule(false);
})();
