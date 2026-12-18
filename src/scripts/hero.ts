import { clamp, onScroll, phone, reduced } from './util';

// Hero: the restaurant's handwritten logo spans the margins (sized in CSS, so nothing shifts).
// On scroll the hero stays pinned for one screen while each stroke of the logo, then each letter
// of "good food | good mood", lets go and drops out of frame; the video and the logo go soft.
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

  // how far each piece must fall to leave the hero, in the logo's own units
  function measure() {
    pieces.forEach((u) => { u.style.transform = ''; });
    const floor = hero!.getBoundingClientRect().bottom;
    const box = svg!.getBoundingClientRect();
    const unit = svg!.viewBox.baseVal.width / (box.width || 1);
    drop = pieces.map((u) => { const r = u.getBoundingClientRect(); return (floor - r.top + r.height * 0.3 + 24) * unit; });
  }

  function update() {
    if (!document.documentElement.classList.contains('pin-on')) return;
    const p = clamp(-pin!.getBoundingClientRect().top / (innerHeight * 0.85));
    pieces.forEach((u, i) => {
      const k = clamp((p - fall[i].delay) / 0.55);
      const g = k * k;                                         // slow to let go, quick to land
      u.style.transform = k ? `translate(0px, ${(drop[i] * g).toFixed(1)}px) rotate(${(fall[i].tip * (1 - (1 - k) ** 2)).toFixed(2)}deg)` : '';
    });
    svg!.style.filter = p > 0.02 ? `blur(${(2.2 * p).toFixed(2)}px)` : '';
    if (media) media.style.filter = p ? `blur(${((phone() ? 4 : 6) * p).toFixed(2)}px)` : '';
  }

  function setup() {
    const on = !reduced();
    document.documentElement.classList.toggle('pin-on', on);
    if (on) { measure(); update(); } else {
      pieces.forEach((u) => { u.style.transform = ''; });
      svg!.style.filter = '';
      if (media) media.style.filter = '';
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
