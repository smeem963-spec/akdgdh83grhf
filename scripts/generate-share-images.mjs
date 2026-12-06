import {execFile} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import catalog from '../content/catalog.mjs';

const run = promisify(execFile);
const publicDirectory = new URL('../public/', import.meta.url);
const output = new URL('images/share-products/', publicDirectory);
await mkdir(output, {recursive:true});

for (const product of catalog) {
 const source = fileURLToPath(new URL(product.image, publicDirectory));
 const target = fileURLToPath(new URL(`${product.id}.jpg`, output));
 await run('convert', [source+'[0]', '-auto-orient', '-colorspace', 'sRGB',
  '-resize', '300x300', '-background', 'white', '-alpha', 'remove', '-alpha', 'off',
  '-gravity', 'center', '-extent', '300x300', '-strip', '-sampling-factor', '4:2:0', '-quality', '78', target]);
}
