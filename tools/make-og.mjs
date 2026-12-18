// Builds the Open Graph cards public/og/og-{it,en,de}.jpg in the restaurant's own look (the menu
// cover): olive, contour lines in the corners, the handwritten logo in white, one line per language.
// Usage: node tools/make-og.mjs   (needs src/data/brand.json and public/brand/, see make-brand.py)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = resolve(import.meta.dirname, '..');
const brand = JSON.parse(readFileSync(resolve(root, 'src/data/brand.json'), 'utf8'));
const b64 = (f, type) => `data:${type};base64,` + readFileSync(resolve(root, f)).toString('base64');
const font = b64('public/fonts/inter-latin-500-normal.woff2', 'font/woff2');
const left = b64('public/brand/contour-left.webp', 'image/webp');
const right = b64('public/brand/contour-right.webp', 'image/webp');
const logo = `<svg viewBox="${brand.lockupViewBox}" fill="#fff">${[...brand.mark, ...brand.tagline].map((d) => `<path d="${d}"/>`).join('')}</svg>`;
const lines = { it: 'Pizzeria e ristorante a Strigno · Valsugana', en: 'Pizzeria and restaurant in Strigno · Valsugana', de: 'Pizzeria und Restaurant in Strigno · Valsugana' };

mkdirSync(resolve(root, 'public/og'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, line] of Object.entries(lines)) {
  await page.setContent(`<html><head><style>
    @font-face{font-family:IN;src:url(${font})}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:${brand.colors.olive};color:#fff}
    .cl{position:absolute;left:0;top:0;width:250px;opacity:.28}
    .cr{position:absolute;right:0;top:0;width:262px;opacity:.28}
    svg{position:absolute;left:50%;top:128px;width:700px;transform:translateX(-50%)}
    .line,.addr{position:absolute;left:0;right:0;text-align:center;font:500 17px/1 IN;letter-spacing:.14em;text-transform:uppercase;color:#1f1c12}
    .line{top:58px}.addr{bottom:52px;font-size:14px}
    </style></head><body><img class="cl" src="${left}"><img class="cr" src="${right}"><div class="line">${line}</div>${logo}<div class="addr">Via G. Marconi 11 · 38059 Strigno (TN)</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(root, `public/og/og-${lang}.jpg`), type: 'jpeg', quality: 86 });
}
await browser.close();
console.log('og done');
