import { reduced } from './util';

// Section titles split into words that rise out of the line as they come into view; the small
// labels above them settle in as their letter-spacing tightens.
export function initReveal() {
  if (reduced() || !('IntersectionObserver' in window)) return;
  const titles = [...document.querySelectorAll<HTMLElement>('main h2, footer h2, .rule h3')].filter((h) => !h.closest('.intro'));
  const labels = [...document.querySelectorAll<HTMLElement>('.sec-head .eyebrow, #cucina .copy > div > .eyebrow, .foot-visit-head .eyebrow, .drift-stage .eyebrow')];

  titles.forEach((h) => {
    if (!h.hasAttribute('aria-label')) h.setAttribute('aria-label', (h.textContent || '').replace(/\s+/g, ' ').trim());
    let i = 0;
    [...h.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE) return;                  // keep <br> where it is
      const frag = document.createDocumentFragment();
      (node.textContent || '').split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
        const w = document.createElement('span'), inner = document.createElement('span');
        w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        inner.textContent = part; inner.style.setProperty('--i', String(i++));
        w.append(inner); frag.append(w);
      });
      node.replaceWith(frag);
    });
    h.classList.add('tw');
  });
  labels.forEach((l) => l.classList.add('ey'));

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
  [...titles, ...labels].forEach((el) => io.observe(el));
}

// Curved tops: a section rises over the previous one with a dome that flattens as it scrolls up.
export function initCurves() {
  document.querySelectorAll<SVGSVGElement>('.section > .curve-top').forEach((svg) => {
    const sec = svg.parentElement!, path = svg.querySelector('path')!;
    let queued = false;
    const update = () => {
      queued = false;
      const top = sec.getBoundingClientRect().top, H = innerHeight;
      const b = Math.min(Math.max((top - H * 0.1) / (H * 0.9), 0), 1);
      path.setAttribute('d', `M0 100 Q500 ${(100 - 200 * b).toFixed(1)} 1000 100 Z`);
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  });
}
