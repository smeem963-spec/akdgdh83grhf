import { storeBrand } from './store-brand.mjs';
import { fontHead } from './font-head.mjs';
import { storefrontSearchIcon } from './customer-checkout-header.mjs';

const terms=[
 ['ايفون 18 برو ماكس 256','iPhone 18 Pro Max 256'],
 ['ايفون 17 برو ماكس','iPhone 17 Pro Max'],
 ['ايفون 18','iPhone 18'],
 ['ايفون 17 برو','iPhone 17 Pro'],
 ['سامسونج جالكسي إس 26','Samsung Galaxy S26'],
 ['ايفون 16 برو ماكس','iPhone 16 Pro Max'],
 ['ايفون 18 برو ماكس','iPhone 18 Pro Max'],
 ['سامسونج','Samsung'],
 ['ايفون 17','iPhone 17'],
 ['ايفون 16','iPhone 16']
];
const searchIcon=storefrontSearchIcon(true);
const termIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m14.6 14.6 5 5"/></svg>';
export const searchContent=`<main class="ss-page" id="ssPage" dir="rtl">
 <header class="ss-header"><div class="ss-toolbar">
  <nav class="ss-navigation" aria-label="الرجوع"><a id="ssBack" href="/" aria-label="العودة إلى المتجر"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></nav>
  <form action="/search" method="get" role="search" id="ssForm">
   <input type="search" name="q" id="ssQuery" aria-label="البحث في المتجر" aria-describedby="ssHint" placeholder="ابحث في ${storeBrand.names.ar}" autocomplete="off" minlength="2" required>
   <span class="ss-search-action"><button type="submit" id="ssSubmit" aria-label="بحث" hidden>${searchIcon}</button>${searchIcon}</span>
  </form>
 </div></header>
 <div class="ss-content">
  <p class="ss-hint" id="ssHint" data-copy-ar="أدخل حرفين على الأقل للبحث" data-copy-en="Enter at least two characters to search" hidden>أدخل حرفين على الأقل للبحث</p>
  <section id="ssPopular"><h1>عمليات البحث الشائعة</h1><div class="ss-terms">${terms.map(([ar,en])=>`<a href="/search?q=${encodeURIComponent(ar)}">${termIcon}<span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span></a>`).join('')}</div></section>
  <div id="ssResults" class="ss-results"></div><button id="ssMore" type="button" hidden>إعادة المحاولة</button><p id="ssStatus" role="status" aria-live="polite"></p><div data-search-sentinel aria-hidden="true"></div>
 </div>
</main>`;
export const searchPage=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>البحث | ${storeBrand.names.ar}</title>${fontHead}<link rel="stylesheet" href="/store-search.css"><link rel="stylesheet" href="/product-cards.css"><script src="/js/persistence.js"></script><script src="/js/store-search.js" defer></script><script src="/js/main.js" defer></script><script src="/js/product-cards.js" defer></script></head><body class="ss-standalone">${searchContent}</body></html>`;
