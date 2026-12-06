import bilingualCatalog from '../../content/i18n/catalog.mjs';
import catalog from '../../content/catalog.mjs';
import { warrantyValues } from './product-detail-data.mjs';
import { barqVisaOfferCopy } from './product-offer.mjs';
const twoYearWarrantyIds=new Set(catalog.filter(product=>{
 const warranty=warrantyValues(product);
 return warranty?.months==='24'&&['المصنع','Manufacturer'].includes(warranty.provider);
}).map(product=>product.id));
const importedCartAttributes='slug name image images price price-amount variants badges subboxes'.split(' ').map(name=>`data-product-${name}`).join(' ');
const coverSizes='auto, (max-width: 640px) 45vw, (max-width: 900px) 30vw, (max-width: 1279px) 23vw, 240px';

function sizeCardCover(image){
 const source=image.attr('src');
 if(!source||!/^\/?images\/products\/.+\.(?:jpe?g|png|webp)$/i.test(source)||image.attr('srcset'))return;
 const path='/'+source.replace(/^\//,'');
 image.attr({
  sizes:coverSizes,
  srcset:[320,480,720].map(width=>`/.netlify/images?url=${encodeURIComponent(path)}&w=${width} ${width}w`).join(', '),
  onerror:`if(this.hasAttribute('srcset')){this.removeAttribute('srcset');return;}${image.attr('onerror')||''}`
 });
}
// Shared presentation for initial pages and asynchronously returned search cards.
export function formatProductCards($, ratings = new Map(), { transferBottomSpace = false, deliveryLimits } = {}) {
 $('.product-card').each((_, node) => {
  const card=$(node), cart=card.find('.cart-fab').first(), id=Number(cart.attr('data-product-id'));
  if(!id)return;
  const image=card.find('.product-image').first(), info=card.find('.product-info').first();
  image.find('img[src]').attr({loading:'lazy',decoding:'async'});
  const gallery=image.find('.pc-image-slider .pc-image-track');
  gallery.each((_,track)=>{
   const slides=$(track).children('.pc-image-slide');
   const cover=slides.first().children('img').first();
   slides.slice(1).children('img[src]').each((_,element)=>{
    const image=$(element),source=image.attr('src');
    if(image.attr('alt')===cover.attr('alt')&&image.attr('onerror')===cover.attr('onerror')&&Object.keys(element.attribs).every(name=>['src','alt','onerror','loading','decoding'].includes(name))){
     image.parent().attr('data-store-gallery-src',source);
     image.remove();
    }else image.attr('data-store-gallery-src',source).removeAttr('src');
   });
  });
  sizeCardCover(image.find('img[src]').first());
  // Remove the entire rating row, including imported stars and their gap.
  // Do this before the early return so previously formatted cards are covered.
  card.find('.store-card-rating,.product-rating,.rating-count').remove();
  // The image already supplies an 8px top inset. Remove the card's outer
  // insets on home/search so that inset is the whole top gap, not an addition.
  card.removeClass('store-product-card-transfer-space');
  card.css('--store-card-block-inset',transferBottomSpace?'0px':'8px');
  if(card.hasClass('store-product-card')){cart.removeAttr(importedCartAttributes);return;}
  card.addClass('store-product-card');
  const delivery=$('<div class="store-card-delivery"><span>التوصيل</span><strong>غداً</strong></div>').attr('data-delivery-product',id);
  if(!deliveryLimits?.has(id))delivery.attr('aria-hidden','true');
  const status=$('<div class="store-card-status"></div>').append(delivery,$('<div class="store-card-offer"></div>').append(barqVisaOfferCopy));
  info.find('.product-price').first().after(status);
  if(twoYearWarrantyIds.has(id))info.find('.product-price').first().before(
   '<div class="store-card-warranty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v5c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg><span data-copy-ar="ضمان الوكيل سنتين" data-copy-en="2-year warranty">ضمان الوكيل سنتين</span></div>'
  );
  // Distinguish the model from capacity/color; abbreviate units only in cards.
  const title=info.find('.product-title').first(), name=title.text().trim();
  const detailAt=name.search(/[،,]|\s+(?=[0-9٠-٩]+\s*(?:جيجا|جيجابايت|تيرا|GB|TB))/i);
  title.attr('title',name).empty().append($('<span class="store-card-model"></span>').text(detailAt<0?name:name.slice(0,detailAt)));
  if(detailAt>=0){
   const details=name.slice(detailAt).replace(/^[\s،,]+/,'');
   const capacity=details.match(/([0-9٠-٩]+)\s*(جيجا(?:\s*بايت)?|تيرا(?:\s*بايت)?|GB|TB)/i)
    || details.match(/([0-9٠-٩]{3,})/);
   // Some imported names omit the unit or the comma before the color.
   const specifications=capacity
    ? [capacity[1]+' '+(capacity[2]||'جيجا').replace(/\s*بايت$/,''),details.slice(capacity.index+capacity[0].length).replace(/^[\s،,]+/,'')].filter(Boolean)
    : details.split(/[،,]/).map(part=>part.trim()).filter(Boolean);
   const detailBadge=$('<span class="store-card-details"></span>');
   const detailText=image.length?$('<span class="store-card-spec-text"></span>').appendTo(detailBadge):detailBadge;
   detailText.text(specifications.join(' · '));
   title.append(detailBadge);
  }
  // Bind each rendered fragment to the product's own bilingual record. Splitting
  // a title must not make its model, capacity or colour depend on phrase matching.
  const copy=bilingualCatalog[id];
  if(copy){
   const model=copy.model,detail=copy.details;
   title.find('.store-card-model').attr('data-copy-ar',title.find('.store-card-model').text()).attr('data-copy-en',model?.en||title.find('.store-card-model').text());
   const details=title.find(image.length?'.store-card-spec-text':'.store-card-details');
   if(details.length)details.attr('data-copy-ar',details.text()).attr('data-copy-en',detail?.en||details.text());
  }
  let footer=card.find('.product-footer').first();
  if(!footer.length){card.append('<div class="product-footer"></div>');footer=card.find('.product-footer');}
  let badges=[];
  try{badges=JSON.parse(cart.attr('data-product-badges')||'[]')}catch{}
  const bestseller=badges.find(b=>/أفضل المبيعات|الأكثر مبيع/.test(b.text||''));
  if(bestseller)image.append($('<span class="store-card-bestseller"></span>').text(bestseller.text));
  info.find('.product-price').prepend('<span class="store-card-price-label">السعر</span>');
  // Imported card attributes include thousands separators (for example "6,040.00").
  const price=Number((cart.attr('data-product-price-amount')||'').replace(/,/g,''));
  if(Number.isFinite(price)&&cart.attr('data-product-price-amount')){
   const amount=$('<span class="store-card-price-amount"></span>').text(price.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:0}));
   info.find('.current-price').empty().append(amount,'<img class="currency-icon" src="/images/saudi-riyal-black.svg" alt="ريال">');
  }
  cart.removeAttr(importedCartAttributes);
  let favorite=card.find('.product-wishlist').first();
  if(!favorite.length)favorite=$('<button type="button" class="product-wishlist" aria-label="المفضلة" aria-pressed="false" onclick="event.stopPropagation();window.toggleWishlist(this)"><i class="far fa-heart" aria-hidden="true"></i></button>').attr('data-product-id',id);
  // Original Jarir SVG assets; CSS masks preserve their paths and original gray.
  // Source: https://www.jarir.com/assets/images/svg/{cart,compare,wishlist}-product.svg
  // Keep the hidden i for the existing wishlist painter's class updates.
  cart.html('<span class="store-card-icon store-card-icon-cart" aria-hidden="true"></span>');
  favorite.html('<i class="far fa-heart" aria-hidden="true" hidden></i><span class="store-card-icon store-card-icon-wishlist" aria-hidden="true"></span>');
  const compare=$('<button type="button" class="store-card-compare" aria-label="مقارنة المنتج" aria-pressed="false"><span class="store-card-icon store-card-icon-compare" aria-hidden="true"></span></button>').attr('data-product-id',id);
  footer.append(cart,compare,favorite);
 });
}
