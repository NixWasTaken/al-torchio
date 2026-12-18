import { clamp, onScroll, reduced } from './util';

// Owner quote: words ink in one after another as you scroll, the photo pills open from a slit,
// then the figures slide up and count.
export function initQuote() {
  const lead = document.querySelector<HTMLElement>('.intro .lead');
  const meta = document.querySelector<HTMLElement>('.intro .meta');
  if (!lead || reduced()) { meta?.classList.add('in'); return; }

  // every text node in the quote except inside the photo pills (some sit in a no-wrap span)
  const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT, { acceptNode: (n) => ((n.parentElement?.closest('.pill')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  texts.forEach((node) => {
    const frag = document.createDocumentFragment();
    (node.textContent || '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) frag.append(document.createTextNode(part));
      else { const w = document.createElement('span'); w.className = 'w'; w.textContent = part; frag.append(w); }
    });
    node.replaceWith(frag);
  });
  const items = [...lead.querySelectorAll<HTMLElement>('.w, .pill')];
  const N = items.length, SOFT = 3;

  // the dimmed starting state is only applied once the quote is about a screen away, so the
  // text is never left faint for anyone (or any checker) who hasn't scrolled to it yet
  const arm = () => {
    document.documentElement.classList.add('reveal-on');
    onScroll(ink);
  };
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    arm();
  }, { rootMargin: '100% 0px 100% 0px' }).observe(lead);

  function ink() {
    const r = lead!.getBoundingClientRect(), H = innerHeight;
    // starts when the quote's top is 85% down the screen, complete when its bottom reaches 55%
    const p = clamp((H * 0.85 - r.top) / (H * 0.3 + r.height));
    items.forEach((el, i) => {
      const k = clamp((p * (N + SOFT) - i) / SOFT);
      if (el.classList.contains('pill')) {
        const open = 50 * (1 - k);
        el.style.clipPath = `inset(0 ${open.toFixed(2)}% 0 ${open.toFixed(2)}% round 999px)`;
        const img = el.querySelector<HTMLElement>('img, .ph');
        if (img) img.style.transform = `scale(${(1.4 - 0.4 * k).toFixed(3)})`;
      } else el.style.opacity = (0.14 + 0.86 * k).toFixed(3);
    });
  }

  if (!meta) return;
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    meta.classList.add('in');
    meta.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const end = Number(el.dataset.count), t0 = performance.now(), dur = 1400;
      const tick = (now: number) => {
        const k = Math.min((now - t0) / dur, 1);
        el.textContent = String(Math.round(end * (1 - (1 - k) ** 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 }).observe(meta);
}
