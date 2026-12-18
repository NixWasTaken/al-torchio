// Builds favicon.svg (glyphs as paths), favicon-32.png, apple-touch-icon.png and og/og-{it,en,de}.jpg.
// Usage: node tools/make-icons.mjs
import * as fontkit from 'fontkit';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const font = fontkit.openSync(resolve(root, 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff'));
const run = font.layout('at');
let x = 0; const parts = [];
for (let i = 0; i < run.glyphs.length; i++) {
  const g = run.glyphs[i];
  parts.push(g.path.translate(x, 0).toSVG());
  x += run.positions[i].xAdvance;
}
const upm = font.unitsPerEm, w = x, s = 30 / upm;       // glyph box → 64-unit icon
const d = parts.join(' ');
// glyphs are y-up: flip, scale and centre in a 64×64 circle
const tx = 32 - (w * s) / 2, ty = 32 + (font.xHeight * s) / 2;
const g = `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(5)} ${(-s).toFixed(5)})"><path d="${d}"/></g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#3b1f1a"/><circle cx="32" cy="32" r="24" fill="none" stroke="#f6efdc" stroke-width="1.6"/><g fill="#f6efdc">${g}</g></svg>`;
writeFileSync(resolve(root, 'public/favicon.svg'), svg);

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [size, file] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png']]) {
  await page.setViewportSize({ width: size, height: size });
  const bg = file.startsWith('apple') ? `<rect width="64" height="64" fill="#3b1f1a"/>` : '';
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<circle cx="32" cy="32" r="31"', bg + '<circle cx="32" cy="32" r="31"').replace('viewBox="0 0 64 64"', `viewBox="0 0 64 64" width="${size}" height="${size}"`)}</body></html>`);
  await page.screenshot({ path: resolve(root, 'public', file), omitBackground: !file.startsWith('apple') });
}

// Open Graph cards: poster frame, mosto veil, the wordmark, one line per language
mkdirSync(resolve(root, 'public/og'), { recursive: true });
const poster = 'data:image/jpeg;base64,' + readFileSync(resolve(root, 'src/assets/img/hero-poster.jpg')).toString('base64');
const fontUrl = (f) => 'data:font/woff2;base64,' + readFileSync(resolve(root, 'public/fonts', f)).toString('base64');
const lines = { it: 'Pizzeria e ristorante a Strigno · Valsugana', en: 'Pizzeria and restaurant in Strigno · Valsugana', de: 'Pizzeria und Restaurant in Strigno · Valsugana' };
await page.setViewportSize({ width: 1200, height: 630 });
for (const [lang, line] of Object.entries(lines)) {
  await page.setContent(`<html><head><style>
    @font-face{font-family:IS;src:url(${fontUrl('instrument-serif-latin-400-normal.woff2')})}
    @font-face{font-family:IN;src:url(${fontUrl('inter-latin-500-normal.woff2')})}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#3b1f1a;color:#f6efdc}
    .bg{position:absolute;inset:0;background:url(${poster}) center 45%/cover;filter:saturate(.9)}
    .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(59,31,26,.55),rgba(59,31,26,.5) 45%,rgba(59,31,26,.9))}
    .mark{position:absolute;left:40px;right:40px;bottom:70px;font:400 212px/.82 IS;letter-spacing:-.02em;text-transform:uppercase;text-align:center;white-space:nowrap}
    .line{position:absolute;left:44px;top:40px;font:500 18px/1 IN;letter-spacing:.12em;text-transform:uppercase}
    .addr{position:absolute;left:44px;bottom:28px;font:500 14px/1 IN;letter-spacing:.12em;text-transform:uppercase;opacity:.85}
    </style></head><body><div class="bg"></div><div class="veil"></div><div class="line">${line}</div><div class="mark">Al Torchio</div><div class="addr">Via G. Marconi 11 · 38059 Strigno (TN)</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(root, `public/og/og-${lang}.jpg`), type: 'jpeg', quality: 84 });
}
await browser.close();
console.log('icons + og done');
