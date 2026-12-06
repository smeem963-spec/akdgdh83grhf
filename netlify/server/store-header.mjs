import { storeBrand } from './store-brand.mjs';
import { deliverySheet } from './delivery-page.mjs';
import { accountGreeting, guestGreeting } from './store-greeting.mjs';
import { storefrontSearchIcon } from './customer-checkout-header.mjs';
const pin='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 15.2s6.4-4 6.4-8A6.4 6.4 0 0 0 1.6 7.2c0 4 6.4 8 6.4 8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="6.67" r="1.6" fill="#d4070e"/></svg>';
const homeMenuIcon='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" stroke-width="1.2"/></svg>';
const menuIcon='<img src="/images/jarir/header-menu.svg" width="24" height="24" alt="">';
const searchIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/></svg>';
export function renderStoreHeader($,location,esc,account,isHome){
 const header=$('header.main-header');if(!header.length)return;
 const label=location?location.city:'اختر المدينة';
 const logoSize=isHome?36:40;
 const searchLabel=`ابحث في ${storeBrand.names.ar}`;
 header.addClass('store-jarir-header').toggleClass('sj-home',isHome).html(`<div class="sj-identity"><div class="sj-container"><a class="sj-logo" href="/" aria-label="الصفحة الرئيسية"><img src="${storeBrand.image(128)}" width="${logoSize}" height="${logoSize}" alt=""></a><div class="sj-info"><span class="sj-welcome">مرحبًا بك في ${storeBrand.names.ar}!</span><button type="button" class="sj-delivery" id="sjDelivery">${pin}<span>التوصيل إلى <strong id="sjLocationLabel">${esc(label)}</strong></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></button></div></div></div><div class="sj-main"><div class="sj-container"><button type="button" class="menu-btn sj-menu" aria-label="فتح القائمة">${isHome?homeMenuIcon:menuIcon}</button><a class="sj-search" href="/search"><span class="sj-search-icon" aria-hidden="true">${isHome?storefrontSearchIcon(true):searchIcon}</span><span class="sj-search-label" data-copy-ar="${searchLabel}" data-copy-en="Search ${storeBrand.names.en}">${searchLabel}</span></a></div></div>`);
 if(isHome)header.find('.sj-welcome').attr('data-sd-greeting',account?'account':'').html(account?accountGreeting(account,esc,true):guestGreeting);
 $('body').append(deliverySheet);
 $('head').append('<link rel="stylesheet" href="/delivery-location.css"><script src="/js/delivery-location.js" defer></script>');
 $('head').append('<link rel="stylesheet" href="/store-header.css"><script src="/js/store-header.js" defer></script>');
 if(isHome)$('head').append('<link rel="stylesheet" href="/home-header.css">');
}
