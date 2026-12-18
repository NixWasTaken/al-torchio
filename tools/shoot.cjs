// QA screenshots of the build: fold + filmstrip (viewport every half screen) + console errors.
// Usage: node tools/shoot.js http://127.0.0.1:4321/ .tmp/shots [widths=1440,390] [dsf=1]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [url, out, widthsArg = '1440,390', dsfArg = '1'] = process.argv.slice(2);
const SIZES = { 1440: [1440, 900], 1024: [1024, 768], 390: [390, 844] };

(async () => {
  const browser = await chromium.launch();
  for (const w of widthsArg.split(',').map(Number)) {
    const [vw, vh] = SIZES[w] || [w, 900];
    const mobile = w < 800;
    const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: Number(dsfArg), isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText || '')) errors.push('requestfailed: ' + r.url()); });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForSelector('.loader', { state: 'detached', timeout: 8000 }).catch(() => errors.push('loader did not leave'));
    await page.waitForTimeout(1500);
    const dir = path.join(out, String(w));
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, '000-fold.png') });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 1;
    for (let y = Math.round(vh * 0.5); y <= H - vh; y += Math.round(vh * 0.5)) {
      await page.evaluate((y) => window.scrollTo({ top: y - 120, behavior: 'instant' }), y);
      await page.waitForTimeout(60);
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(dir, `${String(i++).padStart(3, '0')}-y${y}.png`) });
    }
    fs.writeFileSync(path.join(dir, 'console.txt'), errors.join('\n'));
    console.log(w, 'frames', i, 'height', H, 'errors', errors.length);
    await ctx.close();
  }
  await browser.close();
})();
