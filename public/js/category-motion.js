// One measured, page-scoped animation owns the existing category strip.
window.storePage.register(scope=>{
 const grid=document.querySelector('.categories-grid');
 if(!grid||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const {ResizeObserver,IntersectionObserver}=scope;
 const viewport=window.visualViewport;
 const isZoomed=()=>Math.abs((viewport?.scale??1)-1)>.01;
 let maximum=0,rtlNegative=false,last=0,frame=0,visible=false,paused=false,resumeTimer,zoomed=isZoomed();
 grid.style.scrollSnapType='none';grid.style.scrollBehavior='auto';
 const rtl=getComputedStyle(grid).direction==='rtl';
 if(rtl){const position=grid.scrollLeft;grid.scrollLeft=-1;rtlNegative=grid.scrollLeft<0;grid.scrollLeft=position;}
 function measure(){maximum=Math.max(0,grid.scrollWidth-grid.clientWidth);}
 function stop(){scope.cancelAnimationFrame(frame);frame=0;last=0;}
 function start(){if(!frame&&visible&&!paused&&!zoomed&&!document.hidden&&maximum>0)frame=scope.requestAnimationFrame(tick);}
 function tick(now){
  frame=0;
  if(!visible||paused||zoomed||document.hidden||maximum<=0){last=0;return;}
  const elapsed=last?Math.min((now-last)/1000,.05):0;last=now;
  const position=rtlNegative?-grid.scrollLeft:grid.scrollLeft;
  const next=position+26*elapsed;
  grid.scrollLeft=(rtlNegative?-1:1)*(next>=maximum-1?0:next);
  frame=scope.requestAnimationFrame(tick);
 }
 function pause(){paused=true;scope.clearTimeout(resumeTimer);stop();}
 function resume(){if(!paused)return;scope.clearTimeout(resumeTimer);resumeTimer=scope.setTimeout(()=>{paused=false;start();},700);}
 const observer=new ResizeObserver(()=>{measure();start();});observer.observe(grid);
 // Images may settle without changing the outer strip's border box.
 scope.listen(grid,'load',()=>{measure();start();},true);
 if(IntersectionObserver){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();}).observe(grid);}
 else visible=true;
 scope.listen(grid,'mouseenter',pause);scope.listen(grid,'mouseleave',resume);
 scope.listen(grid,'touchstart',pause,{passive:true});scope.listen(grid,'touchend',resume,{passive:true});scope.listen(grid,'touchcancel',resume,{passive:true});
 scope.listen(grid,'pointerdown',pause);scope.listenWindow('pointerup',resume);
 scope.listen(grid,'wheel',()=>{pause();resume();},{passive:true});
 scope.listenViewport('resize',()=>{
  const next=isZoomed();if(next===zoomed)return;
  zoomed=next;if(zoomed)stop();else start();
 },{passive:true});
 scope.listenDocument('visibilitychange',()=>{if(document.hidden)stop();else start();});
 scope.onSuspend(pause);
 scope.listenWindow('pageshow',event=>{if(event.persisted){paused=false;zoomed=isZoomed();measure();start();}});
 scope.cleanup(stop);measure();start();
});
