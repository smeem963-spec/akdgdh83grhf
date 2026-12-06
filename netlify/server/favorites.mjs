import { browseProducts, refinedPageStyles, regularIcon } from './refined-page.mjs';

// Independent favorites presentation. Catalog pricing and durable writers remain shared.
// Per-product quantity ceiling offered on every favorites card.
export const MAX_FAVORITE_QTY=5;
export function renderFavorites($, products, notes, esc, productCopy, fromProfile) {
 $('body').addClass('store-favorites favorites-page');
 $('footer.site-footer-modern').remove();
 $('.customer-checkout-back svg path').attr('d','m9 18 6-6-6-6');
 if(fromProfile){
  $('.customer-checkout-back > span').attr({'data-copy-ar':'المفضلة','data-copy-en':'Favorites'}).text('المفضلة');
  $('.customer-checkout-header .customer-checkout-logo').remove();
 }
 const icon=name=>`<img src="/images/favorites/${name}.svg" width="20" height="20" alt="" aria-hidden="true">`;
 const label=(ar,en)=>`<span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span>`;
 const items=products.map(p=>{
  // Reuse canonical bilingual product copy without inheriting catalog card CSS.
  const copy=$('<div></div>').html(productCopy(p));
  const title=copy.find('.product-title').attr('class','fav-title');
  title.find('.store-card-model').attr('class','fav-model');
  title.find('.store-card-details').each((_,node)=>{
   const details=$(node),parts=details.text().split(' · ').filter(Boolean);
   const english=(details.attr('data-copy-en')||'').split(' · ');
   details.attr('class','fav-details').removeAttr('data-copy-ar data-copy-en').empty();
   parts.forEach((part,index)=>details.append($('<span class="fav-spec"></span>').attr('data-copy-ar',part).attr('data-copy-en',english[index]||part).text(part)));
  });
  const note=notes[p.id]||'',panelId=`favNote${p.id}`;
  return `<article class="fav-entry" data-favorite-id="${p.id}" aria-label="${esc(p.name)}"><div class="fav-card">
   <div class="fav-product"><a class="fav-image" href="/product.php?slug=${encodeURIComponent(p.slug)}"><img src="/${esc(p.image)}" width="96" height="116" alt="${esc(p.name)}" loading="lazy" decoding="async"></a><div class="fav-info">${title.prop('outerHTML')}<p class="fav-price"><bdi>${p.price.toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:2})}</bdi><img class="currency-icon" src="/images/saudi-riyal-black.svg" width="15" height="17" alt="ريال سعودي"></p></div></div>
   <div class="fav-quantity"><div class="fav-qty"><select id="favQty${p.id}" class="fav-qty-native" tabindex="-1" aria-hidden="true">${Array.from({length:MAX_FAVORITE_QTY},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select><button type="button" class="fav-qty-toggle" aria-haspopup="listbox" aria-expanded="false" aria-label="كمية ${esc(p.name)}"><span class="fav-qty-value">1</span></button><div class="fav-qty-menu" role="listbox" aria-label="كمية ${esc(p.name)}" hidden>${Array.from({length:MAX_FAVORITE_QTY},(_,i)=>`<button type="button" role="option" class="fav-qty-option" data-qty="${i+1}" aria-selected="${i===0}">${i+1}</button>`).join('')}</div></div></div>
   <div class="fav-actions"><button type="button" data-fav-action="remove">${icon('remove')}<span>حذف</span></button><button type="button" data-fav-action="note"${note?` aria-controls="${panelId}" aria-expanded="false"`:''}>${icon(note?'view-note':'note-add')}${note?label('عرض الملاحظة','View note'):label('أضف ملاحظة','Add note')}</button><button type="button" data-fav-action="cart"><img src="/images/jarir/cart-product.svg" width="22" height="22" alt="" aria-hidden="true"><span>أضف إلى السلة</span></button></div>
   <p class="fav-feedback" role="status"></p></div>
   <div class="fav-note-panel" id="${panelId}" hidden><div class="fav-note-box"><p class="fav-saved-note" data-customer-content dir="auto">${esc(note)}</p><div class="fav-actions fav-note-actions"><button type="button" data-fav-action="note-delete">${icon('remove')}${label('حذف','Delete')}</button><button type="button" data-fav-action="note-edit">${icon('pencil')}${label('تعديل الملاحظات','Edit note')}</button></div><p class="fav-note-error fav-delete-error" role="alert"></p></div></div>
  </article>`;
 }).join('');
 // Replace the entire imported page body; no legacy product grid or empty-state layout.
 $('.favorites-wrap').replaceWith(`<main class="fav-page" data-favorites-design="jarir-reference-v3"><div class="fav-heading${fromProfile?' fav-heading--profile':''}">${fromProfile?'':'<div class="fav-title-wrap"><h1>المفضلة</h1></div>'}<span class="fav-count" aria-live="polite"><span id="favoritesCount">${products.length}</span> منتج</span></div><div class="fav-list">${items}</div><div class="fav-empty refined-empty" id="favoritesEmpty" ${products.length?'hidden':''}>${regularIcon('heart',32)}<h2>قائمة المفضلة فارغة</h2><p>${label('أضف منتجاتك المفضلة لتجدها هنا بسهولة','Add your favorite products to find them here easily')}</p>${browseProducts('/',label('تصفح المنتجات','Browse products'))}</div></main>`);
 $('body').append(`<dialog class="fav-dialog" aria-labelledby="favNoteTitle" dir="rtl"><header class="fav-dialog-header"><h2 id="favNoteTitle">أضف ملاحظاتك</h2><button type="button" class="fav-close" aria-label="إغلاق">${icon('note-close')}</button></header><form class="fav-note-form"><div class="fav-note-product"></div><div class="fav-note-field"><label for="favNoteText">ملاحظات</label><textarea id="favNoteText" maxlength="2000" placeholder="الرجاء إدخال تعليقك"></textarea></div><p class="fav-note-error" role="alert"></p><button type="submit" class="fav-send" disabled>إرسال</button></form></dialog>`);
 $('body').append(`<dialog class="fav-dialog fav-remove-dialog" aria-labelledby="favRemoveTitle" aria-describedby="favRemovePrompt" dir="rtl"><header class="fav-dialog-header"><h2 id="favRemoveTitle">${label('هل تريد الإزالة؟','Do you want to remove?')}</h2><button type="button" class="fav-close" aria-label="إغلاق" autofocus>${icon('note-close')}</button></header><div class="fav-remove-content"><p id="favRemovePrompt">${label('هل أنت متأكد من الإزالة؟','Are you sure you want to remove this product?')}<strong class="fav-remove-product"></strong></p><button type="button" class="fav-remove-button" data-fav-confirm="remove">${label('حذف','Remove')}</button><p class="fav-remove-or">${label('أو','Or')}</p><button type="button" class="fav-remove-button fav-remove-cart" data-fav-confirm="cart">${icon('cart-plus')}${label('إضافة إلى السلة','Add to cart')}</button><p class="fav-note-error" role="alert"></p></div></dialog>`);
 $('head').append('<link rel="stylesheet" href="/favorites.css"><script src="/js/favorites.js" defer></script>',refinedPageStyles);
}
