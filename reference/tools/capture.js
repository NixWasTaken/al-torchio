// Reference capture: filmstrips, scroll videos, section crops, states. Analysis only.
// Usage: node capture.js https://cafetroebel.estrela.studio/ /home/user/reference
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL_ = process.argv[2];
const OUT = process.argv[3];
const dir = (d) => { const p = path.join(OUT, d); fs.mkdirSync(p, { recursive: true }); return p; };
const wait = (p, ms) => p.waitForTimeout(ms);
const toY = (p, y) => p.evaluate((y) => window.scrollTo({ top: y, left: 0, behavior: 'instant' }), y);
const log = (...a) => console.log(...a);

async function open(browser, w, h, mobile, dsf, video) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: mobile, hasTouch: mobile,
    recordVideo: video ? { dir: dir('motion'), size: { width: w, height: h } } : undefined,
  });
  const page = await ctx.newPage();
  await page.goto(URL_, { waitUntil: 'load', timeout: 90000 });
  await page.waitForSelector('.loader', { state: 'detached', timeout: 15000 }).catch(() => log('loader still there'));
  await wait(page, 600);
  return { ctx, page };
}

async function loaderFrames(browser, w, h, mobile, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  const d = dir('states/loader');
  page.goto(URL_, { waitUntil: 'commit', timeout: 90000 }).catch(() => {});
  await page.waitForSelector('.loader', { timeout: 30000 }).catch(() => {});
  const t0 = Date.now();
  for (const ms of [200, 700, 1200, 2000, 3000, 3700, 4000, 4300, 4700, 5300]) {
    const dt = ms - (Date.now() - t0); if (dt > 0) await wait(page, dt);
    await page.screenshot({ path: path.join(d, `${tag}-${String(ms).padStart(4, '0')}ms.png`) }).catch(() => {});
  }
  await ctx.close();
}

async function filmstrip(browser, w, h, mobile, tag) {
  const { ctx, page } = await open(browser, w, h, mobile, 1, false);
  const d = dir(`motion/filmstrip-${tag}`);
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y <= H - h; y += Math.round(h * 0.5)) {
    // approach each stop with a few wheel steps so scroll-driven code sees real scroll events
    await toY(page, Math.max(0, y - 120));
    await wait(page, 80);
    await page.mouse.wheel(0, Math.min(120, y));
    await wait(page, 1100);
    await page.screenshot({ path: path.join(d, `${String(i++).padStart(3, '0')}-y${y}.png`) });
  }
  log('filmstrip', tag, i, 'frames');
  await ctx.close();
}

async function scrollVideo(browser, w, h, mobile, tag) {
  const { ctx, page } = await open(browser, w, h, mobile, 1, true);
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  if (!mobile) await page.mouse.move(w * 0.6, h * 0.5);
  for (let y = 0; y < H; y += 40) { await page.mouse.wheel(0, 40); await wait(page, 33); }
  await wait(page, 1500);
  const v = page.video();
  await ctx.close();
  if (v) { const p = await v.path(); fs.renameSync(p, path.join(OUT, 'motion', `scroll-${tag}.webm`)); }
  log('video', tag);
}

async function sectionCrops(browser, w, h, mobile, tag) {
  const { ctx, page } = await open(browser, w, h, mobile, 2, false);
  const d = dir(`sections/${tag}`);
  // hero at rest
  await page.screenshot({ path: path.join(d, '00-hero.png') });
  // hero mid-scroll (letters falling) and at the end of the pin
  const pin = await page.evaluate(() => innerHeight * 0.85);
  for (const k of [0.25, 0.5, 0.8]) {
    await toY(page, Math.round(pin * k) - 40); await page.mouse.wheel(0, 40); await wait(page, 500);
    await page.screenshot({ path: path.join(d, `01-hero-scroll-${Math.round(k * 100)}.png`) });
  }
  const top = async (sel, off = 0) => page.evaluate(([s, o]) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY + o : null; }, [sel, off]);
  const shoot = async (name, sel, mode = 'element', off = 0, settle = 1300) => {
    const y = await top(sel, off); if (y === null) { log('missing', sel); return; }
    await toY(page, Math.max(0, y - 60)); await page.mouse.wheel(0, 60); await wait(page, settle);
    if (mode === 'element') await page.locator(sel).first().screenshot({ path: path.join(d, name) }).catch((e) => log(name, e.message.split('\n')[0]));
    else await page.screenshot({ path: path.join(d, name) });
  };
  await shoot('02-house-rules.png', '#about');
  // the owner quote inks in with scroll: park it in the middle of the screen so it's fully revealed
  const lead = await page.evaluate(() => { const e = document.querySelector('.intro .lead'); const r = e.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; });
  await toY(page, Math.round(lead.y - h * 0.2) - 60); await page.mouse.wheel(0, 60); await wait(page, 1800);
  await page.screenshot({ path: path.join(d, '03-quote-inked.png') });
  await shoot('04-stats.png', '.intro .meta', 'viewport', -h * 0.3, 2000);
  await page.locator('.intro').screenshot({ path: path.join(d, '03b-quote-section.png') }).catch(() => {});
  await shoot('05-wine-list.png', '#wines');
  // kitchen scroll stack: frames as each photo slides in
  const kTop = await top('#kitchen');
  for (let i = 0; i < 6; i++) {
    await toY(page, Math.round(kTop + i * h * 0.7 * (mobile ? 0.9 : 1)) - 40); await page.mouse.wheel(0, 40); await wait(page, 700);
    await page.screenshot({ path: path.join(d, `06-kitchen-${i}.png`) });
  }
  // the space: pinned title with drifting photos
  const sTop = await top('#space');
  for (let i = 0; i < 6; i++) {
    await toY(page, Math.round(sTop + i * h * 0.9) - 40); await page.mouse.wheel(0, 40); await wait(page, 700);
    await page.screenshot({ path: path.join(d, `07-space-${i}.png`) });
  }
  await shoot('08-events.png', '#events');
  await shoot('09-footer.png', 'footer');
  await shoot('09b-footer-view.png', 'footer', 'viewport', 0);
  const fh = await page.evaluate(() => document.documentElement.scrollHeight);
  await toY(page, fh); await wait(page, 900);
  await page.screenshot({ path: path.join(d, '10-page-end.png') });
  log('sections', tag);
  await ctx.close();
}

