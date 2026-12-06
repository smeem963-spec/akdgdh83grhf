import additionalInformation from '../../content/jarir-additional.mjs';
import additionalImageAssets from '../../content/additional-image-assets.mjs';
import { barqVisaOfferCopy } from './product-offer.mjs';
import { detailValue, specificationFields, specificationRecord, warrantyFields, warrantyValues } from './product-detail-data.mjs';

const productSharePath = product => `/p/${product.id}`;

export function productCardOffer() {
 return `<div class="pdp-card-offer">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="currentColor"/><circle cx="12" cy="6.5" r="1.4" fill="#fff"/><path fill="#fff" d="M10 10h3.2v7.4h1.3v1H10v-1h1.2v-6.3H10z"/></svg>
  ${barqVisaOfferCopy}
 </div>`;
}

export function productShareMetadata($, product, name, language, origin) {
 const url = new URL(productSharePath(product), origin).href;
 const image = new URL(`/images/share-products/${product.id}.jpg`, origin).href;
 const head = $('head');
 head.find('meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"]').remove();
 const graph = {
  'og:url': url, 'og:type': 'product', 'og:title': name,
  'og:locale': language === 'en' ? 'en_US' : 'ar_SA',
  'og:image': image, 'og:image:type': 'image/jpeg', 'og:image:width': '300',
  'og:image:height': '300', 'og:image:alt': name
 };
 const card = {'twitter:card': 'summary', 'twitter:title': name, 'twitter:image': image, 'twitter:image:alt': name};
 const tags = [
  $('<link rel="canonical">').attr('href', url),
  ...Object.entries(graph).map(([property, content]) => $('<meta>').attr({property, content})),
  ...Object.entries(card).map(([key, content]) => $('<meta>').attr({name: key, content}))
 ];
 const charset = head.children('meta[charset]').first();
 if (charset.length) charset.after(...tags);
 else head.prepend(...tags);
}

export function productActions(product, favorite, esc) {
 const id = esc(product.id);
 const actions = [
  [`class="pdp-share" data-share-path="${productSharePath(product)}"`, 'مشاركة', 'Share', '<path d="m7 10 9-5 1 2-9 5 9 5-1 2-9-5z"/><circle cx="5" cy="12" r="4.2"/><circle cx="18" cy="5.5" r="4.2"/><circle cx="18" cy="18.5" r="4.2"/>'],
  [`class="product-wishlist${favorite?' active':''}" data-product-id="${id}" aria-pressed="${favorite}" onclick="toggleWishlist(this)"`, 'المفضلة', 'Favorites', '<path d="M12 21C9 18.8 2 14.5 2 9.2 2 4 8.4 2 12 5.9 15.6 2 22 4 22 9.2c0 5.3-7 9.6-10 11.8Z"/>'],
  [`class="store-card-compare" data-product-id="${id}" aria-pressed="false"`, 'مقارنة', 'Compare', '<path d="m11 8 5-5v4h7v2h-7v4zM13 16l-5-5v4H1v2h7v4z"/>']
 ];
 return `<div class="pdp-product-actions">${actions.map(([attributes, ar, en, icon]) =>
  `<button type="button" ${attributes}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg><span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span></button>`
 ).join('')}</div>`;
}

const emptyCopy = (ar, en) => `<p class="pdp-specifications-empty" data-copy-ar="${ar}" data-copy-en="${en}">${ar}</p>`;

function additionalPanel(product, esc) {
 const empty = `<div class="pdp-additional" id="pdpAdditional" role="region" aria-labelledby="pdpTab-additional" hidden>${emptyCopy('لا توجد معلومات إضافية لهذا المنتج حالياً.', 'No additional information is currently available for this product.')}</div>`;
 const record = additionalInformation.products[product.slug];
 if (record?.status !== 'verified' || record.productName !== product.name) return empty;
 // Only locally imported presentation images and reviewed manufacturer URLs.
 if (!/^\/images\/jarir\/additional\/[a-f0-9]+\.(png|jpg|webp|avif)$/.test(record.image)) return empty;
 if (!URL.canParse(record.manufacturerUrl)) return empty;
 const asset = additionalImageAssets[record.image];
 if (!asset) return empty;
 const url = new URL(record.manufacturerUrl);
 if (url.protocol !== 'https:' || !['apple.com','www.apple.com','support.apple.com','samsung.com','www.samsung.com'].includes(url.hostname) || url.pathname === '/') return empty;
 return `<div class="pdp-additional" id="pdpAdditional" role="region" aria-labelledby="pdpTab-additional" hidden><a class="pdp-additional-link" href="${esc(url.href)}" rel="noopener noreferrer"><span class="pdp-additional-label"><span class="pdp-additional-caption"><span data-copy-ar="اقرأ المزيد حول المنتج" data-copy-en="Read more about the product">اقرأ المزيد حول المنتج</span></span></span><span class="pdp-additional-artwork" style="aspect-ratio:${asset.width}/${asset.height}"><img src="${esc(asset.src)}" width="${asset.width}" height="${asset.height}" alt="${esc(product.name)}" style="background:${record.background === '#000' ? '#000' : '#fff'}" loading="eager" fetchpriority="high" decoding="async"></span></a></div>`;
}

