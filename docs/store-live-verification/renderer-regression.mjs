// Targeted regression for the stylesheet removal reproduced on the live domain.
// Does not start a server, build the project or write packaged content.
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { renderFavorites } from '../../netlify/server/favorites.mjs';
import { localizePage } from '../../netlify/server/localization.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const routes = JSON.parse(fs.readFileSync(path.join(root, 'content/routes.json')));
const snapshot = zlib.brotliDecompressSync(fs.readFileSync(path.join(root, 'content/pages', routes['favorites.php']))).toString();
for (const language of ['ar', 'en']) {
 const $ = load(snapshot);
 const original = $('style').filter((_, node) => $(node).text().includes('.favorites-bottom-nav__icon svg')).text();
 assert(original.includes('width:30px'));
 renderFavorites($, [], {}, String, () => '');
 assert($('style').text().includes(original), 'Favorites renderer removed the navigation stylesheet');
 const output = load(localizePage($, language, '/favorites.php'));
 const stylesheet = output('link[href*="b3b3dda7867b204688330c90-"]');
 assert.equal(stylesheet.length, 2, 'Localized navigation stylesheets must survive extraction');
 assert.equal(output('body style,body link[rel="stylesheet"]').length, 0,
  'Body styles bypass navigation readiness and can expose unstyled icons');
 assert.equal(output('head link[href*="b3b3dda7867b204688330c90-"]').length, 2,
  'Both favorites language stylesheets must be staged before body replacement');
 const active = stylesheet.filter((_, node) => output(node).attr('media') === 'all').attr('href');
 assert(active.includes('-' + language + '.css'));
 const css = fs.readFileSync(path.join(root, 'public', active.split('?')[0]), 'utf8');
 assert(css.includes('.favorites-bottom-nav__icon svg'));
 assert(css.includes('width:30px'));
 assert.equal(output('.favorites-bottom-nav').length, 1);
 assert.equal(output('.fav-dialog[open]').length, 0);
 assert.equal(output('.fav-card').length, 0);
 assert.equal(output('#favoritesEmpty[hidden]').length, 0);
 console.log(language + ': navigation CSS survived rendering and localization; empty state and closed dialog retained');
}
