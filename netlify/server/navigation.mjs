// Keep the existing server-rendered documents and opt in only the audited shop
// pages. Account, map and checkout lifecycles retain ordinary document navigation.
export function prepareNavigation($,path){
 // Closed presentation overlays must stay hidden even before external styles
 // arrive or while the active language stylesheet is being replaced.
 $('head').prepend(`<style data-store-overlay-critical>
 #reviewModal:not(.show),#pdpLightbox:not(.show),#searchOverlay:not(.show),
 #toast,dialog:not([open]),html body [hidden]{display:none!important}
 #catDrawer:not(.open){visibility:hidden!important}
 img[data-store-gallery-src]:not([src]){visibility:hidden}
 </style>`);
 // Snapshots provide presentation only, never a previously opened UI state.
 $('#toast,.site-toast').remove();
 $('#reviewModal,#pdpLightbox,#searchOverlay').removeClass('show');
 $('#catDrawer').removeClass('open').attr('aria-hidden','true');
 $('#reviewModal,#pdpLightbox,#searchOverlay').attr('aria-hidden','true');
 $('#reviewModal,#pdpLightbox').attr('hidden','');
 $('dialog').removeAttr('open');
 // Hidden menus and offscreen galleries must not compete with the visible product.
 $('#catDrawer img,.product-card img:not(.currency-icon),#heroTrack img,#hsTrack img').attr({decoding:'async',loading:'lazy'});
 $('.product-card .product-image img[src]').slice(0,2).attr('loading','eager');
 $('.product-card .currency-icon').removeAttr('loading');
 $('#hsTrack img').each((_,node)=>{
  const image=$(node),source=image.attr('src');
  if(!/^(?:\/)?images\/sliders\/\d+_\d+(?:-en)?\.png$/.test(source))return;
  const base='/'+source.replace(/^\//,'').slice(0,-4);
  image.attr({src:`${base}.webp`,srcset:`${base}-w1280.webp 1280w, ${base}-w2560.webp 2560w, ${base}.webp 4063w`,sizes:'(max-width: 1280px) 100vw, 1280px',width:4063,height:1250});
 });
 const hero=$('#hsTrack .hs-slide img,#heroTrack .hero-slide-item img').first();
 if(/^images\//.test(hero.attr('src')))hero.attr('src','/'+hero.attr('src'));
 hero.attr({loading:'eager',fetchpriority:'high'}).removeAttr('decoding');
 if(hero.attr('src')){
  const preload=$('<link rel="preload" as="image" fetchpriority="high">').attr('href',hero.attr('src'));
  if(hero.attr('srcset'))preload.attr({imagesrcset:hero.attr('srcset'),imagesizes:hero.attr('sizes')});
  $('head').prepend(preload);
 }
 // Product-only markup was imported into unrelated presentation snapshots too.
 if(!$('.product-page').length)$('#pdpLightbox,#reviewModal').remove();

 const mainScripts=$('script[src]').filter((_,node)=>/(?:^|\/)js\/main\.js(?:\?|$)/.test($(node).attr('src')));
 if(mainScripts.length)mainScripts.attr('src','/js/main.js?v=20261126-cart-success');
 if(mainScripts.length||$('[data-orders-reorder]').length){
  $('head').append('<link rel="stylesheet" href="/cart-success.css?v=4">');
  const script='<script src="/js/cart-success.js?v=6" defer></script>';
  if(mainScripts.length)mainScripts.first().before(script);
  else $('head').append(script);
 }
 const eligible=/^\/(?:index\.php|product\.php|category\.php|special\.php|favorites\.php|cart\.php|search\.php|search)?$/.test(path)&&mainScripts.length>0;
 if(eligible){
  $('html').attr('data-store-navigation','1');
  const controllers=['store-search','main','store','delivery-location','store-header','store-drawer','product-cards'];
  if($('.pdp-details').length)controllers.push('product-details');
  if(path==='/favorites.php')controllers.push('favorites');
  if(path==='/'||path==='/index.php')controllers.push('category-motion','home-slider');
  for(const name of controllers){
   if(!$(`script[src*="js/${name}.js"]`).length)$('head').append(`<script src="/js/${name}.js" defer></script>`);
  }
  $('script[src*="/js/favorites.js"]').attr('src','/js/favorites.js?v=20261126-cart-success');
  if(!$('script[src*="js/auth.js"]').length)$('head').append('<script src="/js/auth.js" type="module"></script>');
  $('script:not([src])').each((_,node)=>{
   const script=$(node),type=script.attr('type');
   if(type&&!/^(?:text|application)\/javascript$/.test(type))return;
   let source=script.html()||'';
   // Imported URL cosmetics must not replace a router history entry or drop lang.
   if(/var target\s*=\s*['"]\/(?:p|c)\//.test(source)&&source.includes('history.replaceState')){script.remove();return;}
   // A scoped controller owns category motion; never start the imported pair of
   // scroll/transform loops or its unbounded layout-dependent clone loops.
   if(source.includes('function initCatAutoScroll()')){script.remove();return;}
   if($('#homeSlider').length&&source.includes("document.getElementById('hsTrack')")){script.remove();return;}
   if((path==='/'||path==='/index.php')&&source.includes("el.classList.add('reveal-item')")){
    source=source.replace('var items = document.querySelectorAll(', "if (matchMedia('(pointer: coarse)').matches) return;\n        var items = document.querySelectorAll(");
   }
   source=source.replace(/\bdocument\.addEventListener\s*\(/g, 'scope.listenDocument(')
    .replace(/\bwindow\.addEventListener\s*\(/g, 'scope.listenWindow(');
   script.attr('data-store-page-script','').text(`(function(scope){\nconst {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,MutationObserver,ResizeObserver,IntersectionObserver}=scope;\n${source}\n})(window.storePage.scope);`);
  });
 }
 const scripts=new Set();
 $('script[src]').each((_,node)=>{
  const source=$(node).attr('src'),key=new URL(source,'https://store.invalid').pathname;
  if(scripts.has(key))$(node).remove();else scripts.add(key);
 });
 // The page lifecycle also supports direct loads of the unchanged account pages.
 // Keep one synchronous lifecycle instance: a deferred second copy would erase
 // controllers already registered by product-details and the other page scripts.
 $('script[src]').filter((_,node)=>/^\/js\/store-page\.js(?:\?|$)/.test($(node).attr('src'))).remove();
 $('head').prepend('<script src="/js/store-page.js"></script><script src="/js/store-navigation.js" defer></script>');
}
