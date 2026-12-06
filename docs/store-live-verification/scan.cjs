// Public-domain rendering coverage, not a test of every control on every page.
const { chromium, devices } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const origin = 'https://identical-online-store.netlify.app';
const routes = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'content/routes.json'))));
const result = { started: new Date().toISOString(), origin, device: 'Chromium Pixel 7 emulation', rows: [], pageErrorCount: 0, consoleErrorCount: 0, failedResponses: [], failedRequests: [] };
const save = () => fs.writeFileSync(path.join(__dirname, 'pages.json'), JSON.stringify(result, null, 2));
(async () => {
 const browser = await chromium.launch({ args: ['--no-sandbox'] });
 const context = await browser.newContext(devices['Pixel 7']);
 const page = await context.newPage();
 page.on('pageerror', () => result.pageErrorCount++);
 page.on('console', m => { if (m.type() === 'error') result.consoleErrorCount++; });
 page.on('response', r => { if (r.status() >= 400) result.failedResponses.push({ route: result.current, path: new URL(r.url()).pathname, status: r.status() }); });
 page.on('requestfailed', r => result.failedRequests.push({ route: result.current, path: new URL(r.url()).pathname, reason: r.failure()?.errorText }));
 try {
  for (const route of routes) {
   result.current = route;
   const start = Date.now();
   try {
    const response = await page.goto(origin + '/' + route, { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(150);
    const row = await page.evaluate(() => ({ finalPath: location.pathname, release: document.documentElement.dataset.storeRelease, navigation: document.documentElement.dataset.storeNavigation, title: document.title, unstyledFavoriteIcons: [...document.querySelectorAll('.favorites-bottom-nav__icon svg')].filter(n => n.getBoundingClientRect().width > 64).length, navigationNotice: !!document.querySelector('#storeNavigationError'), openDialogs: document.querySelectorAll('dialog[open]').length, brokenLoadedImages: [...document.images].filter(n => n.complete && n.currentSrc && !n.naturalWidth).length }));
    result.rows.push({ route, status: response.status(), elapsedMs: Date.now() - start, ...row });
    if (response.status() === 429) { result.stopped = 'Rate limited; no retry burst'; break; }
   } catch (e) { result.rows.push({ route, error: e.name }); result.stopped = 'Navigation failed; preserve failure for diagnosis'; break; }
   save();
   if (result.rows.length % 20 === 0) console.log('Rendered ' + result.rows.length + '/' + routes.length);
   await page.waitForTimeout(650);
  }
 } finally {
  result.finished = new Date().toISOString(); delete result.current; save(); await browser.close();
 }
})().catch(e => { result.harnessFailure = e.name; save(); process.exitCode = 1; });
