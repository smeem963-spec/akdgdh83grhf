import { storeBrand } from './store-brand.mjs';
import { customerCheckoutHeaderStyles, profileHeaderBackIcon } from './customer-checkout-header.mjs';
import bilingualCatalog from '../../content/i18n/catalog.mjs';
import { fontHead } from './font-head.mjs';
import { browseProducts, refinedPageStyles, regularIcon } from './refined-page.mjs';
import { detailValue, specificationFields, specificationRecord, warrantyFields, warrantyValues } from './product-detail-data.mjs';

export const comparisonLimit = 5;
const priority = new Map(['apai', 'apst', 'port', 'baty', 'jarir_capa'].map((key, index) => [key, index]));
const technicalFields = [...specificationFields].sort((left, right) =>
 (priority.get(left.key) ?? priority.size) - (priority.get(right.key) ?? priority.size));
const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const compareIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 1h9l5 5v14H2zm9 2v4h4zm6 2h1l5 5v13H8v-2h9v-4h3v-1h-3v-3h3v-1h-3zm1 2v3h3z" fill-rule="evenodd"/><path d="M5 12h7m-2.5-2.5L12 12l-2.5 2.5" fill="none" stroke="#df0009" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const pick = (language, ar, en) => language === 'en' ? en : ar;
const copy = (ar, en) => `data-copy-ar="${ar}" data-copy-en="${en}"`;
const styles = '<link rel="stylesheet" href="/product-comparison.css">';
const script = '<script src="/js/product-comparison.js" defer></script>';

export function attachComparison($, ids) {
 $('head').append(styles, script);
 $('body').append(`<div class="cmp-spacer" aria-hidden="true"></div><aside class="cmp-bar" aria-label="مقارنة المنتجات" data-cmp-ids="${ids.join(',')}" data-cmp-limit="${comparisonLimit}" ${ids.length ? '' : 'hidden'}>
  <div class="cmp-bar-inner"><output class="cmp-count" aria-live="polite"><span ${copy('مقارنة المنتجات', 'Compare product')}>مقارنة المنتجات</span> <bdi>(<span data-cmp-count>${ids.length}</span>)</bdi></output>
  <button type="button" class="cmp-action cmp-clear" data-cmp-clear aria-haspopup="dialog" aria-controls="cmp-clear-confirm"><span ${copy('مسح الكل', 'Clear All')}>مسح الكل</span></button>
  <a href="/compare" class="cmp-action cmp-open" data-cmp-open data-store-native>${compareIcon}<span ${copy('مقارنة', 'Compare')}>مقارنة</span></a></div>
 </aside><p class="cmp-feedback" data-cmp-feedback role="status" hidden></p>
 <dialog id="cmp-clear-confirm" class="cmp-confirm" aria-labelledby="cmp-confirm-title"><form method="dialog">
  <button type="submit" class="cmp-confirm-close" value="cancel" aria-label="إغلاق">${closeIcon}</button>
  <h2 id="cmp-confirm-title" ${copy('هل ترغب بإزالة جميع المنتجات من قائمة المقارنة', 'Would you like to remove all products from the comparison list?')}>هل ترغب بإزالة جميع المنتجات من قائمة المقارنة</h2>
  <div class="cmp-confirm-actions"><button type="submit" class="cmp-action cmp-confirm-yes" value="clear" ${copy('نعم', 'Yes')}>نعم</button><button type="submit" class="cmp-action cmp-clear" value="cancel" autofocus ${copy('إلغاء', 'Cancel')}>إلغاء</button></div>
 </form></dialog>`);
 const selected = new Set(ids.map(String));
 $('.store-card-compare').each((_, node) => {
  const button = $(node);
  button.attr('aria-pressed', String(selected.has(button.attr('data-product-id'))));
 });
}