async function desktopStates(browser) {
  const { ctx, page } = await open(browser, 1440, 900, false, 2, false);
  const d = dir('states/1440');
  const clipNav = { x: 0, y: 0, width: 1440, height: 90 };
  await page.mouse.move(700, 450); await wait(page, 300);
  await page.screenshot({ path: path.join(d, 'nav-rest.png'), clip: clipNav });
  await page.hover('.nav ul a[href="#kitchen"]'); await wait(page, 400);
  await page.screenshot({ path: path.join(d, 'nav-hover-link.png'), clip: clipNav });
  await page.hover('.nav .lang-switch button[data-lang="nl"]'); await wait(page, 400);
  await page.screenshot({ path: path.join(d, 'nav-hover-lang.png'), clip: clipNav });
  await page.hover('.hero-mid .right'); await wait(page, 400);
  await page.screenshot({ path: path.join(d, 'hero-cta-hover.png') });
  await page.hover('.scroll-cue'); await wait(page, 400);
  await page.screenshot({ path: path.join(d, 'scroll-cue-hover.png'), clip: { x: 600, y: 760, width: 240, height: 140 } });
  // language switch
  await page.click('.nav .lang-switch button[data-lang="nl"]'); await wait(page, 600);
  await page.screenshot({ path: path.join(d, 'lang-nl-hero.png') });
  await page.click('.nav .lang-switch button[data-lang="en"]'); await wait(page, 600);

  const goto = async (sel, off = 0) => { const y = await page.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]); await toY(page, Math.max(0, y - 40)); await page.mouse.wheel(0, 40); await wait(page, 1200); };
  // house rules hover: square -> circle
  await goto('#about', 200);
  const pillar = page.locator('.pillar').first();
  await pillar.screenshot({ path: path.join(d, 'pillar-rest.png') });
  await pillar.hover(); await wait(page, 250);
  await pillar.screenshot({ path: path.join(d, 'pillar-hover-250ms.png') });
  await wait(page, 700);
  await pillar.screenshot({ path: path.join(d, 'pillar-hover-950ms.png') });
  await page.mouse.move(5, 5);
  // owner quote pill hover
  // wine list tabs
  await goto('#wines', 100);
  const wines = page.locator('#wines');
  await wines.screenshot({ path: path.join(d, 'tabs-all.png') });
  for (const f of ['sparkling', 'white', 'orange', 'red', 'all']) {
    await page.click(`.tab[data-f="${f}"]`);
    for (const ms of [60, 200, 400, 900]) {
      await wait(page, ms === 60 ? 60 : ms - [60, 200, 400, 900][[60, 200, 400, 900].indexOf(ms) - 1]);
      await page.screenshot({ path: path.join(d, `tabs-${f}-${ms}ms.png`), clip: await page.evaluate(() => { const r = document.querySelector('#wines .tabs').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 20), width: innerWidth, height: Math.min(innerHeight - Math.max(0, r.top - 20), 700) }; }) });
    }
  }
  await page.hover('.tab[data-f="white"]'); await wait(page, 300);
  await page.screenshot({ path: path.join(d, 'tab-hover.png'), clip: await page.evaluate(() => { const r = document.querySelector('#wines .tabs').getBoundingClientRect(); return { x: 0, y: r.top - 10, width: 700, height: r.height + 20 }; }) });
  // ripple: sweep the mouse across the list
  const box = await page.locator('.wines').boundingBox();
  await page.mouse.move(box.x + 100, box.y + 40);
  for (let i = 0; i <= 24; i++) {
    await page.mouse.move(box.x + 100 + i * 45, box.y + 40 + Math.sin(i / 3) * 120 + i * 8, { steps: 3 });
    await wait(page, 30);
    if (i % 6 === 0) await page.screenshot({ path: path.join(d, `ripple-${String(i).padStart(2, '0')}.png`) });
  }
  await wait(page, 600);
  await page.screenshot({ path: path.join(d, 'ripple-rest.png') });
  // click a wine: the bottle pops up
  const row = page.locator('.wine[data-t]').nth(3);
  await row.click(); await wait(page, 120);
  await page.screenshot({ path: path.join(d, 'wine-pop-120ms.png') });
  await wait(page, 500);
  await page.screenshot({ path: path.join(d, 'wine-pop-620ms.png') });
  await page.keyboard.press('Escape'); await wait(page, 300);
  await row.hover(); await wait(page, 300);
  // PDF link -> concept toast
  await page.mouse.move(5, 5); await wait(page, 600);
  await page.click('[data-snack="pdf"]'); await wait(page, 700);
  await page.screenshot({ path: path.join(d, 'snack-pdf.png') });
  await page.click('.snack-x'); await wait(page, 500);
  // events hover
  await goto('#events', 100);
  await page.hover('.event >> nth=0'); await wait(page, 400);
  await page.locator('#events').screenshot({ path: path.join(d, 'event-hover.png') });
  // space: hover a drifting photo
  await goto('#space', 900 * 1.5);
  const g = page.locator('.drift-item .g-item').nth(2);
  if (await g.isVisible().catch(() => false)) {
    await g.hover().catch(() => {}); await wait(page, 900);
    await page.screenshot({ path: path.join(d, 'gallery-hover.png') });
  }
  // footer link hover
  await goto('footer', 300);
  await page.hover('footer .foot-grid a >> nth=0').catch(() => {}); await wait(page, 300);
  await page.screenshot({ path: path.join(d, 'footer-hover.png') });
  // keyboard focus on a tab
  await goto('#wines', 100);
  await page.focus('.tab[data-f="white"]'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await wait(page, 200);
  await page.screenshot({ path: path.join(d, 'tab-focus-visible.png'), clip: await page.evaluate(() => { const r = document.querySelector('#wines .tabs').getBoundingClientRect(); return { x: 0, y: r.top - 10, width: 700, height: r.height + 20 }; }) });
  log('desktop states');
  await ctx.close();
}

