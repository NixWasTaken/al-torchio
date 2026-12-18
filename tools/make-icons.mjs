// Builds the icons from the restaurant's own logo (src/data/brand.json, see make-brand.py):
//   favicon.svg + favicon-32.png: the logo's opening "alT" in white on an olive disc, strokes
//     slightly thickened so the handwriting survives at tab size;
//   apple-touch-icon.png (180): the whole "alTorchio" on an olive square (the phone rounds it).
// The Open Graph cards are made by make-og.mjs.
// Usage: node tools/make-icons.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(import.meta.dirname, '..');
const brand = JSON.parse(readFileSync(resolve(root, 'src/data/brand.json'), 'utf8'));
const OLIVE = brand.colors.olive;
const r = (n) => +n.toFixed(3);

// scale and centre logo shapes (bbox in the logo's own units) into a 64×64 box
function fit(paths, [x, y, w, h], pad, stroke = 0) {
  const s = (64 - 2 * pad) / Math.max(w, h);
  const tx = 32 - (x + w / 2) * s, ty = 32 - (y + h / 2) * s;
  const st = stroke ? ` stroke="#fff" stroke-width="${stroke}" stroke-linejoin="round"` : '';
  return `<g fill="#fff"${st} transform="translate(${r(tx)} ${r(ty)}) scale(${r(s)})">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>`;
}

// mark shapes: 0 i-dot, 1 "orchi", 2 the T, 3 "al", 4 accent
const alT = fit([brand.mark[2], brand.mark[3]], [124.4, 292.5, 233, 138.5], 7, 4);
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${OLIVE}"/>${alT}</svg>`;
writeFileSync(resolve(root, 'public/favicon.svg'), favicon);

const whole = fit(brand.mark, [124.4, 292.5, 345.7, 138.5], 5, 1.5);
const touch = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${OLIVE}"/>${whole}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [size, file, svg] of [[32, 'favicon-32.png', favicon], [180, 'apple-touch-icon.png', touch]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('viewBox="0 0 64 64"', `viewBox="0 0 64 64" width="${size}" height="${size}" style="display:block"`)}</body></html>`);
  await page.screenshot({ path: resolve(root, 'public', file), omitBackground: true });
}
await browser.close();
console.log('icons done');
