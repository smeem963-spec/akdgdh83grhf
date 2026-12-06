(() => {
 const viewport=window.visualViewport;
 if(!viewport)return;
 const root=document.documentElement;
 const editable='input:not([type]),input:is([type="text"],[type="search"],[type="email"],[type="tel"],[type="url"],[type="password"],[type="number"]),textarea,[contenteditable="true"],[contenteditable="plaintext-only"]';
 let frame, revealTimer, keyboard=false;
 const isEditing=field=>field?.matches(editable)&&!field.matches(':disabled,[readonly],[inputmode="none"]')&&field.closest('dialog[open]');

 function reset(){
  if(!keyboard)return;
  keyboard=false;
  root.removeAttribute('data-store-keyboard');
  for(const name of ['height','bottom'])root.style.removeProperty(`--store-visual-${name}`);
 }

 function update(){
  frame=undefined;
  const field=document.activeElement;
  const editing=isEditing(field);
  const {height,offsetTop,scale}=viewport;
  const occluded=root.clientHeight-height;
  if(Math.abs(scale-1)>.01||occluded<120||!editing&&!keyboard){reset();return;}
  if(!keyboard){keyboard=true;root.setAttribute('data-store-keyboard','');}
  for(const [name,value] of [['height',height],['bottom',Math.max(0,occluded-offsetTop)]]){
   const property=`--store-visual-${name}`,pixels=`${Math.round(value)}px`;
   if(root.style.getPropertyValue(property)!==pixels)root.style.setProperty(property,pixels);
  }
 }

 function schedule(shouldReveal){
  if(Math.abs(viewport.scale-1)>.01){clearTimeout(revealTimer);reset();return;}
  const field=document.activeElement;
  if(!keyboard&&!isEditing(field))return;
  if(frame===undefined)frame=requestAnimationFrame(update);
  if(shouldReveal&&isEditing(field)){
   clearTimeout(revealTimer);
   revealTimer=setTimeout(()=>{
    if(!keyboard)return;
    const field=document.activeElement;
    const overlay=isEditing(field);
    if(!overlay||overlay.scrollHeight<=overlay.clientHeight)return;
    const bounds=field.getBoundingClientRect(),area=overlay.getBoundingClientRect();
    const top=Math.max(area.top,viewport.offsetTop)+8;
    const bottom=Math.min(area.bottom,viewport.offsetTop+viewport.height)-8;
    if(bounds.bottom>bottom)overlay.scrollTop+=bounds.bottom-bottom;
    else if(bounds.top<top)overlay.scrollTop+=bounds.top-top;
   },120);
  }
 }

 viewport.addEventListener('resize',()=>schedule(true),{passive:true});
 viewport.addEventListener('scroll',()=>{if(keyboard)schedule(false);},{passive:true});
 document.addEventListener('focusin',()=>schedule(true));
 document.addEventListener('focusout',()=>schedule(false));
 document.addEventListener('store:navigation-end',()=>{clearTimeout(revealTimer);reset();schedule(false);});
 window.addEventListener('pageshow',()=>schedule(false));
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);clearTimeout(revealTimer);frame=undefined;reset();});
 schedule(false);
})();
