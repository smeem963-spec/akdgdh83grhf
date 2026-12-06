import '../../public/js/store-brand.js';

export const storeBrand=globalThis.storeBrand;
export const storeOrigin=process.env.DEPLOY_PRIME_URL||process.env.URL||'https://identical-store-copy.netlify.app';

export function brandImportedDocument($){
 const replace=storeBrand.replaceLegacyCopy;
 $('img[src="images/logomoyasar.png"],img[src="/images/logomoyasar.png"]').attr('src',storeBrand.image(216));
 $('body,body *:not(script,style,textarea),title').contents().each((_,node)=>{
  if(node.type==='text')node.data=replace(node.data);
 });
 $('[alt],[title],[aria-label],[placeholder],[data-original-title],[data-copy-ar],[data-copy-en]').each((_,node)=>{
  const el=$(node);
  for(const attr of ['alt','title','aria-label','placeholder','data-original-title','data-copy-ar','data-copy-en']){
   if(el.attr(attr)!==undefined)el.attr(attr,replace(el.attr(attr)));
  }
 });
 $('meta[name="description"],meta[name="keywords"],meta[name="siteName"],meta[property="og:description"],meta[name="twitter:description"]').each((_,node)=>{
  const el=$(node);if(el.attr('content'))el.attr('content',replace(el.attr('content')));
 });
}

const themeColor='#FFFFFF';

export function storeManifest(language){
 const name=storeBrand.names[language];
 return {id:'/',name,short_name:name,lang:language,dir:language==='en'?'ltr':'rtl',
  start_url:`/?lang=${language}`,scope:'/',display:'browser',theme_color:themeColor,
  icons:[192,512].map(size=>({src:storeBrand.image(size),sizes:`${size}x${size}`,type:'image/png'}))};
}

export function brandStoreHead($,language){
 const head=$('head');
 head.find('meta[name="theme-color" i]').remove();
 head.append($('<meta>').attr({name:'theme-color',content:themeColor}));
 const name=storeBrand.names[language];
 const title=head.find('title').first();
 if(!title.length)head.append($('<title>').text(name));
 else if(!title.text().includes(name))title.text(`${title.text()} | ${name}`);
 head.find('link[rel~="icon"],link[rel^="apple-touch-icon"],link[rel="mask-icon"],link[rel="manifest"]').remove();
 for(const [rel,href] of [['icon',storeBrand.image(64)],['apple-touch-icon',storeBrand.image(180)],['manifest',`/manifest.webmanifest?lang=${language}`]]){
  const link=$('<link>').attr({rel,href});
  if(rel==='icon')link.attr({type:'image/png',sizes:'64x64'});
  head.append(link);
 }
 function meta(attribute,field,content){
  head.find(`meta[${attribute}="${field}"]`).remove();
  head.append($('<meta>').attr({[attribute]:field,content}));
 }
 meta('property','og:site_name',name);
 meta('name','application-name',name);
 meta('name','apple-mobile-web-app-title',name);
 head.find('meta[name="siteName"]').attr('content',name);
 if(head.find('meta[property="og:type"][content="product"]').length)return;
 if(!head.find('meta[property="og:type"]').length)meta('property','og:type','website');
 const image=new URL(storeBrand.image(600),storeOrigin).href;
 head.find('meta[property^="og:image"],meta[name^="twitter:image"],meta[property^="twitter:image"]').remove();
 for(const [field,content] of Object.entries({title:title.text()||name,image,'image:type':'image/png','image:width':'600','image:height':'600','image:alt':name,locale:language==='en'?'en_US':'ar_SA'})){
  meta('property',`og:${field}`,content);
 }
 for(const [field,content] of Object.entries({title:title.text()||name,image,'image:alt':name,card:'summary'}))meta('name',`twitter:${field}`,content);
}