// A product's own immutable source record is the only source of table values.
function specificationPanel(product, esc) {
 const values = specificationRecord(product)?.values;
 const rows = specificationFields.map(field => {
  const value = detailValue(values, field.key);
  if (value === '') return '';
  return `<tr><th scope="row"><span data-copy-ar="${esc(field.ar)}" data-copy-en="${esc(field.en)}">${esc(field.ar)}</span></th><td><bdi dir="${field.key === 'sku' || field.key === 'mpn' ? 'ltr' : 'auto'}" data-no-translate>${esc(value)}</bdi></td></tr>`;
 }).join('');
 return `<div class="pdp-specifications" id="pdpSpecifications" role="region" aria-labelledby="pdpTab-specifications" hidden>${rows
  ? `<table dir="rtl"><caption class="pdp-specifications-caption" data-copy-ar="مواصفات المنتج" data-copy-en="Product specifications">مواصفات المنتج</caption><colgroup><col class="pdp-specifications-label"><col></colgroup><tbody>${rows}</tbody></table>`
  : emptyCopy('المواصفات التفصيلية لهذا المنتج غير متاحة حالياً.', 'Detailed specifications for this product are currently unavailable.')}</div>`;
}

function warrantyPanel(product, esc) {
 const values = warrantyValues(product);
 const rows = warrantyFields.map(field => {
  const link = field.key === 'url';
  const value = detailValue(values, field.key, { link });
  if (value === '') return '';
  const content = link ? `<a href="${esc(value)}" rel="noopener noreferrer" dir="ltr" data-no-translate>${esc(value)}</a>` : esc(value);
  return `<tr><th scope="row"><span data-copy-ar="${esc(field.ar)}" data-copy-en="${esc(field.en)}">${esc(field.ar)}</span></th><td><bdi dir="${field.key === 'code' ? 'ltr' : 'auto'}"${link ? '' : ' data-no-translate'}>${content}</bdi></td></tr>`;
 }).join('');
 return `<div class="pdp-specifications pdp-warranty" id="pdpWarranty" role="region" aria-labelledby="pdpTab-warranty" hidden>${rows
  ? `<table dir="rtl"><caption class="pdp-specifications-caption" data-copy-ar="تفاصيل الضمان" data-copy-en="Warranty details">تفاصيل الضمان</caption><colgroup><col class="pdp-specifications-label"><col></colgroup><tbody>${rows}</tbody></table>`
  : emptyCopy('للاستفسار عن تفاصيل ضمان هذا المنتج، يرجى التواصل مع خدمة العملاء.', 'Please contact customer service for warranty details for this product.')}</div>`;
}

export function productDetails(product, esc) {
 const additional = additionalPanel(product, esc);
 const items=[
  ['specifications','مواصفات','المنتج','Product','specifications','<circle cx="12" cy="12" r="9"/><path d="M12 11v6m-2 0h4"/><path d="M12 7h.01"/>'],
  ['additional','معلومات','إضافية','Additional','information','<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6m-6 4h6"/>'],
  ['warranty','تفاصيل','الضمان','Warranty','details','<path d="M12 3 3 6v5c0 5 4 8 9 10 5-2 9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>'],
  ['reviews','التقييمات','والمراجعات','Ratings &','reviews','<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>']
 ];
 return `<section class="pdp-details" id="pdpDetails" aria-labelledby="pdpDetailsTitle">
  <h2 id="pdpDetailsTitle" data-copy-ar="تفاصيل المنتج" data-copy-en="Product details">تفاصيل المنتج</h2>
  <div class="pdp-details-tabs" role="group" aria-labelledby="pdpDetailsTitle">${items.map(([id,first,last,enFirst,enLast,icon])=>`
   <button type="button" class="pdp-details-tab" id="pdpTab-${id}" aria-pressed="false"${id === 'warranty' ? ' aria-controls="pdpWarranty" aria-expanded="false"' : id === 'specifications' ? ' aria-controls="pdpSpecifications" aria-expanded="false"' : id === 'additional' ? ' aria-controls="pdpAdditional" aria-expanded="false"' : ''}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
    <span><span data-copy-ar="${first}" data-copy-en="${enFirst}">${first}</span><span data-copy-ar="${last}" data-copy-en="${enLast}">${last}</span></span>
   </button>`).join('')}</div>
  ${specificationPanel(product, esc)}
  ${additional}
  ${warrantyPanel(product, esc)}
 </section>`;
}
