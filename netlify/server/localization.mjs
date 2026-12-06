import { createHash } from 'node:crypto';
import packagedStyles from '../../content/presentation-styles.mjs';
import presentationRelease from '../../content/presentation-release.mjs';
import presentationAssets from '../../content/presentation-assets.mjs';
import { mirrorCss } from './css-mirror.mjs';
import { gateHoverCss } from './hover-css.mjs';
export { mirrorCss } from './css-mirror.mjs';
import { prepareNavigation } from './navigation.mjs';
import { prepareMobileViewport } from './mobile-viewport.mjs';
import { renderStoreFooter } from './store-footer.mjs';
import { fontHead, fontStylesheet } from './font-head.mjs';
import { brandStoreHead } from './store-brand.mjs';
import { prepareStoreLoading } from './store-loading.mjs';
import * as cheerio from 'cheerio';
import '../../public/js/store-dictionary.js';
import '../../public/js/store-translations.js';
export const translate=globalThis.storeI18n.translate;
export const englishReady=globalThis.storeI18n.ready;
// A deployment is one presentation release, including tabs opened before publish.
// Generated from deployed presentation sources, independent of runtime env vars.
const presentationStyles=new Set(packagedStyles);
const untranslatedClasses=/(?:^|\s)saved-address-(?:text|phone)(?:\s|$)/;
const stylesheetPaths=new Set(['/store.css','/catalog.css','/store-header.css','/product-cards.css','/delivery-location.css','/installments/assets/style.css']);
const assetOrigin='https://store.invalid';
const immutableAsset=path=>presentationAssets[path];
export const storeProgressHead=`<style data-store-progress-critical>html body .main-header::before{content:none!important;display:none!important}</style><link rel="stylesheet" href="${immutableAsset('/store-progress.css')||'/store-progress.css'}"><script src="${immutableAsset('/js/store-progress.js')||'/js/store-progress.js'}"></script>`;
export function installStoreNotice($){
 const asset=path=>immutableAsset(path)||`${path}?v=${presentationRelease}`;
 $('head').prepend(`<link rel="stylesheet" href="${asset('/store-notice.css')}" data-store-notice-style><script src="${asset('/js/store-notice.js')}"></script>`);
}
export function applyStoreTheme($,dark){
 const href=immutableAsset('/store-theme.css')||`/store-theme.css?v=${presentationRelease}`;
 $('html').attr('data-store-theme',dark?'dark':'light');
 $('head').append($('<link rel="stylesheet">').attr('href',href));
}
export function localizePage(html,language,path,dark){
 const $=typeof html==='string'?cheerio.load(html):html,english=language==='en'&&englishReady;
 const base=new URL($('base').attr('href')||path,assetOrigin);
 // Remove both imported floating WhatsApp variants on every delivered page.
 $('.whatsapp-btn,#homeWhatsappButton,.sbc-float-btn--whatsapp').remove();
 $('.sbc-floating-actions').each((_,node)=>{if(!$(node).children().length)$(node).remove();});
 renderStoreFooter($,path);
 // Imported snapshots contain page styles inside body (including the complete
 // favorites bottom bar). Keep their cascade order, but deliver all presentation
 // styles in head so direct loads block first paint and navigation can await them.
 // Otherwise the new body exposes unstyled SVGs while its stylesheet loads.
 $('body style,body link[rel="stylesheet"]').each((_,node)=>$('head').append(node));
 $('link[href^="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/"]').attr('href','/vendor/fontawesome-6.4.0/css/all.min.css').removeAttr('integrity crossorigin');
 $('link[rel="dns-prefetch"][href*="cdnjs.cloudflare.com"],link[rel="preconnect"][href*="cdnjs.cloudflare.com"]').remove();
 $('head').append('<link rel="stylesheet" href="/store-prices.css">');
 $('html').attr('lang',english?'en':'ar').attr('dir',english?'ltr':'rtl');
 // Keep canonical Arabic DOM copy for reversible, in-place switching. Controllers and
 // submitted values continue to use the same nodes and canonical catalogue values.
 $('head').prepend('<script src="/js/store-brand.js"></script><script src="/js/store-dictionary.js?v=20261121-presentation-8"></script><script src="/js/store-translations.js?v=20261121-presentation-8"></script><script src="/js/store-language.js?v=20261121-presentation-8"></script>');
 // Retire the imported indicator in the delivered HTML, before any external CSS.
 // Also remove its mirrored copy so switching language cannot restore it.
 $('style').each((_,node)=>{
  const el=$(node);
  for(const attr of ['data-css-ar','data-css-en']){
   if(el.attr(attr)!==undefined)el.attr(attr,el.attr(attr).replace(/\.main-header::before\s*\{[^{}]*\}/g,''));
  }
  el.text((el.html()||'').replace(/\.main-header::before\s*\{[^{}]*\}/g,''));
 });
 $('head').prepend(storeProgressHead);
 // Refresh controllers alongside the dictionary to avoid mixed deploy versions.
 $('script[src="/js/product-cards.js"]').attr('src','/js/product-cards.js?v=20261121-presentation-8');
 if(!englishReady)$('.sd-language').remove();
 $('option:not([value])').each((_,e)=>$(e).attr('value',$(e).text()));
 $('[style]').each((_,e)=>{const style=$(e).attr('style');const mirrored=mirrorCss('x{'+style+'}').slice(2,-1);if(style!==mirrored)$(e).attr('data-style-ar',style).attr('data-style-en',mirrored);});
 $('style:not([data-store-bottom-navigation])').each((_,e)=>{
  const el=$(e),css=el.html()||'',hash=createHash('sha256').update(css).digest('hex').slice(0,24);
  if(!el.attr('id')&&presentationStyles.has(hash)){
   // Preserve stylesheet order and both language variants without repeating CSS
   // three times inside every personalised HTML response.
   el.replaceWith($('<link rel="stylesheet">').attr('href','/presentation-css/'+hash+'-ar.css').attr('data-css-language','ar').attr('media',english?'not all':'all'));
   $(`link[href="/presentation-css/${hash}-ar.css"]`).last().after($('<link rel="stylesheet">').attr('href','/presentation-css/'+hash+'-en.css').attr('data-css-language','en').attr('media',english?'all':'not all'));
  }else{
   const arabic=gateHoverCss(css),mirrored=gateHoverCss(mirrorCss(css));
   el.attr('data-css-ar',arabic).attr('data-css-en',mirrored).text(english?mirrored:arabic);
  }
 });
 $('link[rel="stylesheet"]').each((_,e)=>{
  const raw=$(e).attr('href');if(!raw)return;
  const stylesheetPath=new URL(raw,base).pathname;
  if(stylesheetPaths.has(stylesheetPath)){
   $(e).attr('data-css-language','ar').attr('media',english?'not all':'all');
   // The inactive language sheet is fetched when selected; preloading every
   // opposite-language stylesheet competes with first-visit images and fonts.
   $(e).after($('<link rel="stylesheet">').attr('href','/i18n-css'+stylesheetPath).attr('data-css-language','en').attr('media',english?'all':'not all'));
  }
 });
 ungroupSnapshotPrices($);
 localizeCopy($,english);
 brandStoreHead($,english?'en':'ar');
 $('head').append('<link rel="stylesheet" href="/store-language.css?v=20261121-presentation-8">');
 prepareNavigation($,path);
 prepareMobileViewport($);
 $(`link[href^="/fonts/tajawal"],link[href="${fontStylesheet}"],style[data-store-font-faces],script[src^="/js/store-fonts.js"]`).remove();
 $('html').removeClass('store-fonts-loading');
 $('head').prepend(fontHead);
 if(!/^\/(?:admin|api|payment)(?:\/|$)/.test(path))prepareStoreLoading($);
 versionPresentationAssets($,base);
 const versionImage=raw=>immutableAsset(raw.startsWith('/')?raw:`/${raw}`)||raw;
 $('img[src],link[as="image"][href]').each((_,node)=>{
  const image=$(node),attr=node.name==='img'?'src':'href';
  image.attr(attr,versionImage(image.attr(attr)));
  const srcsetAttr=node.name==='img'?'srcset':'imagesrcset',srcset=image.attr(srcsetAttr);
  if(srcset&&srcset.includes('images/sliders/'))image.attr(srcsetAttr,srcset.replace(/[^\s,]+(?=\s+\d+w)/g,versionImage));
 });
 if($('html').attr('data-store-navigation')==='1'){
  const hints=[];
  for(const path of ['/store.css','/store-header.css']){
   const asset=immutableAsset(english?`/i18n-css${path}`:path);
   if(asset&&$(`link[rel="stylesheet"][href="${asset}"]:not([media="not all"])`).length)hints.push(`<link rel="preload" as="style" href="${asset}">`);
  }
  const persistence=immutableAsset('/js/persistence.js');
  if(persistence&&$(`script[src="${persistence}"]`).length)hints.push(`<link rel="preload" as="script" href="${persistence}">`);
  const identity=immutableAsset('/js/identity.js'),auth=immutableAsset('/js/auth.js');
  if(identity&&auth&&$(`script[type="module"][src="${auth}"]`).length)hints.push(`<link rel="modulepreload" href="${identity}">`);
  $('head').prepend(hints.join(''));
 }
 applyStoreTheme($,dark);
 installStoreNotice($);
 const head=$('head');
 head.prepend(...['meta[charset]','meta[name="viewport"]','link[rel="preload"][as="font"]','link[rel="preload"][as="image"]','style[data-store-overlay-critical]'].flatMap(selector=>head.children(selector).toArray()));
 return $.html();
}

