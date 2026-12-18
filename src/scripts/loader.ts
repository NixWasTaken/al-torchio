// Intro: the logo writes itself in (CSS), then a curtain with a bowed lower edge lifts away.
// It never waits for more than ~2 s and never blocks clicks (pointer-events: none).
export function initLoader() {
  const el = document.querySelector<HTMLElement>('.loader');
  if (!el) return;
  const done = () => document.body.classList.remove('loading');
  if (document.documentElement.classList.contains('no-intro')) { el.remove(); done(); return; }
  try { sessionStorage.setItem('torchio-intro', '1'); } catch { /* private mode */ }

  const min = new Promise((r) => setTimeout(r, 1150));
  const fonts = (document as any).fonts?.ready ?? Promise.resolve();
  const max = new Promise((r) => setTimeout(r, 2000));
  Promise.all([min, Promise.race([fonts, max])]).then(() => lift(el, done));
}

function lift(el: HTMLElement, done: () => void) {
  const svg = el.querySelector<SVGSVGElement>('.loader-bg');
  const path = svg?.querySelector('path');
  const content = [...el.children].filter((c) => c !== svg) as HTMLElement[];
  const W = innerWidth, H = innerHeight;
  if (!svg || !path || !W || !H) { el.remove(); done(); return; }
  const CURVE = W < 768 ? 54 : 110, DURATION = 950;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const draw = (y: number) => {
    const bow = CURVE * Math.min(y / (H / 4), 1);            // the bow relaxes to flat near the top
    path.setAttribute('d', `M0 0 L0 ${y} Q${W / 2} ${y - bow} ${W} ${y} L${W} 0 Z`);
  };
  const start = H + CURVE;
  draw(start);
  el.classList.add('ready');
  done();
  const t0 = performance.now();
  const frame = (now: number) => {
    const k = Math.min((now - t0) / DURATION, 1);
    const y = start * (1 - ease(k));
    draw(y);
    content.forEach((c) => { c.style.transform = `translateY(${-(start - y) * 0.55}px)`; c.style.opacity = String(1 - Math.min(k * 3, 1)); });
    if (k < 1) requestAnimationFrame(frame); else el.remove();
  };
  requestAnimationFrame(frame);
}
