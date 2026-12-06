import catalog from '../../content/catalog.mjs';
import categories from '../../content/categories.mjs';
import { overviewIcon } from './profile-overview-icons.mjs';
import { accountGreeting } from './store-greeting.mjs';
const icon=name=>{
 if(name==='phone')return '<span class="sd-icon sd-phone" aria-hidden="true"></span>';
 if(['cart','heart','support'].includes(name))return `<span class="sd-icon sd-original sd-${name}-icon" aria-hidden="true"></span>`;
 return `<img class="sd-icon" src="/images/drawer/${name}.${name==='account'?'svg':'png'}" alt="" aria-hidden="true">`;
};
// One vector drawing for account links, categories and product links.
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
const expandIcon=`<span class="sd-arrow sd-expand" aria-hidden="true">${chevron}</span>`;
// The drawer has its own approved hierarchy; catalog entries and public routes stay intact.
const drawerGroups=[
 {slug:'apple-iphone-duo',name:'أبل ايفون دو',english:'Apple iPhone Duo',direct:true},
 ...[18,17,16,15,14].map(version=>({slug:version===18?'18':`${version}-4`,name:`أبل ايفون ${version}`,english:`Apple iPhone ${version}`})),
 ...[26,25,24].map(version=>({slug:String(version),name:`سامسونج جالكسي ${version}`,english:`Samsung Galaxy ${version}`,direct:true}))
];
const arrow=`<span class="sd-arrow" aria-hidden="true">${chevron}</span>`;
export function renderStoreDrawer($,esc,language,returnTo,counts,account){
 const drawer=$('#catDrawer');if(!drawer.length)return;
 const row=(href,label,symbol,extra='',counter='')=>{
  const count=counts[counter]||0;
  const content=counter?`<span>${esc(label)}</span><span class="sd-count" data-sd-count="${counter}" data-no-translate aria-live="polite" aria-atomic="true"${count?'':' hidden'}${count>999?' data-compact':''}>${count||''}</span>`:esc(label);
  return `<a class="sd-row ${extra}" href="${esc(href)}">${symbol?icon(symbol):'<span class="sd-icon" aria-hidden="true"></span>'}<span class="sd-label${counter?' sd-count-label':''}">${content}</span>${arrow}</a>`;
 };
 const categoryRows=drawerGroups.map(group=>{
  const label=`<span class="sd-label" data-no-translate data-drawer-ar="${esc(group.name)}" data-drawer-en="${esc(group.english)}">${esc(language==='en'?group.english:group.name)}</span>`;
  if(group.direct)return `<li><a class="sd-row" href="/category.php?slug=${encodeURIComponent(group.slug)}">${icon('phone')}${label}${arrow}</a></li>`;
  const category=categories.find(c=>c.slug===group.slug);
  const models=categories.filter(c=>c.parent_id===category?.id&&c.slug!=='apple-iphone-duo'&&catalog.some(p=>p.categories?.includes(c.slug)));
  const children=models.map(model=>`<li>${row('/category.php?slug='+encodeURIComponent(model.slug),model.name)}</li>`).join('');
  return `<li><details class="sd-category"><summary class="sd-row">${icon('phone')}${label}${expandIcon}</summary><ul class="sd-models">${children}</ul></details></li>`;
 }).join('');
 const drawerLogo=`<img class="sd-brand-logo" src="/images/drawer/barq-logo.webp" width="640" height="162" alt="${language==='en'?'Barq Store':'متجر برق'}" data-no-translate>`;
 drawer.addClass('store-drawer').html(`<div class="drawer-overlay" aria-hidden="true"></div><div class="drawer-panel" role="dialog" aria-modal="true" aria-label="القائمة" tabindex="-1"><div class="drawer-header"><form class="sd-language" action="/language" method="post"><input type="hidden" name="language" value="${language==='en'?'ar':'en'}"><input type="hidden" name="return" value="/"><button type="submit" aria-label="${language==='en'?'Switch to Arabic':'Switch to English'}">${icon('language')}<span class="sd-language-label" lang="en" dir="ltr" data-no-translate>${language==='en'?'Arabic':'English'}</span></button></form>${drawerLogo}<button type="button" class="drawer-close" aria-label="إغلاق"><span aria-hidden="true">×</span></button></div><div class="drawer-body"><nav class="sd-account" aria-label="خيارات الحساب">${row('/login.php?redirect='+encodeURIComponent(returnTo),'ادخل لحسابك أو سجل الآن','account','sd-signin')}${row('/cart.php','السلة','cart','sd-cart','cart')}${row('/favorites.php','المفضلة','heart','','favorites')}${row('/contact.php','الدعم الفني','support')}</nav><h2 class="sd-heading">التصنيفات</h2><ul class="sd-categories">${categoryRows}</ul></div></div>`);
 const accountIcon=overviewIcon('user','sd-account-icon');
 const signIn=drawer.find('.sd-signin').attr('data-sd-greeting','');
 if(account){
  signIn.replaceWith(`<button type="button" class="sd-row sd-signin sd-account-trigger" data-sd-greeting aria-expanded="false" aria-controls="sd-account-panel">${accountIcon}<span class="sd-label">${accountGreeting(account,esc)}</span>${arrow}</button>`);
  drawer.find('.drawer-panel').append(`<div id="sd-account-panel" class="sd-account-panel" inert>
   <button type="button" class="sd-row sd-account-back">${overviewIcon('next','sd-account-icon')}<span class="sd-label" data-copy-ar="عودة" data-copy-en="Back">عودة</span></button>
   <a class="sd-row" href="/account.php?lang=${language==='en'?'en':'ar'}">${accountIcon}<span class="sd-label" data-copy-ar="حسابي" data-copy-en="My account">حسابي</span></a>
   <button type="button" class="sd-row sd-account-logout">${overviewIcon('logout','sd-account-icon')}<span class="sd-label" data-copy-ar="تسجيل الخروج" data-copy-en="Sign out">تسجيل الخروج</span></button>
  </div>`);
 }
 $('head').append('<link rel="stylesheet" href="/store-drawer.css"><script src="/js/store-drawer.js" defer></script>');
}