export function versionPresentationAssets($,base=assetOrigin){
 $('html').attr('data-store-release',presentationRelease);
 $('script[src],link[rel="stylesheet"][href],link[rel="preload"][as="style"][href]').each((_,node)=>{
  const el=$(node),attr=node.name==='script'?'src':'href',raw=el.attr(attr);
  const url=new URL(raw,base);
  if(url.origin!==assetOrigin||url.pathname.startsWith('/store-assets/'))return;
  const asset=immutableAsset(url.pathname);
  if(asset){el.attr(attr,asset);return;}
  if(!/^\/(?:presentation-css|vendor\/fontawesome-6\.4\.0)\//.test(url.pathname))url.searchParams.set('v',presentationRelease);
  el.attr(attr,url.pathname+url.search);
 });
}

// API card fragments need the same first-paint translation and reversible sources
// as complete pages; a browser observer is only a fallback for later mutations.
function localizeCopy($,english=true){
  const visit=node=>{
   const attributes=node.attribs||{};
   if(node.name==='script'||node.name==='style'||'data-no-translate' in attributes||'data-customer-content' in attributes||untranslatedClasses.test(attributes.class||''))return;
   const el=$(node),englishCopy=attributes['data-copy-en'];
   const explicit=attributes['data-copy-ar']!==undefined&&englishCopy!==undefined;
   if(english&&englishCopy!==undefined)el.text(englishCopy);
   const texts={};
   if(!explicit&&node.name!=='textarea')node.children?.forEach((child,index)=>{if(child.type==='text'){const next=translate(child.data);if(next!==child.data){texts[index]=child.data;if(english)child.data=next;}}});
   if(Object.keys(texts).length)el.attr('data-i18n-text',JSON.stringify(texts));
   const names=['alt','title','placeholder','aria-label','data-original-title'];
   if(node.name==='input'&&['submit','button','reset'].includes(attributes.type))names.push('value');
   const attrs={};for(const attr of names){const raw=attributes[attr];if(!raw)continue;const translated=translate(raw);if(translated!==raw){attrs[attr]=raw;if(english)el.attr(attr,translated);}}
   if(Object.keys(attrs).length)el.attr('data-i18n-attrs',JSON.stringify(attrs));
   if(english&&el.attr('data-style-en')!==undefined)el.attr('style',el.attr('data-style-en'));
   if(english&&el.attr('dir')==='rtl'&&!el.is('[data-no-translate]'))el.attr('data-dir-ar','rtl').attr('dir','ltr');
   if(english&&node.name==='img'&&el.attr('src'))el.attr('src',globalThis.storeI18n.imageSource(el.attr('src'),'en'));
   for(const child of node.children||[])if(child.type==='tag'||child.type==='script'||child.type==='style')visit(child);
  };
  for(const node of $.root().children().toArray())visit(node);
}
function ungroupSnapshotPrices($){
 $('.current-price,.current-price > span,.old-price,.old-price > span').contents().each((_,node)=>{
  if(node.type==='text')node.data=node.data.replace(/(?<=\d)[,٬](?=\d{3}\b)/g,'');
 });
}
export function localizeFragment(html,language){
 const english=language==='en'&&englishReady;
 if(!english&&!/\d[,٬]\d{3}/.test(html))return html;
 const $=cheerio.load(html,null,false);ungroupSnapshotPrices($);
 if(english)localizeCopy($);
 return $.html();
}
