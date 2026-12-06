import { storeBrand } from './store-brand.mjs';
export const customerCheckoutHeaderStyles = '<link rel="stylesheet" href="/customer-checkout/header.css?v=20261128-profile-alignment">';
export const storefrontBackIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="m8 4 8 8-8 8"/></svg>';
export const profileHeaderBackIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';
export function storefrontSearchIcon(compact=false){
 const size=compact?19:23;
 const viewBox=compact?'2.5 2.5 19 19':'0 0 24 24';
 return `<svg viewBox="${viewBox}" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="7.1"/><path ${compact?'stroke="#d4070e"':'class="category-directory-search-handle"'} d="m15.6 15.6 4.5 4.5"/></svg>`;
}

export function customerCheckoutHeader(backHref,language='ar',{storefront=false,catalog=false}={}){
 const english=language==='en';
 const headerClass=`customer-checkout-header${storefront?' customer-checkout-header--storefront':''}${catalog?' customer-checkout-header--catalog':''}`;
 return `<header class="${headerClass}"><div class="customer-checkout-header-inner"><a class="customer-checkout-back" href="${backHref}"${catalog?' data-catalog-back':''}>${storefrontBackIcon}<span data-copy-ar="العودة" data-copy-en="Back">${english?'Back':'العودة'}</span></a><a class="customer-checkout-logo" href="/" aria-label="${english?'Home':'الصفحة الرئيسية'}"><img src="${storeBrand.image(64)}" width="26" height="26" alt=""></a></div></header>`;
}

export function storefrontBackHeader(backHref,catalog=false){
 return customerCheckoutHeader(backHref,'ar',{storefront:true,catalog});
}

export function renderCustomerCheckoutHeader($, selector, backHref, title){
 const header=$(customerCheckoutHeader(backHref));
 if(title){
  header.find('.customer-checkout-logo').before($('<h1 class="customer-checkout-title">').attr({
   'data-copy-ar':title.ar,'data-copy-en':title.en
  }).text(title.ar));
 }
 $(selector).replaceWith(header);
 $('head').append(customerCheckoutHeaderStyles);
}
