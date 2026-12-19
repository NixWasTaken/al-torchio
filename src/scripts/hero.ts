import { clamp, onScroll, phone, reduced } from './util';

// Hero: the restaurant's handwritten logo spans the margins (sized in CSS, so nothing shifts).
// On scroll the hero stays pinned for one screen while each stroke of the logo, then each letter
// of "good food | good mood", lets go and drops out of frame. The logo stays sharp: no filters on
// it, and the pieces move by plain SVG transform attributes (no CSS transform-box or compositing
// hints on SVG parts, which some phone browsers draw with stray lines). Behind it the video goes
// soft on large screens and only darkens on phones.
export function initHero() {
  const pin = document.querySelector<HTMLElement>('.hero-pin');
  const hero = document.querySelector<HTMLElement>('.hero');
  const svg = document.querySelector<SVGSVGElement>('.wordmark svg');
  const media = hero?.querySelector<HTMLElement>('.hero-media');
  if (!pin || !hero || !svg) return;
  const pieces = [...svg.querySelectorAll<SVGUseElement>('.ch')];

  // a stable pseudo-random fall for each piece: when it lets go, how far it tips
  const rnd = (i: number) => { const x = Math.sin(i * 78.233 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const fall = pieces.map((_, i) => ({ delay: rnd(i) * 0.42, tip: (rnd(i + 17) - 0.5) * 30 }));
  let drop: number[] = [];
  let centre: [number, number][] = [];

  // how far each piece must fall to leave the hero, and the point it tips around, in logo units
  function measure() {
    pieces.forEach((u) => u.removeAttribute('transform'));
    const floor = hero!.getBoundingClientRect().bottom;
    const unit = svg!.viewBox.baseVal.width / (svg!.getBoundingClientRect().width || 1);
    drop = pieces.map((u) => { const r = u.getBoundingClientRect(); return (floor - r.top + r.height * 0.3 + 24) * unit; });
    centre = pieces.map((u) => { const b = u.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  }

  function update() {
    if (!document.documentElement.classList.contains('pin-on')) return;
    const p = clamp(-pin!.getBoundingClientRect().top / (innerHeight * 0.85));
    pieces.forEach((u, i) => {
      const k = clamp((p - fall[i].delay) / 0.55);
      if (!k) { u.removeAttribute('transform'); return; }
      const g = k * k;                                         // slow to let go, quick to land
      const [cx, cy] = centre[i];
      u.setAttribute('transform', `translate(0 ${(drop[i] * g).toFixed(1)}) rotate(${(fall[i].tip * (1 - (1 - k) ** 2)).toFixed(2)} ${cx.toFixed(1)} ${cy.toFixed(1)})`);
    });
    if (!media) return;
    if (phone()) { media.style.filter = ''; media.style.opacity = p ? (1 - 0.45 * p).toFixed(3) : ''; }
    else { media.style.opacity = ''; media.style.filter = p ? `blur(${(6 * p).toFixed(2)}px)` : ''; }
  }

  function setup() {
    const on = !reduced();
    document.documentElement.classList.toggle('pin-on', on);
    if (on) { measure(); update(); } else {
      pieces.forEach((u) => u.removeAttribute('transform'));
      if (media) { media.style.filter = ''; media.style.opacity = ''; }
    }
  }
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