async function mobileStates(browser) {
  const { ctx, page } = await open(browser, 390, 844, true, 2, false);
  const d = dir('states/390');
  await page.screenshot({ path: path.join(d, 'hero.png') });
  await page.tap('.menu-btn');
  for (const ms of [80, 220, 450, 900]) {
    await wait(page, ms - ([80, 220, 450, 900][[80, 220, 450, 900].indexOf(ms) - 1] || 0));
    await page.screenshot({ path: path.join(d, `menu-open-${ms}ms.png`) });
  }
  await page.tap('.mm-close'); await wait(page, 400);
  await page.screenshot({ path: path.join(d, 'menu-closed.png') });
  const goto = async (sel, off = 0) => { const y = await page.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, off]); await toY(page, Math.max(0, y - 40)); await page.mouse.wheel(0, 40); await wait(page, 1200); };
  await goto('#wines', 0);
  await page.screenshot({ path: path.join(d, 'tabs-all.png') });
  await page.tap('.tab[data-f="red"]'); await wait(page, 120);
  await page.screenshot({ path: path.join(d, 'tabs-red-120ms.png') });
  await wait(page, 700);
  await page.screenshot({ path: path.join(d, 'tabs-red.png') });
  await page.tap('.wine[data-t]:not([hidden]) >> nth=1'); await wait(page, 600);
  await page.screenshot({ path: path.join(d, 'wine-pop.png') });
  await goto('#about', 300);
  await page.screenshot({ path: path.join(d, 'pillar-in-view.png') });
  await goto('#kitchen', 0);
  await page.screenshot({ path: path.join(d, 'kitchen-top.png') });
  log('mobile states');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  const only = process.argv[4];
  const run = async (name, fn) => { if (!only || only.split(',').includes(name)) { try { await fn(); } catch (e) { log('FAIL', name, e.message.split('\n')[0]); } } };
  await run('loader', async () => { await loaderFrames(browser, 1440, 900, false, '1440'); await loaderFrames(browser, 390, 844, true, '390'); });
  await run('film', async () => { await filmstrip(browser, 1440, 900, false, '1440'); await filmstrip(browser, 1024, 768, false, '1024'); await filmstrip(browser, 390, 844, true, '390'); });
  await run('video', async () => { await scrollVideo(browser, 1440, 900, false, '1440'); await scrollVideo(browser, 390, 844, true, '390'); });
  await run('sections', async () => { await sectionCrops(browser, 1440, 900, false, '1440'); await sectionCrops(browser, 1024, 768, false, '1024'); await sectionCrops(browser, 390, 844, true, '390'); });
  await run('states', async () => { await desktopStates(browser); await mobileStates(browser); });
  await run('mstates', async () => { await mobileStates(browser); });
  await browser.close();
})();
