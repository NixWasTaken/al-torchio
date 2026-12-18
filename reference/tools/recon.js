// Reference reconnaissance. Analysis only: nothing here ships.
// Saves text resources (HTML/CSS/JS/JSON) for study, logs every host the page
// touches (and which ones failed), takes full-page screenshots at 3 widths and
// dumps fonts / computed type / CSS variables / JS globals / section map.
// Images, video and font files are NOT saved, only listed.
//
// Usage: node recon.js https://cafetroebel.estrela.studio/ /home/user/reference
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL_ = process.argv[2];
const OUT = process.argv[3];
const WIDTHS = [
  { name: '1440', width: 1440, height: 900, mobile: false },
  { name: '1024', width: 1024, height: 768, mobile: false },
  { name: '390', width: 390, height: 844, mobile: true },
];
const TEXT_TYPES = ['document', 'stylesheet', 'script', 'xhr', 'fetch'];

const saved = new Set();
const hosts = {};
const failed = [];
const media = [];

function safePath(u) {
  const url = new URL(u);
  let p = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
  if (url.search) p += '__' + url.search.slice(1).replace(/[^a-z0-9=&.-]/gi, '_').slice(0, 60);
  return path.join(OUT, 'source', url.hostname, p);
}

async function slowScroll(page, step = 300, pause = 120) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += step) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(pause);
  }
  await page.waitForTimeout(1200);
}

