import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import * as cheerio from 'cheerio';
const routes=JSON.parse(readFileSync('content/routes.json'));
const catalog=JSON.parse(readFileSync('content/catalog.json'));
const byId=new Map(catalog.map(p=>[p.id,p]));
for(const p of catalog)p.categories=[];
for(const[k,f]of Object.entries(routes)){
 if(!k.startsWith('category.php?'))continue;
 const slug=new URL(k,'https://example.invalid/').searchParams.get('slug');
 const $=cheerio.load(brotliDecompressSync(readFileSync('content/pages/'+f)).toString());
 $('.product-card [data-product-id]').each((_,e)=>{const p=byId.get(Number($(e).attr('data-product-id')));if(p&&!p.categories.includes(slug))p.categories.push(slug)});
}
const home=brotliDecompressSync(readFileSync('content/pages/'+routes['index.php'])).toString();
const match=home.match(/window\.__categories\s*=\s*(\[[\s\S]*?\]);/);
const categories=match?JSON.parse(match[1]):[];
writeFileSync('content/categories.mjs','export default '+JSON.stringify(categories)+';\n');
writeFileSync('content/catalog.json',JSON.stringify(catalog));
