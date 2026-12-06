import categories from '../../content/categories.mjs';
import { customerCheckoutHeaderStyles, storefrontBackHeader } from './customer-checkout-header.mjs';

const title='تسوّق بالأقسام';
const duoSlug='apple-iphone-duo';
const directoryOrder=[
 categories.find(category=>category.slug===duoSlug),
 ...categories.filter(category=>category.parent_id!==null&&category.slug!==duoSlug)
].filter(Boolean);

const phone='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 5.5h3m-3 13h3"/></svg>';
export function categoryDirectoryPage(escape){
 const cards=directoryOrder.map(({slug,name})=>{
  const label=slug===duoSlug?'<span class="category-directory-label" data-copy-ar="ابل ايفون دو" data-copy-en="Apple iPhone Duo">ابل ايفون دو</span>':`<span class="category-directory-label">${escape(name)}</span>`;
  return `<li><a class="category-directory-card" href="/category.php?slug=${escape(encodeURIComponent(slug))}"><span class="category-directory-icon" aria-hidden="true">${phone}</span>${label}</a></li>`;
 }).join('');
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title data-copy-ar="${title}" data-copy-en="Shop by category">${title}</title>${customerCheckoutHeaderStyles}<link rel="stylesheet" href="/category-directory.css"><script src="/js/store-header.js" defer></script></head><body class="store-category-directory">
 ${storefrontBackHeader('/',true)}
 <main class="category-directory-main" aria-label="${title}"><ul class="category-directory-grid" role="list">${cards}</ul></main>
 </body></html>`;
}
