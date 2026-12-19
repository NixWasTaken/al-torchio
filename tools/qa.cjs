// Functional QA against a running preview: links, anchors, filter tabs, languages, open/closed
// status at fixed clock times, mobile menu, keyboard, reduced motion, console errors.
// Usage: node tools/qa.cjs http://127.0.0.1:4321 .tmp/qa
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [BASE, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const menu = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/menu.json'), 'utf8'));
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  · ' + detail : ''}`); };

const PAGES = ['/', '/en/', '/de/', '/privacy/', '/cookie/', '/crediti/', '/en/privacy/', '/en/cookies/', '/en/credits/', '/de/datenschutz/', '/de/cookies/', '/de/credits/'];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // ---- 1. every page loads without console errors; collect links ----
  const internal = new Set(), external = new Set(), anchors = [];
  for (const p of PAGES) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(e.message));
    const res = await page.goto(BASE + p, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    ok(`page ${p} → ${res.status()}`, res.status() === 200);
    ok(`no console errors on ${p}`, errs.length === 0, errs.join(' | '));
    const info = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content || '',
      og: document.querySelector('meta[property="og:image"]')?.content || '',
      alts: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => l.hreflang + '=' + new URL(l.href).pathname),
      hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      h1: document.querySelectorAll('h1').length,
      imgsNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
    }));
    const expectLang = p.startsWith('/en/') ? 'en' : p.startsWith('/de/') ? 'de' : 'it';
    ok(`html lang on ${p} is ${expectLang}`, info.lang === expectLang, info.lang);
    ok(`hreflang it/en/de/x-default on ${p}`, ['it', 'en', 'de', 'x-default'].every((l) => info.alts.some((a) => a.startsWith(l + '='))), info.alts.join(' '));
    ok(`one h1 on ${p}`, info.h1 === 1, String(info.h1));
    ok(`all <img> have alt on ${p}`, info.imgsNoAlt === 0, String(info.imgsNoAlt));
    for (const h of info.hrefs) {
      if (h.startsWith('#')) anchors.push([p, h.slice(1), info.ids]);
      else if (/^(https?:|tel:|mailto:)/.test(h)) external.add(h);
      else internal.add(new URL(h, BASE + p).pathname);
    }
    await page.close();
  }
  for (const [p, id, ids] of anchors) ok(`anchor #${id} exists on ${p}`, id === '' || ids.includes(id));
  for (const u of internal) {
    const r = await ctx.request.get(BASE + u);
    ok(`internal link ${u} → ${r.status()}`, r.status() === 200);
  }
  const ext = [...external];
  ok('tel: links use the international number', ext.filter((h) => h.startsWith('tel:')).every((h) => /^tel:\+39\d{9,10}$/.test(h)), ext.filter((h) => h.startsWith('tel:')).join(' '));
  fs.writeFileSync(path.join(OUT, 'external-links.txt'), ext.sort().join('\n'));
  for (const f of ['/sitemap-index.xml', '/sitemap-0.xml', '/robots.txt', '/menu/menu-al-torchio.pdf', '/map/strigno.svg', '/video/hero-1280.mp4', '/video/hero-540x960.webm', '/admin/', '/og/og-it.jpg', '/favicon.svg', '/apple-touch-icon.png']) {
    const r = await ctx.request.get(BASE + f);
    ok(`asset ${f} → ${r.status()}`, r.status() === 200);
  }

  // ---- 2. pizza filter tabs ----
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.evaluate(() => sessionStorage.setItem('torchio-intro', '1'));
    await page.goto(BASE + '/#pizze', { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const expected = { all: menu.pizzas.length };
    menu.categories.forEach((c) => (expected[c.id] = menu.pizzas.filter((p) => p.category === c.id).length));
    for (const f of [...menu.categories.map((c) => c.id), 'all', menu.categories[0].id]) {
      await page.click(`.tab[data-f="${f}"]`);
      await page.waitForTimeout(1400);   // fade-out 170 ms + 35 ms stagger per row + 420 ms
      const s = await page.evaluate((f) => ({
        visible: [...document.querySelectorAll('.pz-list .pz')].filter((r) => !r.hidden && getComputedStyle(r).display !== 'none' && getComputedStyle(r).opacity === '1').length,
        pressed: [...document.querySelectorAll('.tab')].filter((t) => t.getAttribute('aria-pressed') === 'true').map((t) => t.dataset.f),
        count: document.querySelector('[data-menu-count]').textContent,
        pill: (() => { const p = document.querySelector('.tab-pill').getBoundingClientRect(), t = document.querySelector(`.tab[data-f="${f}"]`).getBoundingClientRect(); return Math.abs(p.left - t.left) < 2 && Math.abs(p.width - t.width) < 2; })(),
      }), f);
      ok(`filter "${f}" shows ${expected[f]} pizzas`, s.visible === expected[f], `visible ${s.visible}, announced "${s.count}"`);
      ok(`filter "${f}" pressed state + pill position`, s.pressed.length === 1 && s.pressed[0] === f && s.pill);
    }
    await page.screenshot({ path: path.join(OUT, 'filter-all.png') });
    await page.close();
  }

  // ---- 3. open / closed status at fixed times (Rome) ----
  const cases = [
    ['2026-12-18T13:04:00+01:00', 'Chiuso · apre alle 17:00', 4],
    ['2026-12-18T19:30:00+01:00', 'Aperto ora · chiude alle 23:00', 4],
    ['2026-12-20T23:30:00+01:00', 'Chiuso · apre martedì alle 17:00', 6],
    ['2026-12-21T12:00:00+01:00', 'Chiuso · apre domani alle 17:00', 0],
    ['2026-07-04T22:59:00+02:00', 'Aperto ora · chiude alle 23:00', 5],
  ];
  for (const [when, expectText, todayIdx] of cases) {
    const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'America/New_York' });   // visitor clock elsewhere on purpose
    const page = await c2.newPage();
    await page.clock.setFixedTime(new Date(when));
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    const s = await page.evaluate(() => ({
      text: document.querySelector('[data-status-text]').textContent,
      pill: document.querySelector('[data-status-short]').textContent,
      today: [...document.querySelectorAll('.hours li')].findIndex((l) => l.classList.contains('today')),
    }));
    ok(`status at ${when}`, s.text === expectText, `"${s.text}" / pill "${s.pill}"`);
    ok(`today row at ${when}`, s.today === todayIdx, String(s.today));
    await c2.close();
  }
  for (const [lp, expectText] of [['/en/', 'Open now · closes at 23:00'], ['/de/', 'Jetzt geöffnet · bis 23:00 Uhr']]) {
    const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await c2.newPage();
    await page.clock.setFixedTime(new Date('2026-12-18T19:30:00+01:00'));
    await page.goto(BASE + lp, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const txt = await page.evaluate(() => document.querySelector('[data-status-text]').textContent);
    ok(`status text in ${lp}`, txt === expectText, txt);
    await c2.close();
  }

  // ---- 4. language switcher ----
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.click('.nav .lang-switch a[hreflang="de"]');
    await page.waitForLoadState('load');
    ok('IT → DE switch lands on /de/', new URL(page.url()).pathname === '/de/');
    ok('DE page shows German copy', (await page.textContent('#pizze h2')).includes('Unsere Pizzen'));
    await page.click('.nav .lang-switch a[hreflang="en"]');
    await page.waitForLoadState('load');
    ok('DE → EN switch lands on /en/', new URL(page.url()).pathname === '/en/');
    await page.goto(BASE + '/en/privacy/', { waitUntil: 'load' });
    await page.click('.legal-bar .lang-switch a[hreflang="de"]');
    await page.waitForLoadState('load');
    ok('privacy EN → DE goes to /de/datenschutz/', new URL(page.url()).pathname === '/de/datenschutz/');
    await page.close();
  }

  // ---- 5. mobile menu, keyboard, focus trap ----
  {
    const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await c2.newPage();
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForSelector('.loader', { state: 'detached', timeout: 6000 }).catch(() => {});
    for (const pth of ['/', '/en/', '/de/', '/privacy/']) {
      await page.goto(BASE + pth, { waitUntil: 'load' }); await page.waitForTimeout(400);
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth, vh: innerHeight }));
      ok(`no horizontal overflow at 390px on ${pth}`, o.sw <= 390 && o.vw === 390 && o.vh === 844, JSON.stringify(o));
    }
    // the smallest phones still in use (320 px wide), and the call pill sits bottom right
    const c320 = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
    const small = await c320.newPage();
    for (const pth of ['/', '/en/', '/de/', '/privacy/']) {
      await small.goto(BASE + pth, { waitUntil: 'load' }); await small.waitForTimeout(400);
      const o = await small.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth }));
      ok(`no horizontal overflow at 320px on ${pth}`, o.sw <= 320 && o.vw === 320, JSON.stringify(o));
    }
    await c320.close();
    {
      await page.goto(BASE + '/', { waitUntil: 'load' });
      const h = await page.evaluate(() => { const b = document.querySelector('.call-pill').getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(innerWidth - b.right), b: Math.round(innerHeight - b.bottom) }; });
      ok('call pill sits bottom right', h.r <= 32 && h.b <= 40 && h.l > 100, JSON.stringify(h));
    }
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForSelector('.loader', { state: 'detached', timeout: 6000 }).catch(() => {});
    await page.tap('.nav .menu-btn');
    await page.waitForTimeout(700);
    ok('mobile menu opens', await page.isVisible('#mobile-menu'));
    ok('menu button aria-expanded=true', (await page.getAttribute('.nav .menu-btn', 'aria-expanded')) === 'true');
    ok('focus moves to Close', await page.evaluate(() => document.activeElement.classList.contains('mm-close')));
    await page.screenshot({ path: path.join(OUT, 'menu-390.png') });
    for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
    ok('focus stays inside the open menu', await page.evaluate(() => document.getElementById('mobile-menu').contains(document.activeElement)));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    ok('Escape closes the menu', !(await page.isVisible('#mobile-menu')));
    await page.tap('.nav .menu-btn'); await page.waitForTimeout(500);
    await page.tap('.mm-links a[href="#asporto"]'); await page.waitForTimeout(1500);
    ok('menu link closes menu and scrolls to section', !(await page.isVisible('#mobile-menu')) && (await page.evaluate(() => Math.abs(document.getElementById('asporto').getBoundingClientRect().top) < 120)));
    await c2.close();
  }
  {
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.keyboard.press('Tab');
    ok('first Tab focuses the skip link', await page.evaluate(() => document.activeElement.classList.contains('skip')));
    ok('topbar is inert while hidden', await page.evaluate(() => document.querySelector('.topbar').hasAttribute('inert')));
    await page.evaluate(() => window.scrollTo({ top: 4000, behavior: 'instant' })); await page.waitForTimeout(200);
    await page.mouse.wheel(0, -300); await page.waitForTimeout(800);
    ok('topbar appears on scroll-up after the hero', await page.evaluate(() => document.querySelector('.topbar').classList.contains('show') && !document.querySelector('.topbar').hasAttribute('inert')));
    await page.close();
  }

  // ---- 6. reduced motion ----
  {
    const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await c2.newPage();
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const s = await page.evaluate(() => ({
      loader: !!document.querySelector('.loader'),
      pin: document.documentElement.classList.contains('pin-on'),
      video: document.querySelector('.hero-video').querySelectorAll('source').length,
      titlesSplit: document.querySelectorAll('.tw').length,
    }));
    ok('reduced motion: no intro', !s.loader);
    ok('reduced motion: hero not pinned, no letter fall', !s.pin);
    ok('reduced motion: hero video not loaded', s.video === 0);
    ok('reduced motion: titles not animated', s.titlesSplit === 0);
    await page.screenshot({ path: path.join(OUT, 'reduced-motion.png'), fullPage: false });
    await c2.close();
  }

  const failed = results.filter((r) => !r.pass);
  fs.writeFileSync(path.join(OUT, 'qa-results.json'), JSON.stringify(results, null, 1));
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  await browser.close();
  process.exit(failed.length ? 1 : 0);
})();