(async () => {
  const browser = await chromium.launch();
  const report = { url: URL_, date: new Date().toISOString(), widths: {} };

  for (const w of WIDTHS) {
    const ctx = await browser.newContext({
      viewport: { width: w.width, height: w.height },
      deviceScaleFactor: 1,
      isMobile: w.mobile,
      hasTouch: w.mobile,
    });
    const page = await ctx.newPage();

    page.on('response', async (res) => {
      const req = res.request();
      const u = req.url();
      if (u.startsWith('data:')) return;
      const host = new URL(u).hostname;
      hosts[host] = hosts[host] || { count: 0, types: new Set() };
      hosts[host].count++;
      hosts[host].types.add(req.resourceType());
      if (['image', 'media', 'font'].includes(req.resourceType())) {
        media.push({ type: req.resourceType(), url: u, status: res.status(), width: w.name });
        return;
      }
      if (!TEXT_TYPES.includes(req.resourceType()) || saved.has(u)) return;
      try {
        const body = await res.body();
        const f = safePath(u);
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, body);
        saved.add(u);
      } catch (e) { /* redirects / bodies not available */ }
    });
    page.on('requestfailed', (req) => {
      failed.push({ url: req.url(), type: req.resourceType(), error: req.failure() && req.failure().errorText, width: w.name });
    });

    await page.goto(URL_, { waitUntil: 'networkidle', timeout: 90000 }).catch((e) => console.log('goto', w.name, e.message));
    await page.waitForTimeout(3000);
    if (w.name === '1440') fs.writeFileSync(path.join(OUT, 'source', 'rendered-dom.html'), await page.content());

    await slowScroll(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, 'screens', `full-${w.name}.png`), fullPage: true }).catch((e) => console.log('shot', w.name, e.message));
    await page.screenshot({ path: path.join(OUT, 'screens', `fold-${w.name}.png`) });

    report.widths[w.name] = await page.evaluate(() => {
      const pick = (el) => {
        const cs = getComputedStyle(el);
        return {
          tag: el.tagName.toLowerCase(), cls: (el.className && el.className.baseVal === undefined ? el.className : '').toString().slice(0, 80),
          text: (el.innerText || '').trim().slice(0, 60),
          fontFamily: cs.fontFamily, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing, textTransform: cs.textTransform, color: cs.color, fontStyle: cs.fontStyle,
        };
      };
      const sel = 'h1,h2,h3,h4,h5,h6,p,a,button,li,span,td,th,label,small';
      const typeSamples = [];
      const seen = new Set();
      document.querySelectorAll(sel).forEach((el) => {
        if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
        const s = pick(el);
        const key = [s.tag, s.fontFamily, s.fontSize, s.fontWeight, s.letterSpacing, s.textTransform].join('|');
        if (!seen.has(key) && s.text) { seen.add(key); typeSamples.push(s); }
      });
      const rootVars = {};
      for (const sheet of document.styleSheets) {
        let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
        for (const r of rules) {
          if (r.selectorText && /(:root|html|body)\b/.test(r.selectorText)) {
            for (const prop of r.style) if (prop.startsWith('--')) rootVars[prop] = r.style.getPropertyValue(prop).trim();
          }
        }
      }
      const fontFaces = [];
      document.fonts.forEach((f) => fontFaces.push({ family: f.family, weight: f.weight, style: f.style, status: f.status }));
      const globals = ['gsap', 'ScrollTrigger', 'SplitText', 'Lenis', 'lenis', 'LocomotiveScroll', 'barba', 'Swiper', 'Splide', 'THREE', 'lottie', 'Webflow', '__NEXT_DATA__', '__NUXT__', 'Alpine', 'Vue', 'React', 'jQuery', 'Flip', 'CustomEase', 'ScrollSmoother']
        .filter((g) => typeof window[g] !== 'undefined');
      let gsapInfo = null;
      if (window.gsap) {
        gsapInfo = { version: window.gsap.version, plugins: Object.keys(window.gsap.core || {}) };
        try {
          gsapInfo.tweens = window.gsap.globalTimeline.getChildren(true, true, false).slice(0, 80).map((t) => ({
            dur: t.duration(), delay: t.delay(), ease: t.vars && t.vars.ease && t.vars.ease.toString(),
            stagger: t.vars && JSON.stringify(t.vars.stagger), props: Object.keys(t.vars || {}).filter((k) => !['ease', 'duration', 'delay', 'stagger', 'scrollTrigger', 'onComplete', 'onUpdate'].includes(k)),
          }));
        } catch (e) { gsapInfo.err = e.message; }
      }
      let stInfo = null;
      if (window.ScrollTrigger && window.ScrollTrigger.getAll) {
        stInfo = window.ScrollTrigger.getAll().slice(0, 80).map((s) => ({
          trigger: s.trigger && (s.trigger.id || s.trigger.className || s.trigger.tagName).toString().slice(0, 60),
          start: s.vars.start, end: s.vars.end, scrub: s.vars.scrub, pin: !!s.vars.pin, toggleActions: s.vars.toggleActions,
        }));
      }
      const anims = document.getAnimations ? document.getAnimations().slice(0, 60).map((a) => {
        const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
        return { name: a.animationName || a.transitionProperty || a.constructor.name, duration: t.duration, easing: t.easing, delay: t.delay, iterations: t.iterations };
      }) : [];
      const transitions = {};
      document.querySelectorAll('*').forEach((el) => {
        const t = getComputedStyle(el).transition;
        if (t && !/^all 0s ease 0s$/.test(t) && !/^(none|)$/.test(t)) transitions[t] = (transitions[t] || 0) + 1;
      });
      const sections = [...document.querySelectorAll('header, main > *, body > section, section, footer')]
        .filter((el, i, arr) => arr.indexOf(el) === i)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return { tag: el.tagName.toLowerCase(), id: el.id, cls: String(el.className).slice(0, 80), top: Math.round(r.top + scrollY), h: Math.round(r.height), bg: cs.backgroundColor, color: cs.color, pad: cs.padding, heading: (el.querySelector('h1,h2,h3') || {}).innerText };
        });
      const meta = {};
      document.querySelectorAll('meta[name], meta[property]').forEach((m) => { meta[m.getAttribute('name') || m.getAttribute('property')] = (m.getAttribute('content') || '').slice(0, 200); });
      const radii = {};
      document.querySelectorAll('*').forEach((el) => { const br = getComputedStyle(el).borderRadius; if (br && br !== '0px') radii[br] = (radii[br] || 0) + 1; });
      return {
        title: document.title, meta, lang: document.documentElement.lang, scrollHeight: document.documentElement.scrollHeight,
        htmlClass: document.documentElement.className, bodyClass: document.body.className,
        globals, gsapInfo, stInfo, anims, transitions, rootVars, fontFaces, typeSamples: typeSamples.slice(0, 120), sections, radii,
        bodyBg: getComputedStyle(document.body).backgroundColor,
      };
    });
    await ctx.close();
    console.log('done', w.name);
  }

  report.hosts = Object.fromEntries(Object.entries(hosts).map(([h, v]) => [h, { count: v.count, types: [...v.types] }]));
  report.failed = failed;
  report.media = media;
  fs.writeFileSync(path.join(OUT, 'recon.json'), JSON.stringify(report, null, 1));
  console.log('hosts:', Object.keys(report.hosts).join(', '));
  const failedHosts = [...new Set(failed.map((f) => { try { return new URL(f.url).hostname; } catch (e) { return f.url; } }))];
  console.log('failed hosts:', failedHosts.join(', ') || 'none');
  await browser.close();
})();
