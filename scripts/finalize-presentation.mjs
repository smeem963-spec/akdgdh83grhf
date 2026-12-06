import {readFileSync,writeFileSync} from 'node:fs';
import {brotliCompressSync,brotliDecompressSync} from 'node:zlib';
import * as cheerio from 'cheerio';
const routes=JSON.parse(readFileSync('content/routes.json'));
for(const[k,f]of Object.entries(routes)){
 let h=brotliDecompressSync(readFileSync('content/pages/'+f)).toString();
 h=h.replace(/font-family\s*:\s*([^;}]+)/g,(m,family)=>/Font Awesome|inherit/i.test(family)?m:"font-family:'Tajawal',sans-serif");
 h=h.replace(/localStorage\.getItem\(/g,'window.storeStorage.getItem(').replace(/localStorage\.setItem\(/g,'window.storeStorage.setItem(').replace(/localStorage\.removeItem\(/g,'window.storeStorage.removeItem(');
 const $=cheerio.load(h);
 // Synchronous bootstrap allows the original address/favorites UI to consume server-hydrated preferences.
 $('head').prepend('<script src="/js/persistence.js"></script>');
 $('head').append('<script src="/js/auth.js" type="module"></script>');
 $('input[name*="csrf"],input[name*="token"]').remove();
 $('script').each((_,e)=>{const t=$(e).text();if(t.includes('window.__protectImg'))$(e).remove()});
 // The source uses a single-page grid for categories and independent carousels on the homepage.
 if(k.startsWith('category.php'))$('head').append('<link rel="stylesheet" href="/catalog.css">');
 if(k==='forgot-password.php')$('head').append('<meta name="auth-recovery-page" content="true">');
 writeFileSync('content/pages/'+f,brotliCompressSync(Buffer.from($.html())));
}
let js=readFileSync('public/js/main.js','utf8');
js=js.replace(/localStorage\.getItem\(/g,'window.storeStorage.getItem(').replace(/localStorage\.setItem\(/g,'window.storeStorage.setItem(');
// Initial rendering must not write back a stale copy of preferences.
js=js.replace('        saveFavorites(favorites);','        updateFavoritesBadges(favorites);');
// A failed cart mutation must never produce a success toast.
js=js.replaceAll('.then(r => r.json())',".then(async r => {const d=await r.json();if(!r.ok)throw new Error(d.error||'تعذر إكمال العملية');return d})");
writeFileSync('public/js/main.js',js);
let css=readFileSync('public/installments/assets/style.css','utf8').replaceAll('Cairo','Tajawal');writeFileSync('public/installments/assets/style.css',css);
