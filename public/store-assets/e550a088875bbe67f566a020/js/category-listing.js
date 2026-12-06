window.storePage.register(scope=>{
 const listing=document.querySelector('[data-category-listing][data-cl-min]');
 if(!listing)return;
 const grid=listing.querySelector('.products-grid');
 const toolbar=document.querySelector('.cl-toolbar');
 const sortDialog=document.getElementById('cl-sort');
 const filterDialog=document.getElementById('cl-filter');
 const form=filterDialog.querySelector('.cl-filter-form');
 const count=form.querySelector('[data-cl-count]');
 const empty=listing.querySelector('.cl-empty');
 const viewButton=toolbar.querySelector('[data-cl-view]');
 const viewLabel=viewButton.querySelector('[data-cl-view-label]');
 const viewIcons=[...viewButton.querySelectorAll('[data-view-icon]')];
 const sortChoices=[...sortDialog.querySelectorAll('input[type=radio]')];
 const facetInputs=[...form.querySelectorAll('[data-cl-facet]')];
 const rangeInputs=[...form.querySelectorAll('[data-cl-range]')];
 const amountInputs=[...form.querySelectorAll('[data-cl-amount]')];
 const track=form.querySelector('.cl-sliders');
 const minimum=Number(listing.dataset.clMin),maximum=Number(listing.dataset.clMax);
 const products=[...grid.querySelectorAll('[data-cl-id]')].map(node=>({
  node,id:Number(node.dataset.clId),price:Number(node.dataset.clPrice),facets:JSON.parse(node.dataset.clFacets)
 }));
 const views=['grid','list','photo'];
 const viewNames={grid:['عرض كشبكة','Grid view'],list:['عرض كقائمة','List view'],photo:['عرض كصور','Photo view']};
 const saved=history.state?.storeCategoryListing;
 const emptyFilter=()=>({min:minimum,max:maximum,facets:{}});
 const clampPrice=value=>Math.max(minimum,Math.min(maximum,Math.round(value)));
 let view=views.includes(saved?.view)?saved.view:'grid';
 let sort=sortChoices.some(input=>input.value===saved?.sort)?saved.sort:listing.dataset.clSort;
 let applied=saved?.filter?{...saved.filter,min:clampPrice(saved.filter.min),max:clampPrice(saved.filter.max)}:emptyFilter();
 let draft=applied,opener,scrollFrame;
 const locale=()=>document.documentElement.lang==='en'?'en':'ar';
 const format=new Intl.NumberFormat('en',{maximumFractionDigits:2});

 function remember(){
  history.replaceState({...history.state,storeCategoryListing:{view,sort,filter:applied}},'');
 }
 function queueToolbar(){
  if(scrollFrame)return;
  scrollFrame=scope.requestAnimationFrame(()=>{
   scrollFrame=0;
   const offset=window.scrollY;
   const root=document.documentElement;
   const visible=offset>40||(offset>0&&offset>root.scrollHeight-root.clientHeight-1);
   if(toolbar.hidden===visible)toolbar.hidden=!visible;
  });
 }
 function displayView(){
  listing.dataset.clView=view;
  const next=views[(views.indexOf(view)+1)%views.length];
  const english=locale()==='en',index=english?1:0;
  viewIcons.forEach(icon=>{icon.hidden=icon.dataset.viewIcon!==next;});
  viewLabel.textContent=viewNames[next][index];
  viewButton.setAttribute('aria-label',`${viewNames[view][index]} — ${english?'Switch to':'التبديل إلى'} ${viewNames[next][index]}`);
  toolbar.setAttribute('aria-label',english?'Product display tools':'أدوات عرض المنتجات');
  if(track)track.dir=english?'ltr':'rtl';
  rangeInputs.forEach((input,bound)=>input.setAttribute('aria-label',english?['Minimum price','Maximum price'][bound]:['الحد الأدنى','الحد الأعلى'][bound]));
  queueToolbar();
 }
 function sortProducts(){
  const ordered=[...products].sort((left,right)=>{
   if(sort==='price_asc')return left.price-right.price||right.id-left.id;
   if(sort==='price_desc')return right.price-left.price||right.id-left.id;
   return right.id-left.id;
  });
  let cursor=grid.firstElementChild;
  for(const {node} of ordered){
   if(node===cursor)cursor=cursor.nextElementSibling;
   else if(grid.moveBefore)grid.moveBefore(node,cursor);
   else grid.insertBefore(node,cursor);
  }
 }
 function matches(product,filter){
  return product.price>=filter.min&&product.price<=filter.max&&Object.entries(filter.facets)
   .every(([key,values])=>values.includes(product.facets[key]));
 }
 function applyFilter(){
  let remaining=0;
  products.forEach(product=>{
   const visible=matches(product,applied);
   product.node.hidden=!visible;
   if(visible)remaining++;
  });
  empty.hidden=remaining>0;
  toolbar.toggleAttribute('data-cl-filtered',applied.min!==minimum||applied.max!==maximum||Object.keys(applied.facets).length>0);
  queueToolbar();
 }
 function updateDraft(){
  const total=products.reduce((number,product)=>number+Number(matches(product,draft)),0);
  count.textContent=`(${format.format(total)})`;
  if(track){
   track.style.setProperty('--cl-low',`${(draft.min-minimum)/(maximum-minimum)*100}%`);
   track.style.setProperty('--cl-high',`${(draft.max-minimum)/(maximum-minimum)*100}%`);
   track.toggleAttribute('data-cl-at-max',draft.min===maximum);
  }
 }
 function syncPriceFields(except){
  for(const field of [...rangeInputs,...amountInputs]){
   if(field!==except)field.value=draft[field.dataset.clRange||field.dataset.clAmount];
  }
 }
 function fillFilter(){
  draft={...applied,facets:{...applied.facets}};
  for(const input of facetInputs)input.checked=!!draft.facets[input.dataset.clFacet]?.includes(input.value);
  syncPriceFields();
  updateDraft();
 }
 function changeBound(input,bound,editing=false){
  if(input.dataset.clAmount){
   const digits=input.value.split(/[.,٫]/,1)[0]
    .replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)&15)).replace(/[^0-9]/g,'');
   if(input.value!==digits)input.value=digits;
  }
  const value=input.value===''?draft[bound]:clampPrice(Number(input.value));
  draft[bound]=bound==='min'?Math.min(draft.max,value):Math.max(draft.min,value);
  syncPriceFields(editing?input:null);
  updateDraft();
 }
 function closeDialog(dialog){
  dialog.close();
  if(opener?.isConnected&&!toolbar.hidden)opener.focus({preventScroll:true});
 }

 displayView();
 sortProducts();
 applyFilter();
 scope.listenWindow('scroll',queueToolbar,{passive:true});
 scope.listenWindow('resize',queueToolbar,{passive:true});
 scope.listenWindow('store:language-change',displayView);
 scope.listen(viewButton,'click',()=>{
  view=views[(views.indexOf(view)+1)%views.length];
  displayView();
  remember();
 });
 scope.listen(toolbar,'click',event=>{
  const button=event.target.closest('[data-cl-open]');
  if(!button)return;
  opener=button;
  const dialog=button.dataset.clOpen===sortDialog.id?sortDialog:filterDialog;
  if(dialog===sortDialog)sortChoices.forEach(input=>{input.checked=input.value===sort;});
  else fillFilter();
  dialog.showModal();
 });
 for(const dialog of [sortDialog,filterDialog]){
  scope.onSuspend(()=>{if(dialog.open)dialog.close();});
  scope.listen(dialog,'click',event=>{
   if(event.target===dialog||event.target.closest('[data-cl-close]'))closeDialog(dialog);
  });
 }
 scope.listen(sortDialog,'change',event=>{
  if(!sortChoices.includes(event.target))return;
  sort=event.target.value;
  closeDialog(sortDialog);
  sortProducts();
  remember();
 });
 scope.listen(form,'input',event=>{
  const input=event.target;
  if(input.dataset.clRange)changeBound(input,input.dataset.clRange);
  else if(input.dataset.clAmount)changeBound(input,input.dataset.clAmount,true);
  else if(input.dataset.clFacet){
   const key=input.dataset.clFacet;
   const values=facetInputs.filter(option=>option.dataset.clFacet===key&&option.checked).map(option=>option.value);
   if(values.length)draft.facets[key]=values;
   else delete draft.facets[key];
   updateDraft();
  }
 });
 scope.listen(form,'change',event=>{
  if(event.target.dataset.clAmount)changeBound(event.target,event.target.dataset.clAmount);
 });
 scope.listen(form,'click',event=>{
  if(!event.target.closest('[data-cl-reset]'))return;
  draft=emptyFilter();
  for(const input of facetInputs)input.checked=false;
  syncPriceFields();
  updateDraft();
 });
 scope.listen(form,'submit',event=>{
  event.preventDefault();
  for(const input of amountInputs)changeBound(input,input.dataset.clAmount);
  applied=draft;
  closeDialog(filterDialog);
  applyFilter();
  remember();
 });
 scope.listen(empty,'click',event=>{
  if(!event.target.closest('[data-cl-reset]'))return;
  applied=emptyFilter();
  applyFilter();
  remember();
 });
});
