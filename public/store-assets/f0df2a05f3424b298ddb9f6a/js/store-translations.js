/* Shared, deterministic presentation translations. Never translate IDs, submitted values or customer input. */
(() => {
 const normalize=s=>String(s??'').normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
 const resolve=globalThis.storeBrand.resolveCopy;
 const copy={...Object.fromEntries(Object.entries(globalThis.storeDictionary||{}).map(([ar,en])=>[resolve(ar),resolve(en)])),
  'تعيين كافتراضي':'Set as default',
  'ابحث عن موقعك':'Search for your location',
  'اختياري، 4 أحرف و4 أرقام':'Optional, 4 letters and 4 digits',
  'تعذر حفظ العنوان. حاول مرة أخرى.':'Could not save the address. Please try again.',
  'العنوان المختصر يتكون من أربعة أحرف وأربعة أرقام.':'The short address must contain four letters and four digits.',
  'يمكن حفظ 20 عنوانا كحد أقصى.':'You can save up to 20 addresses.'
 };
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const keys=Object.keys(copy).filter(k=>/[\u0621-\u064a]/.test(k)).sort((a,b)=>b.length-a.length);
 let phrases;
 const phrasePattern=()=>phrases??=(keys.length?new RegExp('(?<![\\u0621-\\u064a])(?:'+keys.map(escape).join('|')+')(?![\\u0621-\\u064a])','gu'):null);
 const cache=new Map();
 function translate(value){
  const raw=String(value??'');if(!/[\u0621-\u064a\u0660-\u0669\u06f0-\u06f9\u060c\u061b\u061f]/.test(raw))return raw;
  if(cache.has(raw))return cache.get(raw);
  const s=normalize(raw).replace(/[٠-٩۰-۹]/g,digit=>String(digit.charCodeAt(0)-(digit<='٩'?0x0660:0x06f0)));let out=copy[s];
  if(out===undefined){
   let m;
   if((m=s.match(/^قبل (\d+) يوم$/)))out=m[1]+(m[1]==='1'?' day ago':' days ago');
   else if((m=s.match(/^عميل (\d+)$/)))out='Customer '+m[1];
   else if((m=s.match(/^(\d+) شهر(?:ا)?$/)))out=m[1]+' months';
   else if((m=s.match(/^عدد المنتجات:\s*(\d+)$/)))out='Products: '+m[1];
   else if((m=s.match(/^\((\d+)\) تقييم$/)))out='('+m[1]+') reviews';
   else if((m=s.match(/^(\d+) منتج$/)))out=m[1]+(m[1]==='1'?' product':' products');
   else if((m=s.match(/^عرض (\d+)$/)))out='View '+m[1];
   else if((m=s.match(/^الطلب (.+)$/)))out='Order '+m[1];
   else if(s==='مجموع المنتجات (')out='Products (';
   else if(s==='نتائج البحث (')out='Search results (';
   else {const pattern=phrasePattern();out=pattern?s.replace(pattern,key=>copy[key]):s;}
  }
  // Keep layout whitespace surrounding individual text nodes.
  const result=raw.match(/^\s*/)[0]+out.replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?')+raw.match(/\s*$/)[0];
  if(cache.size>=2048)cache.clear();cache.set(raw,result);
  return result;
 }
 // Localized artwork uses the same reversible mapping on first paint and mutations.
 function imageSource(source,language){
  const english=language==='en';
  // Match the pathname as lazy loaders and CDN URLs can append query/hash data.
  const match=String(source).match(/^([^?#]*)([?#].*)?$/);
  if(!match)return source;
  let path=match[1];
  if(/(?:^|\/)images\/sliders\/\d+_\d+(?:-en)?(?:-w\d+)?\.(?:png|webp)$/.test(path))path=path.replace(/(?:-en)?(-w\d+)?\.(png|webp)$/,(_,width,format)=>`${english?'-en':''}${width||''}.${format}`);
  if(/(?:^|\/)images\/category-placeholder(?:-en)?\.svg$/.test(path))path=path.replace(/(?:-en)?\.svg$/,english?'-en.svg':'.svg');
  if(path!==match[1])return path+(match[2]||'');
  return source;
 }
 globalThis.storeI18n=Object.freeze({translate,normalize,imageSource,ready:globalThis.storeTranslationReady===true});
})();
