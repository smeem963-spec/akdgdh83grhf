import { renderCustomerCheckoutHeader } from './customer-checkout-header.mjs';
import { storeInformationCopy } from './store-information-copy.mjs';

export function renderStoreInformation($,path){
 const copy=storeInformationCopy.get(path);
 if(!copy)return false;

 renderCustomerCheckoutHeader($,'header.main-header','/');
 $('body').addClass('store-information');
 $('body > .top-bar,link[href="/store-about.css"]').remove();
 $('head').append('<link rel="stylesheet" href="/store-info-page.css">');

 $('body > .info-page').replaceWith(
  $('<main class="store-info-page" lang="ar" dir="rtl" translate="no" data-no-translate>').html(copy)
 );
 return true;
}
