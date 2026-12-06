(() => {
 const t=value=>globalThis.storeI18n?.translate(value)??String(value);
 let language=document.documentElement.lang==='en'?'en':'ar';
 const skip='script,style,[data-no-translate],[data-customer-content],.saved-address-text,.saved-address-phone';
 const attributes=['alt','title','placeholder','aria-label','data-original-title'];
 const originals=new WeakMap(),dirs=new WeakMap(),styled=new WeakMap();
 const english=()=>language==='en';
 function value(node,key,current){
  let state=originals.get(node);if(!state){state={};originals.set(node,state);}
  let entry=state[key];
  // New controller output replaces the source; our own writes never do.
  if(!entry||current!==entry.output)entry=state[key]={source:current,output:current};
  entry.output=english()?t(entry.source):entry.source;
  return entry.output;
 }
 function text(node){
  if(!node.parentElement||node.parentElement.closest(skip+',textarea'))return;
  if(node.parentElement.hasAttribute('data-copy-ar'))return;
  const next=value(node,'text',node.data);if(next!==node.data)node.data=next;
 }
 function element(node){
  if(node.closest(skip))return;
  // Hydrate reversible copy on every insertion, including English search
  // fragments fetched after DOMContentLoaded, before translating their nodes.
  if(node.hasAttribute('data-i18n-text')||node.hasAttribute('data-i18n-attrs')){
   const texts=JSON.parse(node.dataset.i18nText||'{}');
   for(const [index,source] of Object.entries(texts)){const child=node.childNodes[index];if(child?.nodeType===3)originals.set(child,{text:{source,output:child.data}});}
   const state={};for(const [key,source] of Object.entries(JSON.parse(node.dataset.i18nAttrs||'{}')))state[key]={source,output:node.getAttribute(key)};
   if(Object.keys(state).length)originals.set(node,state);
   node.removeAttribute('data-i18n-text');node.removeAttribute('data-i18n-attrs');
  }
  if(node.hasAttribute('data-copy-ar')&&node.hasAttribute('data-copy-en')){
   const next=english()?node.dataset.copyEn:node.dataset.copyAr;
   if(node.textContent!==next)node.textContent=next;
  }
  if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.setAttribute('value',node.textContent);
  for(const name of [...attributes,...(node.matches('input[type=submit],input[type=button],input[type=reset]')?['value']:[])]){const old=node.getAttribute(name);if(old){const next=value(node,name,old);if(next!==old)node.setAttribute(name,next);}}
  if(node!==document.documentElement&&node.hasAttribute('dir')){
   if(!dirs.has(node))dirs.set(node,node.dataset.dirAr||node.getAttribute('dir'));
   const next=english()&&dirs.get(node)==='rtl'?'ltr':dirs.get(node);
   if(node.getAttribute('dir')!==next)node.setAttribute('dir',next);
  }
  if(node.dataset.styleAr!==undefined&&styled.get(node)!==language){
   styled.set(node,language);
   const ar=document.createElement('span').style,en=document.createElement('span').style;
   ar.cssText=node.dataset.styleAr;en.cssText=node.dataset.styleEn;
   for(const property of new Set([...Array.from({length:ar.length},(_,i)=>ar[i]),...Array.from({length:en.length},(_,i)=>en[i])]))if(ar.getPropertyValue(property)!==en.getPropertyValue(property)){
    const active=english()?en:ar,inactive=english()?ar:en;
    if(!active.getPropertyValue(property)&&inactive.getPropertyValue(property))node.style.removeProperty(property);
    else node.style.setProperty(property,active.getPropertyValue(property),active.getPropertyPriority(property));
   }
  }
  if(node.tagName==='IMG'){
   const src=node.getAttribute('src')||'';
   const next=globalThis.storeI18n.imageSource(src,language);
   if(next!==src)node.setAttribute('src',next);
   const srcset=node.getAttribute('srcset');
   if(srcset&&src.includes('images/sliders/')){
    const localized=srcset.replace(/[^\s,]+(?=\s+\d+w)/g,source=>globalThis.storeI18n.imageSource(source,language));
    if(localized!==srcset)node.setAttribute('srcset',localized);
   }
  }
 }
 function render(root){
  if(root.nodeType===3){text(root);return;}
  if(root.nodeType!==1&&root.nodeType!==9)return;
  if(root.nodeType===1){if(root.closest(skip))return;element(root);}
  // Snapshot the elements before changing textContent. Walking a live tree while
  // replacing copy can detach the walker's current node and truncate translation.
  const nodes=[...root.querySelectorAll('*')];
  for(const node of nodes){
   if(!node.isConnected||node.closest(skip))continue;
   element(node);
   for(const child of [...node.childNodes])if(child.nodeType===3)text(child);
  }
  if(root.nodeType===1)for(const child of [...root.childNodes])if(child.nodeType===3)text(child);
 }
 const observer=new MutationObserver(changes=>{
  // Disconnect while translating: do not enqueue our own text/attribute writes.
  observer.disconnect();
  const roots=new Set();
  for(const change of changes){if(change.type==='characterData')text(change.target);else if(change.type==='attributes')element(change.target);else for(const node of change.addedNodes)roots.add(node);}
  // A replaced body already contains the new nodes: translate each subtree once.
  for(const node of roots){
   if(!node.isConnected)continue;
   let parent=node.parentNode,covered=false;
   while(parent){if(roots.has(parent)){covered=true;break;}parent=parent.parentNode;}
   if(!covered)render(node);
  }
  observe();
 });
 function observe(){observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...attributes,'src','value']});}
 function apply(next){
  observer.disconnect();language=next;
  document.querySelectorAll('input,select,textarea').forEach(field=>{if(invalidMessages.has(field)){field.setCustomValidity('');invalidMessages.delete(field);}});
  document.documentElement.lang=next;document.documentElement.dir=english()?'ltr':'rtl';
  document.querySelectorAll('link[data-css-language]:not([data-store-staged])').forEach(link=>{link.media=link.dataset.cssLanguage===next?'all':'not all';});
  document.querySelectorAll('style[data-css-ar]').forEach(style=>{const css=english()?style.dataset.cssEn:style.dataset.cssAr;if(style.textContent!==css)style.textContent=css;});
  render(document);
  const brandName=globalThis.storeBrand.names[next];
  document.head.querySelectorAll('meta[property="og:site_name"],meta[name="siteName"],meta[name="application-name"],meta[name="apple-mobile-web-app-title"]').forEach(meta=>{meta.content=brandName;});
  const manifest=document.head.querySelector('link[rel="manifest"]');
  if(manifest)manifest.href=`/manifest.webmanifest?lang=${next}`;
  const locale=document.head.querySelector('meta[property="og:locale"]');
  if(locale)locale.content=english()?'en_US':'ar_SA';
  if(!document.head.querySelector('meta[property="og:type"][content="product"]')){
   document.head.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(meta=>{meta.content=document.title;});
   document.head.querySelectorAll('meta[property="og:image:alt"],meta[name="twitter:image:alt"]').forEach(meta=>{meta.content=brandName;});
  }
  document.querySelectorAll('[data-drawer-ar][data-drawer-en]').forEach(label=>{label.textContent=english()?label.dataset.drawerEn:label.dataset.drawerAr;});
  document.querySelectorAll('.sd-language').forEach(form=>{
   form.elements.language.value=english()?'ar':'en';
   form.querySelector('button').setAttribute('aria-label',english()?'Switch to Arabic':'Switch to English');
   const label=form.querySelector('.sd-language-label');
   if(label){label.textContent=english()?'Arabic':'English';label.lang='en';label.dir='ltr';}
  });
  observe();
  window.dispatchEvent(new Event('store:language-change'));
 }
 let saving=Promise.resolve(),switchRequest=0;
 function stylesheetReady(link){
  if(link.sheet)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const finish=error=>{clearTimeout(timer);link.removeEventListener('load',loaded);link.removeEventListener('error',failed);error?reject(error):resolve();};
   const loaded=()=>finish(),failed=()=>finish(Error('Stylesheet unavailable'));
   const timer=setTimeout(failed,6000);
   link.addEventListener('load',loaded,{once:true});
   link.addEventListener('error',failed,{once:true});
  });
 }
 async function set(next,{requireSave=false}={}){
  if(!['ar','en'].includes(next)||next==='en'&&!globalThis.storeI18n?.ready)return false;
  const persist=()=>{
   saving=saving.catch(()=>{}).then(async()=>{
    await window.storeProgress.request('/language',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({language:next}),keepalive:true},response=>{
     if(!response.ok)throw Error('Language preference was not saved');
    });
   });
   return saving;
  };
  const request=++switchRequest;
  // Keep the active layout intact until the alternate styles are available.
  // Switching media first exposes unstyled legacy dialog markup on slow networks.
  const styles=Promise.all([...document.querySelectorAll('link[data-css-language]:not([data-store-staged])')].filter(link=>link.dataset.cssLanguage===next).map(stylesheetReady)).then(()=>true,()=>false);
  if(requireSave){try{await persist();}catch{return false;}}
  const ready=await styles;
  if(request!==switchRequest)return false;
  if(!ready){
   if(!requireSave){try{await persist();}catch{window.dispatchEvent(new Event('store:language-save-error'));return false;}}
   const target=new URL(location.href);target.searchParams.set('lang',next);location.assign(target);return true;
  }
  apply(next);
  const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState({...history.state,storePageLanguage:next},'',url);
  // Ordered durable saves cannot race rapid toggles. No cart flush or navigation.
  if(!requireSave)persist().catch(()=>window.dispatchEvent(new Event('store:language-save-error')));
  return true;
 }
 function adopt(next){observer.disconnect();language=next;observe();}
 window.storeLanguage=Object.freeze({set,apply,adopt,get current(){return language;}});
 // Apply the current language to API redirects, navigation and map requests.
 const fetchOriginal=window.fetch.bind(window);
 window.fetch=(resource,options)=>{
  try{const url=new URL(resource instanceof Request?resource.url:String(resource),document.baseURI);
   if(url.origin===location.origin&&url.pathname!=='/language'&&!url.pathname.startsWith('/.netlify/')&&!/\.(?:js|css|svg|png|jpe?g|webp|ttf|woff2?)$/i.test(url.pathname)){if(!new Headers(options?.headers||(resource instanceof Request?resource.headers:undefined)).has('X-Store-Navigation'))url.searchParams.set('lang',language);}
   if(/photon|nominatim/.test(url.hostname)){url.searchParams.set('accept-language',language);if(/photon/.test(url.hostname))url.searchParams.set('lang',language);}
   if(url.href!==(resource instanceof Request?resource.url:new URL(String(resource),document.baseURI).href))resource=resource instanceof Request?new Request(url,resource):url;
  }catch{}
  return fetchOriginal(resource,options);
 };
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');if(!link)return;
  try{const url=new URL(link.href,location.href);if(url.origin===location.origin&&!link.getAttribute('href').startsWith('#')&&!/\.(?:svg|png|jpe?g|webp|pdf)$/i.test(url.pathname)){url.searchParams.set('lang',language);link.href=url;}}catch{}
 },true);
 document.addEventListener('submit',event=>{const form=event.target;if((form.method||'get').toLowerCase()!=='get')return;let field=form.querySelector('[name="lang"]');if(!field){field=document.createElement('input');field.type='hidden';field.name='lang';form.append(field);}field.value=language;},true);
 for(const name of ['alert','confirm','prompt']){const original=window[name].bind(window);window[name]=(message,...args)=>original(english()?t(message):message,...args);}
 // Native validation messages otherwise follow the browser's language instead of the store's language.
 const invalidMessages=new WeakSet();
 document.addEventListener('invalid',event=>{
  const field=event.target;if(!field.validity||!english())return;
  if(field.validity.customError&&!invalidMessages.has(field)){field.setCustomValidity(t(field.validationMessage));return;}
  const v=field.validity;
  const message=v.valueMissing?'Please complete this field.':v.typeMismatch?(field.type==='email'?'Please enter a valid email address.':'Please enter a valid value.'):v.tooShort?'Please enter at least '+field.minLength+' characters.':v.tooLong?'Please enter no more than '+field.maxLength+' characters.':v.rangeUnderflow?'Please enter a value of at least '+field.min+'.':v.rangeOverflow?'Please enter a value no greater than '+field.max+'.':v.patternMismatch?(field.name==='national_id'?'Enter a 10-digit Saudi identity number starting with 1 or 2.':/phone|mobile|whatsapp/.test(field.name)?'Enter a valid Saudi mobile number (05xxxxxxxx or +9665xxxxxxxx).':'Please use the requested format.'):'Please enter a valid value.';
  field.setCustomValidity(message);invalidMessages.add(field);
 },true);
 for(const name of ['input','change'])document.addEventListener(name,event=>{if(invalidMessages.has(event.target)){event.target.setCustomValidity('');invalidMessages.delete(event.target);}},true);

 document.addEventListener('DOMContentLoaded',()=>adopt(language),{once:true});
})();
