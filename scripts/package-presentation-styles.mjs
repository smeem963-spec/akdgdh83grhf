// Generate immutable source assets from public snapshots, without changing them.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {brotliDecompressSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as cheerio from 'cheerio';
import {mirrorCss} from '../netlify/server/css-mirror.mjs';
const routes=JSON.parse(readFileSync('content/routes.json','utf8')),hashes=new Set();
mkdirSync('public/presentation-css',{recursive:true});
for(const file of new Set(Object.values(routes))){
 const $=cheerio.load(brotliDecompressSync(readFileSync('content/pages/'+file)).toString());
 $('style:not([id])').each((_,node)=>{
  const css=($(node).html()||'').replace(/@font-face\s*\{[^}]*duCo_WHeadline16_Bd[^}]*\}/g,'').replace(/\.main-header::before\s*\{[^{}]*\}/g,'');
  // Relative URLs retain their document-relative semantics in inline fallback.
  if(css.length<2048||/@import/i.test(css)||/url\(\s*["']?(?!\/|https?:|data:|#)[^\s"')]/i.test(css))return;
  const hash=createHash('sha256').update(css).digest('hex').slice(0,24);
  if(hashes.has(hash))return;hashes.add(hash);
  writeFileSync('public/presentation-css/'+hash+'-ar.css',css);
  writeFileSync('public/presentation-css/'+hash+'-en.css',mirrorCss(css));
 });
}
writeFileSync('content/presentation-styles.mjs','// Generated immutable presentation asset hashes.\nexport default '+JSON.stringify([...hashes])+';\n');
console.log('Packaged '+hashes.size+' stylesheet pairs.');
