// One-time import of public presentation and catalog; never used to proxy customer requests.
import * as cheerio from 'cheerio';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { brotliCompressSync } from 'node:zlib';
const origin='https://mayasr-ksa.com/';
const pages=new Map(), assets=new Set(), products=new Map(), failures=[];
const allowed=new Set(['index.php','category.php','product.php','special.php','cart.php','checkout.php','account.php','login.php','register.php','forgot-password.php','orders.php','addresses.php','contact.php','trusted.php','returns-policy.php','privacy-policy.php','payments.php','favorites.php','installments/index.php','search.php']);
function key(u){return u.pathname.replace(/^\//,'')+(u.search||'')}
function link(raw,base){try{return new URL(raw,base)}catch{return null}}
function asset(raw,base){const u=link(raw,base);if(u?.origin===new URL(origin).origin && /\.(png|jpe?g|webp|svg|gif|ico|css|js|woff2?|ttf)(?:$|\?)/i.test(u.href)){u.search='';assets.add(u.href)}}
function inspect(html,url){
 const $=cheerio.load(html);
 $('[src],link[rel="stylesheet"]').each((_,e)=>asset($(e).attr('src')||$(e).attr('href'),url));
 for(const m of html.matchAll(/(?:images|assets|fonts)\/[\w\-./\u0080-\uffff ]+\.(?:png|jpg|jpeg|svg|webp|ttf|woff2)/g))asset(m[0],url);
 $('.product-card').each((_,e)=>{const c=$(e),b=c.find('[data-product-id]').first();const id=b.attr('data-product-id');if(!id)return;const section=c.closest('section');const cu=section.find('h2 a').attr('href');
 products.set(id,{...products.get(id),id:Number(id),slug:b.attr('data-product-slug')||'',name:b.attr('data-product-name')||c.find('.product-title').text(),image:b.attr('data-product-image'),price:Number((b.attr('data-product-price-amount')||c.find('.current-price').text()).replace(/[^\d.]/g,'')),variants:JSON.parse(b.attr('data-product-variants')||'[]'),category:cu?new URL(cu,origin).searchParams.get('slug'):new URL(url).searchParams.get('slug'),card:$.html(c)});
 });
 $('[href],[data-product-url]').each((_,e)=>{const u=link($(e).attr('data-product-url')||$(e).attr('href'),url);if(u?.origin!==new URL(origin).origin||!allowed.has(u.pathname.slice(1)))return;u.hash='';if(['category.php','product.php'].includes(u.pathname.slice(1))){const slug=u.searchParams.get('slug'),id=u.searchParams.get('id');u.search='';if(slug)u.searchParams.set('slug',slug);else if(id)u.searchParams.set('id',id);}else if(!['special.php'].includes(u.pathname.slice(1)))u.search='';const k=key(u);if(!pages.has(k))pages.set(k,{url:u.href});});
}
const home=await readFile('/tmp/mayasr-reference.html','utf8');pages.set('index.php',{url:origin+'index.php',html:home});inspect(home,origin);
for(const p of allowed){if(!['product.php','category.php'].includes(p)&&!pages.has(p))pages.set(p,{url:origin+p});}
let count=0;
while([...pages.values()].some(p=>!p.done)){
 const batch=[...pages.entries()].filter(([,p])=>!p.done).slice(0,14);
 await Promise.all(batch.map(async([k,p])=>{p.done=true;try{if(!p.html){const r=await fetch(p.url,{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error(r.status);p.html=await r.text();}inspect(p.html,p.url);count++;}catch(e){failures.push({page:k,error:String(e)});pages.delete(k);}}));
 if(count%70<14)process.stdout.write(`Imported ${count} public pages\n`);
}
// Remove reference analytics and runtime integrations; retain visual markup and interaction code.
for(const[k,p]of pages){const $=cheerio.load(p.html);
 $('script').each((_,e)=>{const s=$(e);if(/tiktok|ttq\.|fbq\(|googletagmanager|google-analytics|EAuthSealApi/.test(s.text()+' '+s.attr('src')))s.remove();});
 $('meta[property^="og:image"],meta[name="twitter:image"]').remove();
 $('meta[property="og:url"]').attr('content','https://identical-online-store.netlify.app/');
 $('meta[name="viewport"]').attr('content','width=device-width, initial-scale=1');
 $('link[href*="fonts.googleapis.com/css"]').remove();
 $('head').append('<meta name="siteName" content="ميسر للتسويق الالكتروني"><meta name="siteDescription" content="أقساط ميسّرة وراحة أكثر — الأصلي يدوم"><link rel="stylesheet" href="/store.css"><script src="/js/store.js" defer></script>');
 $('[href],[src],[action]').each((_,e)=>{for(const a of ['href','src','action']){const v=$(e).attr(a);if(v?.startsWith(origin))$(e).attr(a,'/'+v.slice(origin.length));}});
 let html=$.html().replaceAll("'Cairo'","'Tajawal'").replaceAll('"Cairo"','"Tajawal"');
 const name=createHash('sha256').update(k).digest('hex').slice(0,24)+'.html.br';await writeFile('content/pages/'+name,brotliCompressSync(Buffer.from(html)));p.file=name;delete p.html;
}
await writeFile('content/routes.json',JSON.stringify(Object.fromEntries([...pages].map(([k,p])=>[k,p.file]))));
await writeFile('content/catalog.json',JSON.stringify([...products.values()]));
await writeFile('content/import-report.json',JSON.stringify({pages:pages.size,products:products.size,failures},null,2));
const queue=[...assets];let downloaded=0;
async function download(url){const u=new URL(url);const path='public'+decodeURIComponent(u.pathname);try{const r=await fetch(url,{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error(r.status);const b=Buffer.from(await r.arrayBuffer());await mkdir(path.slice(0,path.lastIndexOf('/')),{recursive:true});await writeFile(path,b);downloaded++;if(/\.css$/.test(path)){for(const m of b.toString().matchAll(/url\(['"]?([^'"\)]+)/g)){const a=link(m[1],url);if(a?.origin===u.origin&&!assets.has(a.href)){assets.add(a.href);queue.push(a.href);}}}}catch(e){failures.push({asset:u.pathname,error:String(e)})}}
while(queue.length){await Promise.all(queue.splice(0,20).map(download));if(downloaded%200<20)process.stdout.write(`Saved ${downloaded} assets\n`);}
await writeFile('content/import-report.json',JSON.stringify({pages:pages.size,products:products.size,assets:downloaded,failures},null,2));
console.log(`Complete: ${pages.size} pages, ${products.size} products, ${downloaded} assets, ${failures.length} unavailable resources.`);
