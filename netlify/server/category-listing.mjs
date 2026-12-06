import catalog from '../../content/catalog.mjs';
import copy from '../../content/i18n/catalog.mjs';
import identifiers from '../../content/jarir-identifiers.mjs';
import { detailValue, specificationFields, specificationRecord } from './product-detail-data.mjs';
import { normalizeCopy } from './translation-source.mjs';

const byId=new Map(catalog.map(product=>[String(product.id),product]));
const unindexed=catalog.filter(product=>!product.categories.length);
const modelPattern=/\b(iPhone\s+(?:Duo|\d+(?:\s+(?:Pro\s+Max|Pro|Plus|Air))?)|Galaxy\s+S\d+\s+Ultra)\b/i;
const capacityPattern=/\b(\d+)\s*(GB|TB)\b/i;
const capacityInGb=value=>{
 const [,amount,unit]=capacityPattern.exec(value);
 return Number(amount)*(unit.toUpperCase()==='TB'?1000:1);
};
const modelName=product=>copy[product.id]?.name.en.match(modelPattern)?.[0];
const technical=specificationFields.filter(({key})=>['ptyp','jarir_scsz','opsy','cote','nesu','sity','scty','port','chme'].includes(key));
const fields=[
 {key:'brand',ar:'العلامة التجارية',en:'Brand'}, {key:'model',ar:'الموديل',en:'Model'},
 {key:'color',ar:'اللون',en:'Color'}, {key:'capacity',ar:'السعة التخزينية',en:'Storage capacity'},
 ...technical
];
const sorts=[['newest','الأحدث','Newest'],['price_asc','السعر من الأقل إلى الأعلى','Price: low to high'],['price_desc','السعر من الأعلى إلى الأقل','Price: high to low']];
const icons={
 grid:'<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>',
 list:'<rect x="2" y="2" width="12" height="12" rx="1"/><path d="M5 5h.25m2.25 0H11M5 8h.25m2.25 0H11m-6 3h.25m2.25 0H11"/>',
 photo:'<rect x="2" y="2" width="12" height="8" rx="1"/><rect x="2" y="12" width="12" height="2" rx=".5"/>',
 sort:'<path d="M5 14V2L2 5m3-3 3 3m3-3v12l-3-3m3 3 3-3"/>',
 filter:'<path d="M2 2h12v1l-4.5 5v4l-3 2V8L2 3z"/>',
 close:'<path stroke-width="1.3" d="m4 4 8 8m0-8-8 8"/>'
};
const icon=(key,attributes='')=>`<svg ${attributes} aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const text=($,ar,en)=>$('<span></span>').attr({'data-copy-ar':ar,'data-copy-en':en}).text(ar);
const sortKey=value=>sorts.some(([key])=>key===value)?value:'newest';

function productValues(product){
 const bilingual=copy[product.id],name=bilingual?.name.en||'',model=modelName(product);
 const identity=identifiers[product.slug];
 const verified=identity?.productName===product.name?identity:null;
 const details=specificationRecord(product)?.values;
 const capacity=capacityPattern.exec(verified?.capacity||name);
 const color=verified?.color||name.split(capacityPattern)[3]?.replace(/^[\s،,–-]+|[.\s]+$/g,'');
 const arabicColor=bilingual?.details.ar.split(' · ')[1]||normalizeCopy(product.name)
  .split(/\d+[.\s]*(?:جيجا|تيرا)[.\s]*(?:بايت)?/)[1]?.replace(/^[.\s،,–-]+|[.\s]+$/g,'');
 const brand=verified?.company||(model?.startsWith('iPhone')?'Apple':model?.startsWith('Galaxy')?'Samsung':'');
 return {
  brand:brand&&[brand==='Apple'?'آبل':brand==='Samsung'?'سامسونج':brand,brand],
  model:model&&[model,model],
  color:color&&[detailValue(details,'jarir_colo')||(!/إصدار|نسخة/.test(arabicColor||'')&&arabicColor)||color,color],
  capacity:capacity&&[`${capacity[1]} ${capacity[2].toUpperCase()==='TB'?'تيرا بايت':'جيجا بايت'}`,`${capacity[1]} ${capacity[2].toUpperCase()}`],
  ...Object.fromEntries(technical.map(({key})=>[key,detailValue(details,key)?[details[key],details[key]]:null]))
 };
}

function createDialogs($,listing,groups,min,max){
 const toolbar=$(`<nav class="cl-toolbar" aria-label="أدوات عرض المنتجات" hidden>
   <button type="button" data-cl-view>${icon('grid','data-view-icon="grid" hidden')}${icon('list','data-view-icon="list"')}${icon('photo','data-view-icon="photo" hidden')}<span data-cl-view-label></span></button>
   <button type="button" data-cl-open="cl-sort" aria-haspopup="dialog">${icon('sort')}</button>
   <button type="button" data-cl-open="cl-filter" aria-haspopup="dialog">${icon('filter')}</button>
  </nav>`);
 toolbar.find('[data-cl-open="cl-sort"]').append(text($,'ترتيب','Sort'));
 toolbar.find('[data-cl-open="cl-filter"]').append(text($,'تصفية','Filter'));
 const sort=$('<dialog id="cl-sort" class="cl-dialog cl-sort" aria-labelledby="cl-sort-title"><header class="cl-dialog-head"><h2 id="cl-sort-title"></h2></header><fieldset class="cl-sorts"></fieldset></dialog>');
 sort.find('h2').append(text($,'ترتيب المنتجات','Sort products'));
 for(const [value,ar,en] of sorts){
  sort.find('fieldset').append($('<label></label>').append(text($,ar,en),$('<input type="radio" name="cl-sort-choice">').val(value)));
 }
 const filter=$('<dialog id="cl-filter" class="cl-dialog cl-filter" aria-labelledby="cl-filter-title"><form class="cl-filter-form" novalidate><header class="cl-dialog-head"><h2 id="cl-filter-title"></h2></header><div class="cl-filter-body"></div><footer class="cl-filter-footer"><button class="cl-reset" type="button" data-cl-reset></button><button class="cl-apply" type="submit"><span></span> <bdi data-cl-count aria-live="polite"></bdi></button></footer></form></dialog>');
 filter.find('h2').append(text($,'تصفية النتائج','Filter results'));
 filter.find('.cl-reset').append(text($,'مسح الكل','Clear all'));
 filter.find('.cl-apply > span').replaceWith(text($,'عرض النتائج','Show results'));
 for(const dialog of [sort,filter]){
  dialog.find('.cl-dialog-head').append($(`<button type="button" class="cl-close" data-cl-close aria-label="إغلاق">${icon('close')}</button>`));
 }
 const body=filter.find('.cl-filter-body');
 const price=$('<details class="cl-field cl-price" open><summary></summary><div class="cl-price-fields"></div></details>');
 price.find('summary').append(text($,'السعر','Price'));
 if(min!==max){
  const sliders=$('<div class="cl-sliders" dir="rtl" data-no-translate></div>');
  const amounts=$('<div class="cl-amounts"></div>');
  for(const [bound,label,english,priceValue] of [['min','الحد الأدنى','Minimum price',min],['max','الحد الأعلى','Maximum price',max]]){
   sliders.append($('<input type="range" step="1">').attr({min,max,value:priceValue,'data-cl-range':bound,'aria-label':label}));
   amounts.append($('<label></label>').append(text($,label,english),$('<input type="text" inputmode="numeric" autocomplete="off" dir="ltr">').attr({value:priceValue,'data-cl-amount':bound})));
  }
  price.find('.cl-price-fields').append(sliders,amounts);
 }else price.find('.cl-price-fields').append($('<bdi></bdi>').text(min));
 body.append(price);
 for(const {key,ar,en} of fields){
  const options=groups.get(key);
  if(!options?.size||(technical.some(field=>field.key===key)&&options.size<2))continue;
  const group=$('<details class="cl-field"><summary></summary><div class="cl-options"></div></details>');
  group.find('summary').append(text($,ar,en));
  const ordered=[...options];
  if(key==='capacity')ordered.sort(([left],[right])=>capacityInGb(left)-capacityInGb(right));
  else if(key!=='color')ordered.sort((left,right)=>left[1][1].localeCompare(right[1][1],'en',{numeric:true}));
  for(const [value,labels] of ordered){
   group.find('.cl-options').append($('<label></label>').append($('<input type="checkbox">').attr('data-cl-facet',key).val(value),text($,...labels)));
  }
  body.append(group);
 }
 listing.before(toolbar);
 listing.after(sort,filter);
}

export function addCategoryListCardCopy($){
 $('[data-category-listing] > .products-grid > .store-product-card').each((_,node)=>{
  const card=$(node), details=card.find('.store-card-details').first();
  if(details.length){
   const detailText=details.children('.store-card-spec-text');
   const arabic=detailText.attr('data-copy-ar')||details.text();
   const english=detailText.attr('data-copy-en')||arabic;
   const badge=$('<span></span>').append(text($,arabic,english).addClass('store-card-spec-text'));
   details.after($('<span class="cl-card-specs"></span>').append(badge));
  }
  const footer=card.children('.product-footer');
  for(const [selector,arabic,english] of [
   ['.store-card-compare','مقارنة','Compare'],
   ['.product-wishlist','المفضلة','Wishlist'],
   ['.cart-fab','أضف للسلة','Add to cart']
  ])footer.children(selector).append(text($,arabic,english).addClass('cl-card-action-label').attr('aria-hidden','true'));
 });
}

export function renderCategoryListing($,requestedSort){
 const listing=$('.category-page').first(),grid=listing.children('.products-grid');
 if(!grid.length)return;
 const title=listing.find('.products-section-header h2').text().trim();
 const expected=Number(listing.find('.result-count').text().match(/\d+/)?.[0]);
 const cards=grid.children('.product-card');
 const products=cards.toArray().map(node=>byId.get($(node).find('.cart-fab').attr('data-product-id'))).filter(Boolean);
 listing.attr('data-category-listing','').removeAttr('style');
 listing.children('.products-section-header,.category-toolbar,.pagination-nav').remove();
 $('head').append('<link rel="stylesheet" href="/category-listing.css">');
 if(!products.length)return;
 if(expected>products.length){
  const models=new Set(products.map(modelName).filter(Boolean));
  const missing=unindexed.filter(product=>models.has(modelName(product)));
  if(products.length+missing.length===expected){
   for(const product of missing)grid.append(product.card);
  }
 }
 const groups=new Map(fields.map(({key})=>[key,new Map()]));
 const prices=[];
 grid.children('.product-card').each((_,node)=>{
  const card=$(node),product=byId.get(card.find('.cart-fab').attr('data-product-id'));
  if(!product)return;
  const values={};
  for(const [key,labels] of Object.entries(productValues(product))){
   if(!labels||!labels[1])continue;
   const value=normalizeCopy(labels[1]).toLowerCase();
   values[key]=value;
   if(!groups.get(key).has(value))groups.get(key).set(value,labels);
  }
  prices.push(product.price);
  card.attr({'data-cl-id':product.id,'data-cl-price':product.price,'data-cl-facets':JSON.stringify(values)});
 });
 const min=Math.floor(Math.min(...prices)),max=Math.ceil(Math.max(...prices));
 listing.attr({'aria-label':title,'data-cl-min':min,'data-cl-max':max,'data-cl-sort':sortKey(requestedSort)});
 const empty=$('<div class="cl-empty" hidden><p></p><button type="button" class="cl-reset" data-cl-reset></button></div>');
 empty.find('p').append(text($,'لا توجد منتجات مطابقة.','No matching products.'));
 empty.find('button').append(text($,'مسح التصفية','Clear filters'));
 listing.append(empty);
 createDialogs($,listing,groups,min,max);
 $('head').append('<script src="/js/category-listing.js" defer></script>');
}
