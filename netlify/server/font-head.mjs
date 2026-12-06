import assets from '../../content/presentation-assets.mjs';
import * as release from '../../content/presentation-release.mjs';

export const fontStylesheet=assets['/fonts/tajawal.css']||'/fonts/tajawal.css';
const fontPreloads = ['tajawal-0', 'tajawal-1', 'tajawal-2'].map(name => `<link rel="preload" href="/fonts/${name}-v1.woff2" as="font" type="font/woff2" crossorigin>`).join('');
export const externalFontHead = `${fontPreloads}<link rel="stylesheet" href="${fontStylesheet}">`;
export const fontHead = release.fontFaces ? `${fontPreloads}<style data-store-font-faces>${release.fontFaces}</style>` : externalFontHead;
