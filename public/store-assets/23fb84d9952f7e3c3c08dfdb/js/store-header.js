window.storePage.register(scope => {
 const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;
(() => {
 const directory=document.querySelector('.category-directory-main');
 if(directory){
  scope.onSuspend(()=>history.replaceState({...history.state,storeDirectoryScroll:directory.scrollTop},''));
  scope.listenWindow('pageshow',event=>{
   if(event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
    const position=history.state?.storeDirectoryScroll;
    if(Number.isFinite(position))directory.scrollTop=position;
   }
  });
 }
 const header=document.querySelector('.store-jarir-header, .customer-checkout-header--catalog');
 if(!header)return;
 scope.cleanup(()=>document.documentElement.style.removeProperty('--sj-header-height'));
 function size(){document.documentElement.style.setProperty('--sj-header-height',header.getBoundingClientRect().height+'px')}
 size();if('ResizeObserver' in window)new ResizeObserver(size).observe(header);
 const search=header.querySelector('.sj-search');
 if(!search)return;
 const blurHomeSearch=()=>{if(header.classList.contains('sj-home')&&search.contains(document.activeElement))document.activeElement.blur();};
 scope.cleanup(blurHomeSearch);
 scope.onSuspend(blurHomeSearch);
 scope.listenWindow('pageshow',event=>{if(event.persisted)blurHomeSearch();});
 const openSearch=()=>{blurHomeSearch();const target=new URL('/search',location.origin);target.searchParams.set('return',location.pathname+location.search);if(window.openStoreSearch)window.openStoreSearch(target);else scope.navigate(target);};
 search.addEventListener('submit',event=>{event.preventDefault();openSearch();});
 search.querySelector('input').addEventListener('click',openSearch);
})();

});
