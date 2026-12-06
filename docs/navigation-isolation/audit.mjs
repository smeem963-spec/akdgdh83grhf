import {chromium,devices} from 'playwright';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
// Requires Playwright with Chromium, installed outside the storefront runtime.
const out=fileURLToPath(new URL('.',import.meta.url)).slice(0,-1);
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const report={date:new Date().toISOString(),origin:'https://identical-online-store.netlify.app',device:'Chromium, Pixel 7 emulation; not a physical phone',method:'Two isolated browser sessions against published HTML; native arm replaces only store-navigation.js with an empty script. No production configuration changes.',arms:[]};
try{
for(const mode of ['internal','native']){
 const context=await browser.newContext({...devices['Pixel 7'],recordVideo:{dir:out+'/recordings',size:{width:412,height:915}}});
 if(mode==='native')await context.route('**/js/store-navigation.js*',route=>route.fulfill({status:200,contentType:'application/javascript',body:'/* Navigation disabled only in this isolated browser session. */'}));
 const page=await context.newPage(),arm={mode,errors:[],badResponses:[],samples:[]};page.setDefaultTimeout(15000);report.arms.push(arm);
 page.on('pageerror',e=>arm.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)arm.badResponses.push({url:r.url(),status:r.status()});});
 await page.goto(report.origin,{waitUntil:'networkidle'});
 arm.release=await page.locator('html').getAttribute('data-store-release');
 const heart=page.locator('.product-wishlist');
 arm.heartCandidates=await heart.count();
 if(!arm.heartCandidates){arm.buttons=await page.locator('button').evaluateAll(ns=>ns.slice(0,40).map(n=>({class:n.className,data:n.outerHTML.slice(0,400)})));throw Error('Need heart selector');}
 await heart.first().click();
 await page.evaluate(async()=>{await window.storeStorage?.flush();});
 async function snapshot(label,before){
  const sample=await page.evaluate(()=>({url:location.href,timeOrigin:performance.timeOrigin,router:!!window.storeNavigation,release:document.documentElement.dataset.storeRelease,design:document.querySelector('[data-favorites-design]')?.dataset.favoritesDesign,cardCount:document.querySelectorAll('.fav-card').length,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,openDialogs:document.querySelectorAll('dialog[open]').length,oversizedSvg:[...document.querySelectorAll('svg')].filter(n=>{const r=n.getBoundingClientRect();return r.width>100&&r.height>100;}).length,images:[...document.querySelectorAll('.fav-card img')].map(n=>({src:n.getAttribute('src'),complete:n.complete,naturalWidth:n.naturalWidth})),priceColor:getComputedStyle(document.querySelector('.fav-price')||document.body).color,css:[...document.styleSheets].map(s=>s.href).filter(Boolean)}));
  sample.label=label;if(before)sample.fullDocumentLoad=sample.timeOrigin!==before;arm.samples.push(sample);
 }
 async function goFavorites(label){
  const before=await page.evaluate(()=>performance.timeOrigin);
  const link=page.locator('a[href*="favorites.php"]:visible').last();await link.click();
  await page.waitForURL(/favorites\.php/);await page.waitForLoadState('networkidle');await page.locator('.fav-card').first().waitFor();await snapshot(label,before);
 }
 await goFavorites('populated-first');
 await page.screenshot({path:`${out}/${mode}-arrival.png`,fullPage:true});
 await page.locator('.fav-card img').evaluateAll(ns=>Promise.all(ns.map(n=>n.decode().catch(()=>{}))));await snapshot('populated-images-ready');await page.screenshot({path:`${out}/${mode}-populated.png`,fullPage:true});
 await page.locator('[data-fav-action="note"]').first().click();await page.locator('dialog[open]').waitFor();await page.screenshot({path:`${out}/${mode}-note.png`,fullPage:true});await page.locator('.fav-dialog textarea').fill('ملاحظة اختبار التنقل');await page.locator('.fav-send').click();await page.locator('dialog[open]').waitFor({state:'detached'});arm.noteSaved=true;
 for(let i=0;i<3;i++){
  await page.locator('a[href="/"]:visible,a[href="index.php"]:visible,a[href="/index.php"]:visible').last().click();await page.waitForLoadState('networkidle');await goFavorites(`repeat-${i+1}`);
 }
 await page.locator('[data-fav-action="note"]').first().click();arm.notePreserved=await page.locator('.fav-dialog textarea').inputValue()==='ملاحظة اختبار التنقل';await page.locator('.fav-close').click();
 await page.locator('[data-fav-action="remove"]').first().click();await page.locator('.fav-card').waitFor({state:'detached'});await page.evaluate(async()=>{await window.storeStorage?.flush();});await snapshot('empty');await page.screenshot({path:`${out}/${mode}-empty.png`,fullPage:true});
 arm.cleanedUp=true;arm.completed=true;arm.video=await page.video().path();arm.video=arm.video.replace(out+'/','');await context.close();
}
}catch(e){report.failure=e.stack;}
finally{await writeFile(`${out}/comparison.json`,JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify({failure:report.failure,arms:report.arms.map(a=>({mode:a.mode,completed:a.completed,errors:a.errors,badResponses:a.badResponses,noteSaved:a.noteSaved,notePreserved:a.notePreserved,samples:a.samples.map(s=>({label:s.label,fullDocumentLoad:s.fullDocumentLoad,design:s.design,oversizedSvg:s.oversizedSvg}))}))}));
