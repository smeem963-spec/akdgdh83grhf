// Generate JavaScript modules so Netlify includes immutable presentation assets in the server bundle.
import {readFileSync,writeFileSync} from 'node:fs';
import {brotliDecompressSync} from 'node:zlib';
import * as cheerio from 'cheerio';
const routes=JSON.parse(readFileSync('content/routes.json'));
const pages=Object.fromEntries(Object.entries(routes).map(([k,f])=>[k,readFileSync('content/pages/'+f).toString('base64')]));
writeFileSync('content/snapshots.mjs','// Generated immutable public presentation. Regenerate with scripts/package-content.mjs.\nexport default '+JSON.stringify(pages)+';\n');
writeFileSync('content/catalog.mjs','// Generated immutable catalog imported from the public reference.\nexport default '+readFileSync('content/catalog.json','utf8')+';\n');
// Preserve the existing product rating distribution as public presentation data.
// Individual carousel comments are not a complete set of product ratings.
const ratings={};
for(const product of JSON.parse(readFileSync('content/catalog.json','utf8'))){
 const page=pages['product.php?slug='+encodeURIComponent(product.slug)];
 if(!page)continue;
 const $=cheerio.load(brotliDecompressSync(Buffer.from(page,'base64')).toString());
 const counts=$('.dist-row .dist-count').map((_,node)=>Number($(node).text().trim())).get();
 if(counts.length!==5||!counts.every(n=>Number.isInteger(n)&&n>=0))continue;
 const count=counts.reduce((total,n)=>total+n,0);
 if(!count)continue;
 ratings[product.id]={count,total:counts.reduce((total,n,index)=>total+n*(5-index),0)};
}
writeFileSync('content/product-ratings.mjs','// Generated from existing public product rating distributions by scripts/package-content.mjs.\nexport default '+JSON.stringify(ratings)+';\n');
// Keep reusable stylesheet assets in sync with immutable presentation snapshots.
await import('./package-presentation-styles.mjs');
