// Builds favicon.svg (glyphs as paths), favicon-32.png and apple-touch-icon.png.
// The Open Graph cards are made by make-og.mjs.
// Usage: node tools/make-icons.mjs
import * as fontkit from 'fontkit';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync } from 'node:fs';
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

await browser.close();
console.log('icons done');
