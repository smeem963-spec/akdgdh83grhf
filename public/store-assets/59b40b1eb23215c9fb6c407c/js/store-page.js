// Explicit lifecycle for the existing presentation controllers. No native browser
// prototypes are patched; each controller owns its listeners, timers and observers.
(() => {
 if(window.storePage)return;
 const factories=[];
 function createScope(initial=false){
  let active=true,ready=false;
  const suspends=[],cleanups=[],callbacks=[],timeouts=new Set(),intervals=new Set(),frames=new Set();
  const scope={
   get active(){return active;},
   cleanup(fn){cleanups.push(fn);},
   onSuspend(fn){suspends.push(fn);},
   suspend(){for(const fn of suspends)fn();},
   listen(target,type,callback,options){
    if(!target||!active)return;
    const handler=callback;
    callback=function(event){if(active)return typeof handler==='function'?handler.call(this,event):handler.handleEvent(event);};
    if(target===document&&type==='DOMContentLoaded'){
     if(ready)callback(new Event(type));
     else if(initial){target.addEventListener(type,callback,options);cleanups.push(()=>target.removeEventListener(type,callback,options));}
     else callbacks.push(callback);
     return;
    }
    target.addEventListener(type,callback,options);
    cleanups.push(()=>target.removeEventListener(type,callback,options));
   },
   listenDocument(...args){scope.listen(document,...args);},
   listenWindow(...args){scope.listen(window,...args);},
   listenViewport(...args){scope.listen(window.visualViewport,...args);},
   setTimeout(fn,delay,...args){if(!active)return;const id=window.setTimeout(()=>{timeouts.delete(id);if(active)fn(...args);},delay);timeouts.add(id);return id;},
   clearTimeout(id){timeouts.delete(id);window.clearTimeout(id);},
   setInterval(fn,delay,...args){if(!active)return;const id=window.setInterval(()=>{if(active)fn(...args);},delay);intervals.add(id);return id;},
   clearInterval(id){intervals.delete(id);window.clearInterval(id);},
   requestAnimationFrame(fn){if(!active)return;const id=window.requestAnimationFrame(time=>{frames.delete(id);if(active)fn(time);});frames.add(id);return id;},
   cancelAnimationFrame(id){frames.delete(id);window.cancelAnimationFrame(id);},
   navigate(target){if(active)window.storeNavigation?window.storeNavigation.visit(target):location.assign(target);},
   ready(){ready=true;for(const callback of callbacks.splice(0))if(active)callback(new Event('DOMContentLoaded'));},
   dispose(){active=false;for(const fn of cleanups.splice(0))fn();for(const id of timeouts)window.clearTimeout(id);for(const id of intervals)window.clearInterval(id);for(const id of frames)window.cancelAnimationFrame(id);callbacks.length=0;}
  };
  for(const name of ['MutationObserver','ResizeObserver','IntersectionObserver'])if(window[name])scope[name]=class extends window[name]{constructor(callback,...args){super((...entries)=>{if(active)callback(...entries);},...args);cleanups.push(()=>this.disconnect());}};
  return scope;
 }
 let scope=createScope(true);
 window.storePage={
  get scope(){return scope;},
  register(factory){factories.push(factory);if(!document.currentScript?.hasAttribute('data-store-route-controller'))factory(scope);},
  dispose(){scope.dispose();},
  suspend(){scope.suspend();},
  prepare(){scope=createScope();},
  mount(){for(const factory of factories)factory(scope);},
  ready(){scope.ready();}
 };
 document.addEventListener('DOMContentLoaded',()=>window.storePage.ready(),{once:true});
 window.addEventListener('pagehide',()=>window.storePage.suspend());
})();
