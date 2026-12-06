import navigationStyle from './bottom-navigation-style.mjs';

const glyphs={
 home:'<path d="M11.2 2.4a3.1 3.1 0 0 1 3.6 0l7.5 5.2a4.5 4.5 0 0 1 1.95 3.7v9.15a4.4 4.4 0 0 1-4.4 4.4H6.15a4.4 4.4 0 0 1-4.4-4.4V11.3a4.5 4.5 0 0 1 1.95-3.7Z"/><rect x="9.5" y="11.55" width="7" height="7" rx="1.05"/>',
 categories:'<rect x="2.6" y="3.3" width="8.35" height="8.35" rx="1.2" fill="currentColor"/><rect x="15.05" y="3.3" width="8.35" height="8.35" rx="1.2"/><rect x="2.6" y="15.75" width="8.35" height="8.35" rx="1.2"/><rect x="15.05" y="15.75" width="8.35" height="8.35" rx="1.2"/>',
 favorites:'<path d="M13 24.1C10 22.4 2.75 17.1 2.75 10.95a5.7 5.7 0 0 1 10.25-3.4 5.7 5.7 0 0 1 10.25 3.4C23.25 17.1 16 22.4 13 24.1Z"/>',
 cart:'<path d="M2.3 3.35h2.9l2.15 12.4a3.15 3.15 0 0 0 3.1 2.6h8.9a3.1 3.1 0 0 0 3.05-2.55l.8-3.9M11.6 6.85h7.05"/><circle cx="9.9" cy="23.65" r="1.25" fill="currentColor" stroke="none"/><circle cx="18.6" cy="23.65" r="1.25" fill="currentColor" stroke="none"/>',
 account:'<path d="M3.6 18.25a10.35 10.35 0 1 1 18.8 0M6.3 24.15a8.9 8.9 0 0 1 13.4 0"/><circle cx="13" cy="13.7" r="4.05"/>'
};

const navigationIcon=name=>`<svg class="store-nav-glyph" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;

export function renderBottomNavigation($, path, counts = {}, drawIcon = navigationIcon) {
 // The favorites snapshot has its own legacy bar. Normalize it before the
 // shared renderer replaces links, icons and badges; otherwise it is skipped.
 $('.favorites-bottom-nav').each((_,node)=>{
  const nav=$(node);
  nav.find('[class]').addBack().each((_,element)=>{
   const item=$(element);
   item.attr('class',item.attr('class').split(/\s+/).map(name=>name.replace(/^favorites-bottom-nav(?=__|$)/,'home-bottom-nav')).join(' '));
  });
 });
 const names=['home','categories','favorites','cart','account'];
 const active={ 'index.php':0,'categories.php':1,'category.php':1,'favorites.php':2,'cart.php':3,'account.php':4,'orders.php':4,'order.php':4 }[path];
 $('.home-bottom-nav').each((_,node)=>{
  const nav=$(node);
  // A viewport-fixed control must never inherit a transformed/clipped wrapper.
  $('body').append(nav);
  nav.find('.home-bottom-nav__item').each((index,element)=>{
   const item=$(element),name=names[index];
   if(!name)return;
   if(name==='categories'){
    item.replaceWith($('<a class="home-bottom-nav__item" href="/categories.php">').html(item.html()));
   }else if(name==='favorites'){
    item.replaceWith('<a href="/favorites.php" class="home-bottom-nav__item"><span class="home-bottom-nav__icon" aria-hidden="true"></span><span data-copy-ar="المفضلة" data-copy-en="Favorites">المفضلة</span></a>');
   }
  });
  nav.find('.home-bottom-nav__item').each((index,element)=>{
   const item=$(element),name=names[index];
   if(!name)return;
   item.toggleClass('is-active',index===active).removeAttr('aria-current');
   if(index===active)item.attr('aria-current','page');
   const icon=item.find('.home-bottom-nav__icon');
   icon.children('svg,i,img,.store-bottom-cart-icon').remove();
   icon.prepend(drawIcon(name));
   if(name==='favorites'||name==='cart'){
    const count=Math.max(0,Number(counts[name])||0);
    icon.find('.home-bottom-nav__badge').remove();
    icon.append(`<span class="home-bottom-nav__badge" style="display:${count?'flex':'none'}">${count>99?'99+':count}</span>`);
   }
  });
 });
 if($('.home-bottom-nav').length){
  const viewport=$('meta[name="viewport"]');
  const content=viewport.attr('content')||'width=device-width, initial-scale=1';
  viewport.attr('content',content.replace(/,?\s*viewport-fit\s*=\s*[^,]+/gi,'')+', viewport-fit=cover');
  if(path==='product.php')$('.home-bottom-nav').remove();
  else $('head').append(`<style data-store-bottom-navigation>${navigationStyle}</style>`);
 }
}
