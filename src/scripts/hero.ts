import { clamp, fontsReady, onScroll, phone, reduced } from './util';

// Hero: the wordmark is sized so its letters span the margins exactly. On scroll the hero stays
// pinned for one screen while each letter lets go and drops out of frame, slightly blurred, like
// flour settling; the video goes soft behind it.
export function initHero() {
  const pin = document.querySelector<HTMLElement>('.hero-pin');
  const hero = document.querySelector<HTMLElement>('.hero');
  const mark = document.querySelector<HTMLElement>('.wordmark');
  const line = mark?.querySelector<HTMLElement>('.line');
  const media = hero?.querySelector<HTMLElement>('.hero-media');
  if (!pin || !hero || !mark || !line) return;

  // split into words and letters; the word gap stays a real space, and a <br> stacks the words on phones
  const words = (line.textContent || '').trim().split(/\s+/);
  line.textContent = '';
  words.forEach((w, i) => {
    if (i) { line.append(' '); const br = document.createElement('br'); br.className = 'wm-br'; line.append(br); }
    const wd = document.createElement('span'); wd.className = 'wd';
    [...w].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wd.append(s); });
    line.append(wd);
  });
  const letters = [...line.querySelectorAll<HTMLElement>('.ch')];
  const wordEls = [...line.querySelectorAll<HTMLElement>('.wd')];

  // a stable pseudo-random fall for each letter: when it lets go, how far it tips
  const rnd = (i: number) => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const fall = letters.map((_, i) => ({ delay: rnd(i) * 0.42, tip: (rnd(i + 17) - 0.5) * 40 }));
  let drop: number[] = [];

  const ctx = document.createElement('canvas').getContext('2d');
  function ink(el: HTMLElement) {
    if (!ctx) return { l: 0, r: 0 };
    ctx.font = getComputedStyle(mark!).font;
    const m = ctx.measureText((el.textContent || '').toUpperCase());
    return { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight };
  }

  function fit() {
    letters.forEach((l) => { l.style.transform = ''; l.style.filter = ''; });
    line!.style.left = '';
    mark!.style.fontSize = '100px';
    const avail = mark!.clientWidth;
    const cap = hero!.offsetHeight * (phone() ? 0.3 : 0.36);
    let size: number;
    if (phone()) {
      const widest = Math.max(...wordEls.map((w) => w.getBoundingClientRect().width));
      size = Math.min(100 * avail / widest, cap);
    } else {
      size = Math.min(100 * avail / line!.getBoundingClientRect().width, cap);
      mark!.style.fontSize = size + 'px';
      // measure the drawn letters, not the text box, so the gap to each edge is the gutter itself
      const a = letters[0].getBoundingClientRect(), b = letters[letters.length - 1].getBoundingClientRect();
      const left = a.left - ink(letters[0]).l, right = b.left + ink(letters[letters.length - 1]).r;
      size = Math.min(size * avail / (right - left), cap);
    }
    mark!.style.fontSize = '';
    hero!.style.setProperty('--wm', size.toFixed(2) + 'px');
    if (!phone()) {
      const box = mark!.getBoundingClientRect();
      const a = letters[0].getBoundingClientRect(), b = letters[letters.length - 1].getBoundingClientRect();
      const left = a.left - ink(letters[0]).l, right = b.left + ink(letters[letters.length - 1]).r;
      line!.style.left = ((box.left + box.right) / 2 - (left + right) / 2).toFixed(1) + 'px';
    }
  }

  function measure() {
    const floor = hero!.getBoundingClientRect().bottom;
    drop = letters.map((l) => { const r = l.getBoundingClientRect(); return floor - r.top + r.height * 0.3 + 24; });
  }

  function update() {
    if (!document.documentElement.classList.contains('pin-on')) return;
    const p = clamp(-pin!.getBoundingClientRect().top / (innerHeight * 0.85));
    letters.forEach((l, i) => {
      const k = clamp((p - fall[i].delay) / 0.55);
      const g = k * k;                                         // slow to let go, quick to land
      l.style.transform = k ? `translateY(${(drop[i] * g).toFixed(1)}px) rotate(${(fall[i].tip * (1 - (1 - k) ** 2)).toFixed(2)}deg)` : '';
      l.style.filter = k ? `blur(${(2.5 * k).toFixed(2)}px)` : '';
    });
    if (media) media.style.filter = p ? `blur(${((phone() ? 4 : 6) * p).toFixed(2)}px)` : '';
  }

  function setup() {
    fit();
    const on = !reduced();
    document.documentElement.classList.toggle('pin-on', on);
    if (on) { measure(); update(); } else if (media) media.style.filter = '';
  }
  const ready = () => hero.classList.add('wm-ready');
  fontsReady().then(() => { setup(); ready(); });
  setTimeout(ready, 2500);   // never leave it hidden, even if a font fails
  setup();
  let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w || !phone()) { w = innerWidth; setup(); } });   // ignore phone toolbar resizes
  onScroll(update);

  // scroll cue fades once people start moving
  const cue = document.querySelector<HTMLElement>('.scroll-cue');
  if (cue) onScroll(() => { cue.style.opacity = String(Math.max(0, 1 - scrollY / 160)); cue.style.pointerEvents = scrollY > 80 ? 'none' : ''; });

  initHeroVideo(hero);
}

// The poster is the first paint; the video only loads after the page has, and never for
// reduced motion or data-saver. It pauses while the hero is off screen.
function initHeroVideo(hero: HTMLElement) {
  const v = hero.querySelector<HTMLVideoElement>('.hero-video');
  const conn = (navigator as any).connection;
  if (!v || reduced() || conn?.saveData) return;
  const start = () => {
    const portrait = matchMedia('(max-aspect-ratio: 3/4)').matches;
    const d = v.dataset;
    [[portrait ? d.portWebm : d.landWebm, 'video/webm'], [portrait ? d.portMp4 : d.landMp4, 'video/mp4']].forEach(([src, type]) => {
      if (!src) return;
      const s = document.createElement('source'); s.src = src; s.type = type!; v.append(s);
    });
    v.muted = true;
    v.load();
    v.addEventListener('playing', () => v.classList.add('playing'), { once: true });
    v.play().catch(() => { /* autoplay refused: the poster stays */ });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(hero);
  };
  const later = () => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
}