export function comparisonBack(value, language) {
 const fallback = `/?lang=${language}`;
 if (typeof value !== 'string' || !value.startsWith('/') || value.length > 1500) return fallback;
 try {
  const target = new URL(value, 'https://store.invalid');
  if (target.origin !== 'https://store.invalid' || !/^\/(?:index\.php|category\.php|product\.php|special\.php|favorites\.php|profile\.php|search(?:\.php)?|cart\.php|p\/\d+|c\/[^/]+)?$/.test(target.pathname)) return fallback;
  const query = new URLSearchParams();
  for (const key of ['slug', 'id', 'type', 'q', 'cat', 'page', 'min', 'max', 'sort']) {
   if (target.searchParams.has(key)) query.set(key, target.searchParams.get(key));
  }
  query.set('lang', language);
  return `${target.pathname}?${query}`;
 } catch { return fallback; }
}

function comparisonProduct(product, language, summaries) {
 const record = specificationRecord(product);
 const translated = bilingualCatalog[product.id];
 const cleanName = product.name.replace(/[\u200e\u200f]/g, '').trim();
 const brand = /[اآأإ]يفون|iphone/i.test(cleanName) ? 'Apple' : /سامسونج|جالكسي|جلاكسي|samsung|galaxy/i.test(cleanName) ? 'Samsung' : '';
 const name = translated?.name?.[language] || cleanName;
 const model = translated?.model?.[language] || record?.model || name;
 const details = translated?.details?.[language] || (language === 'ar' && [record?.capacity, record?.color].filter(Boolean).join('، ')) || '';
 const variants = translated?.variants?.map(item => item[language]).filter(Boolean) || [];
 return {...product, name, model, details, brand, variants, values: record?.values, warrantyValues: warrantyValues(product), rating: summaries.get(product.id)};
}

