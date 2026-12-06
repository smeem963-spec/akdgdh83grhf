// Run with Playwright available through NODE_PATH. Uses the public domain only.
// No response interception, local overlays, credentials, orders or payments.
const { chromium, devices } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const origin = 'https://identical-online-store.netlify.app';
const routes = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'content/routes.json'))));
const product = '/' + routes.find(r => r.startsWith('product.php?'));
const report = { started: new Date().toISOString(), origin, device: 'Chromium, Pixel 7 emulation; no physical phone; no throttling', interceptedResponses: false, steps: [], pageErrors: [], consoleErrorCount: 0, failedResponses: [], failedRequests: [], documentRequests: [], release: null, assets: [], timings: [] };
const save = () => fs.writeFileSync(path.join(__dirname, 'live.json'), JSON.stringify(report, null, 2));
(async () => {
 const browser = await chromium.launch({ args: ['--no-sandbox'] });
 const context = await browser.newContext({ ...devices['Pixel 7'], recordVideo: { dir: '/tmp/store-live-check/video', size: { width: 412, height: 915 } } });
 const page = await context.newPage();
 page.setDefaultTimeout(20000);
 page.on('pageerror', e => report.pageErrors.push({ name: e.name, message: e.message.slice(0, 400) }));
 page.on('console', m => { if (m.type() === 'error') report.consoleErrorCount++; });
 page.on('response', r => { if (r.status() >= 400) report.failedResponses.push({ path: new URL(r.url()).pathname, status: r.status() }); });
 page.on('requestfailed', r => report.failedRequests.push({ method: r.method(), path: new URL(r.url()).pathname, reason: r.failure()?.errorText }));
 page.on('request', r => { if (r.isNavigationRequest()) report.documentRequests.push(new URL(r.url()).pathname); });
 // Sample every rendered frame, including during navigation. This supplements
 // the continuous video; it cannot prove absence of every visual artifact.
 await context.addInitScript(() => {
  window.__liveFrames = { count: 0, overlays: [] };
  function frame() {
   const state = window.__liveFrames;
   state.count++;
   if (!window.__allowOverlay) {
    const visible = [...document.querySelectorAll('dialog[open],#storeNavigationError,#reviewModal,#reviewSuccessModal,#pdpLightbox,#catDrawer,#toast')].filter(n => {
     const c = getComputedStyle(n), r = n.getBoundingClientRect();
     return !n.hidden && c.display !== 'none' && c.visibility !== 'hidden' && Number(c.opacity) > 0 && r.width > 0 && r.height > 0;
    }).map(n => n.id || n.className);
    if (visible.length && state.overlays.length < 200) state.overlays.push({ frame: state.count, path: location.pathname, visible });
   }
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 });
 async function step(name, fn) {
  const start = Date.now();
  try { const detail = await fn(); report.steps.push({ name, passed: true, elapsedMs: Date.now() - start, detail }); }
  catch (e) { report.steps.push({ name, passed: false, error: e.message.slice(0, 600) }); throw e; }
  finally { save(); console.log(name + ': ' + report.steps.at(-1).passed); }
 }
 async function visit(url) {
  const start = Date.now();
  await page.evaluate(async url => { await window.storeNavigation.visit(url); if (document.querySelector('#storeNavigationError')) throw Error('Navigation notice'); }, url);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  report.timings.push({ path: new URL(url, origin).pathname, elapsedMs: Date.now() - start });
 }
 async function allow(value) { await page.evaluate(value => { window.__allowOverlay = value; }, value); }
 try {
  await step('Open actual customer domain', async () => {
   const response = await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 45000 });
   assert.equal(response.status(), 200);
   report.release = await page.locator('html').getAttribute('data-store-release');
   report.initialNavigation = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfbMs: n.responseStart, domContentLoadedMs: n.domContentLoadedEventEnd, loadMs: n.loadEventEnd }; });
   await page.screenshot({ path: path.join(__dirname, 'home.png') });
  });
  await step('Published browser assets match working source', async () => {
   for (const asset of ['/js/store-navigation.js','/js/store-page.js','/js/favorites.js','/js/persistence.js','/js/store.js','/js/category-motion.js','/js/main.js','/favorites.css']) {
    const response = await context.request.get(origin + asset);
    const hash = b => createHash('sha256').update(b).digest('hex');
    const same = response.status() === 200 && hash(await response.body()) === hash(fs.readFileSync(path.join(root, 'public', asset)));
    report.assets.push({ path: asset, status: response.status(), matches: same });
    assert(same, 'Published asset differs: ' + asset);
   }
  });
  await step('Empty favorites', async () => {
   await visit('/favorites.php');
   assert.equal(await page.locator('.fav-card').count(), 0);
   await page.locator('#favoritesEmpty').waitFor({ state: 'visible' });
   await page.screenshot({ path: path.join(__dirname, 'empty.png') });
  });
  await step('Favorite navigation icons retain their intended size', async () => {
   const icons = await page.locator('.favorites-bottom-nav__icon svg').evaluateAll(nodes => nodes.map(n => ({ width: n.getBoundingClientRect().width, height: n.getBoundingClientRect().height })));
   assert(icons.length > 0, 'Favorites bottom navigation is missing');
   assert(icons.every(r => r.width > 0 && r.width <= 32 && r.height <= 32), 'Unstyled oversized favorites navigation icons');
   return icons;
  });
  await step('Add favorite through product UI', async () => {
   await visit(product);
   await page.locator('.product-wishlist').first().click();
   await page.evaluate(() => window.storeStorage.flush());
   await visit('/favorites.php');
   assert.equal(await page.locator('.fav-card').count(), 1);
   await page.screenshot({ path: path.join(__dirname, 'favorites.png') });
  });
  async function note(value) {
   await allow(true);
   await page.locator('[data-fav-action=note]').click();
   await page.locator('.fav-dialog').waitFor({ state: 'visible' });
   await page.locator('#favNoteText').fill(value);
   if (value) await page.screenshot({ path: path.join(__dirname, 'note.png') });
   await page.locator('.fav-send').click();
   await page.locator('.fav-dialog').waitFor({ state: 'hidden' });
   await allow(true);
   await page.locator('[data-fav-action=note]').click();
   assert.equal(await page.locator('#favNoteText').inputValue(), value);
   await page.locator('.fav-close').click();
   await allow(false);
  }
  await step('Save and reopen favorite note', () => note('ملاحظة فحص الاستقرار'));
  await step('Edit note and persist across reload', async () => {
   await note('ملاحظة فحص معدلة');
   await page.reload({ waitUntil: 'networkidle' });
   await allow(true);
   await page.locator('[data-fav-action=note]').click();
   assert.equal(await page.locator('#favNoteText').inputValue(), 'ملاحظة فحص معدلة');
   await page.locator('.fav-close').click();
   await allow(false);
  });
  await step('Delete note by submitting empty field', () => note(''));
  await step('Add selected favorite quantity to cart', async () => {
   await page.locator('.fav-quantity select').selectOption('2');
   await page.locator('[data-fav-action=cart]').click();
   await page.locator('.fav-feedback').filter({ hasText: 'تمت الإضافة' }).waitFor();
   await visit('/cart.php');
   assert.equal((await page.locator('.cart-quantity-value').innerText()).trim(), '2');
   await page.locator('.cart-quantity-plus').click();
   await page.waitForFunction(() => document.querySelector('.cart-quantity-value')?.textContent === '3');
   await page.locator('.cart-quantity-less').click();
   await page.waitForFunction(() => document.querySelector('.cart-quantity-value')?.textContent === '2');
  });
  await step('Checkout opens and returns without order or payment', async () => {
   for (const group of await page.locator('.variant-pills').all()) {
    if (await group.locator('.pill.active').count() === 0) await group.locator('.pill').first().click();
   }
   await page.evaluate(() => window.storeCart.flush());
   await page.locator('.cart-checkout-button').click();
   await page.waitForURL('**/checkout.php**');
   await page.waitForLoadState('networkidle');
   assert(await page.locator('input').count() > 0);
   await page.screenshot({ path: path.join(__dirname, 'checkout.png') });
   await page.locator('.customer-checkout-back').click();
   await page.waitForURL('**/cart.php**');
   await page.waitForLoadState('networkidle');
  });
  await step('Repeated navigation, browser back and forward', async () => {
   await page.evaluate(() => { window.__liveDocumentMarker = 'retained'; });
   for (let i = 0; i < 5; i++) {
    await visit('/favorites.php'); await visit('/cart.php');
    await page.goBack();
    await page.waitForFunction(() => location.pathname === '/favorites.php' && !window.storeNavigation.pending);
    await page.goForward();
    await page.waitForFunction(() => location.pathname === '/cart.php' && !window.storeNavigation.pending);
    await visit('/'); await visit(product);
   }
   assert.equal(await page.evaluate(() => window.__liveDocumentMarker), 'retained');
  });
  await step('Search results and browser history', async () => {
   await visit('/'); await allow(true);
   await page.locator('a.sj-search').click();
   await page.locator('#ssQuery').fill('ايفون');
   await page.waitForFunction(() => !!document.querySelector('#ssResults .product-card'));
   await page.goBack(); await page.waitForFunction(() => document.querySelector('#ssPage').hidden);
   await page.goForward(); await page.waitForFunction(() => !document.querySelector('#ssPage').hidden);
   await page.locator('#ssBack').click(); await page.waitForFunction(() => document.querySelector('#ssPage').hidden);
   await allow(false);
  });
  await step('Rapid superseded navigation, last intent wins', async () => {
   for (let i = 0; i < 5; i++) {
    await page.evaluate(async product => { await Promise.all([window.storeNavigation.visit(product), window.storeNavigation.visit('/cart.php'), window.storeNavigation.visit('/favorites.php'), window.storeNavigation.visit('/')]); }, product);
    assert.equal(new URL(page.url()).pathname, '/');
    assert.equal(await page.locator('#storeNavigationError').count(), 0);
   }
  });
  await step('Remove favorite and verify empty state after reload', async () => {
   await visit('/favorites.php'); await page.locator('[data-fav-action=remove]').click();
   await page.waitForFunction(() => document.querySelectorAll('.fav-card').length === 0);
   await page.reload({ waitUntil: 'networkidle' });
   await page.locator('#favoritesEmpty').waitFor({ state: 'visible' });
   assert.equal(await page.locator('.fav-card').count(), 0);
  });
  report.frames = await page.evaluate(() => window.__liveFrames);
  await step('Account and login presentation', async () => {
   for (const route of ['/account.php','/login.php','/register.php','/forgot-password.php']) {
    const r = await page.goto(origin + route, { waitUntil: 'networkidle' });
    assert.equal(r.status(), 200);
    assert(await page.locator('input,button,a').count() > 0);
   }
   return 'Pages only; no real account credentials, registration or recovery email submitted';
  });
 } catch (e) { report.stoppedOnFailure = e.message.slice(0, 600); }
 finally {
  try {
   await page.evaluate(async () => {
    await window.storeStorage?.flush(); await window.storeCart?.flush();
    const cart = await (await fetch('/api/cart')).json();
    for (const id of Object.keys(cart.item_subtotals || {})) await fetch('/update_cart.php', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ id, qty: 0 }) });
    await fetch('/api/preferences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wishlist: [] }) });
   });
   report.isolatedVisitorCleaned = true;
  } catch { report.isolatedVisitorCleaned = false; }
  report.finished = new Date().toISOString();
  const video = page.video();
  await context.close(); await video.saveAs(path.join(__dirname, 'live.webm'));
  save(); await browser.close();
 }
})().catch(e => { report.harnessFailure = e.name; save(); process.exitCode = 1; });