export function comparisonTable(products, language, summaries, back, esc) {
 const text = (ar, en) => pick(language, ar, en);
 const browseHref = back === `/profile.php?lang=${language}` ? `/?lang=${language}` : back;
 if (!products.length) return `<div class="cmp-empty refined-empty">${regularIcon('arrowsLeftRight',32)}<h2>${text('لم تختر منتجات للمقارنة بعد', 'No products selected for comparison yet')}</h2><p>${text('أضف المنتجات لمقارنة مواصفاتها بسهولة', 'Add products to compare their specifications easily')}</p>${browseProducts(esc(browseHref),text('تصفح المنتجات', 'Browse products'))}</div>`;
 const items = products.map(product => comparisonProduct(product, language, summaries));
 const headers = items.map(item => `<th scope="col" class="cmp-product" data-cmp-product="${item.id}"><div class="cmp-product-content">
 <button type="button" class="cmp-remove" data-cmp-remove="${item.id}" aria-label="${esc(text(`إزالة ${item.name} من المقارنة`, `Remove ${item.name} from comparison`))}">${closeIcon}</button>
 <a href="/p/${item.id}?lang=${language}" title="${esc(item.name)}"><img class="cmp-product-image" src="/${esc(item.image.replace(/^\//, ''))}" alt="" width="116" height="100" decoding="async">
 <span class="cmp-brand">${item.brand ? `<img src="${item.brand === 'Apple' ? '/images/footer/apple.svg' : '/images/comparison/samsung.svg'}" alt="${item.brand}">` : ''}</span>
 <strong>${esc(item.model)}</strong>${item.details ? `<span class="cmp-details">${esc(item.details)}</span>` : ''}</a></div></th>`).join('');
 const row = (label, cell) => `<tr><th scope="row" class="cmp-label"><span>${esc(label)}</span></th>${items.map(item => `<td>${cell(item)}</td>`).join('')}</tr>`;
 const missing = `<span class="cmp-missing">${text('غير متاح', 'Not available')}</span>`;
 const rating = item => {
  const average = item.rating?.count ? item.rating.total / item.rating.count : 0;
  const label = item.rating?.count ? text(`${average.toFixed(1)} من 5، عدد التقييمات ${item.rating.count}`, `${average.toFixed(1)} out of 5, ${item.rating.count} reviews`) : text('لا توجد تقييمات', 'No ratings');
  return `<span class="cmp-stars" role="img" title="${esc(label)}" aria-label="${esc(label)}" style="--cmp-rating:${average * 20}%"><span aria-hidden="true">★★★★★</span><span aria-hidden="true">★★★★★</span></span>`;
 };
 const price = item => `<span class="cmp-price"><img src="/images/saudi-riyal-black.svg" alt="${text('ريال', 'SAR')}"><bdi>${Number(item.price).toLocaleString('en-US', {useGrouping:false, maximumFractionDigits:2})}</bdi></span>`;
 const options = item => item.variants.length ? `<ul class="cmp-options" role="list">${item.variants.map(variant => `<li><bdi>${esc(variant)}</bdi></li>`).join('')}</ul>` : missing;
 const fields = (definitions, property) => definitions.map(field => {
  const link = property === 'warrantyValues' && field.key === 'url';
  const getValue = item => detailValue(item[property], field.key, { link });
  if (!items.some(item => getValue(item) !== '')) return '';
  return row(field[language], item => {
   const value = getValue(item);
   if (value === '') return missing;
   if (link) return `<a href="${esc(value)}" rel="noopener noreferrer" dir="ltr">${esc(value)}</a>`;
   return `<bdi dir="auto">${esc(value)}</bdi>`;
  });
 }).join('');
 const specificationRows = fields(technicalFields, 'values') || row(text('المواصفات التقنية', 'Technical specifications'), () => missing);
 const addToCart = text('أضف إلى السلة', 'Add to cart');
 const actions = items.map(item => `<td><button type="button" class="cmp-cart-button" data-cmp-cart="${item.id}" aria-label="${esc(`${addToCart}: ${item.name}`)}"><span>${addToCart}</span></button></td>`).join('');
 return `<table class="cmp-table" style="--cmp-columns:${items.length}"><caption class="cmp-visually-hidden">${text('مواصفات المنتجات المحددة', 'Selected product specifications')}</caption>
 <colgroup><col class="cmp-label-col">${items.map(() => '<col>').join('')}</colgroup>
 <thead><tr><th scope="col" class="cmp-label cmp-label-product">${text('المنتج', 'Product')}</th>${headers}</tr></thead><tbody>
 ${row(text('تقييم', 'Rating'), rating)}${row(text('السعر', 'Price'), price)}${specificationRows}${fields(warrantyFields, 'warrantyValues')}
 ${items.some(item => item.variants.length) ? row(text('الخيارات', 'Options'), options) : ''}</tbody>
 <tfoot class="cmp-cart-actions"><tr><th scope="row" class="cmp-label cmp-label-product"><span class="cmp-visually-hidden">${addToCart}</span></th>${actions}</tr></tfoot></table>`;
}

export function comparisonPage(products, language, summaries, back, esc) {
 const headings = language === 'en' ? ['Comparison', 'Compare 1 product', 'Compare 2 products', 'Compare {count} products'] : ['المقارنة', 'مقارنة منتج واحد', 'مقارنة منتجين', 'مقارنة {count} منتجات'];
 const count = products.length;
 const heading = headings[Math.min(count,3)].replace('{count}',count);
 return `<!doctype html><html lang="${language}" dir="${language === 'en' ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${heading} | ${storeBrand.names[language]}</title>${fontHead}${customerCheckoutHeaderStyles}${styles}${refinedPageStyles}<link rel="stylesheet" href="/cart-success.css?v=4"><script src="/js/store-page.js"></script><script src="/js/cart-success.js?v=6" defer></script>${script}</head>
 <body class="cmp-page" data-cmp-ids="${products.map(product => product.id).join(',')}" data-cmp-back="${esc(back)}"><header class="cmp-header profile-subpage-header"><a class="profile-header-back" href="${esc(back)}" aria-label="${pick(language, 'رجوع', 'Back')}">${profileHeaderBackIcon}</a><h1 aria-live="polite" data-cmp-heading="${esc(JSON.stringify(headings))}">${heading}</h1></header>
 <main class="cmp-scroll" tabindex="0" aria-label="${heading}">${comparisonTable(products, language, summaries, back, esc)}</main><p class="cmp-feedback" data-cmp-feedback role="status" hidden></p></body></html>`;
}
