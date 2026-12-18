import { clamp, fontsReady, onScroll, phone, reduced, smooth } from './util';

// Touch screens have no hover: cards round off while they cross a thin band in the middle.
export function initTouchShapes() {
  if (!matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
  document.querySelectorAll('.rule, .drift-item .g-item').forEach((c) => io.observe(c));
}

// Small looping videos load only when they come near the screen, and pause when they leave.
export function initLazyVideos() {
  const vids = [...document.querySelectorAll<HTMLVideoElement>('video.lazy-video')];
  if (!vids.length || reduced()) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting) {
      if (!v.dataset.ready) {
        v.dataset.ready = '1';
        [[v.dataset.webm, 'video/webm'], [v.dataset.mp4, 'video/mp4']].forEach(([src, type]) => {
          if (src) { const s = document.createElement('source'); s.src = src; s.type = type!; v.append(s); }
        });
        v.muted = true; v.load();
      }
      v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px 0px' });
  vids.forEach((v) => io.observe(v));
}

// The strip slides sideways as you scroll down past it (desktop); phones swipe it instead.
export function initStrip() {
  const sec = document.querySelector<HTMLElement>('.strip');
  const track = sec?.querySelector<HTMLElement>('.strip-track');
  if (!sec || !track || reduced()) return;
  onScroll(() => {
    if (phone()) { track.style.transform = ''; return; }
    const r = sec.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < 0 || r.top > H) return;
    const over = Math.max(0, track.scrollWidth - sec.clientWidth);
    const p = clamp((H - r.top) / (H + r.height));
    track.style.transform = `translate3d(${(-over * p).toFixed(1)}px,0,0)`;
  });
}

// Kitchen: one frame that holds still; each next photo slides up into it over the last one,
// which sinks back a little and dims, so the plates pile up like a deck.
export function initStack() {
  const stack = document.querySelector<HTMLElement>('.scroll-stack');
  const cards = stack ? [...stack.querySelectorAll<HTMLElement>('.ss-card')] : [];
  if (!stack || cards.length < 2 || reduced()) return;
  const frame = document.createElement('div');
  frame.className = 'ss-frame';
  cards.forEach((c, i) => { c.style.zIndex = String(i + 1); frame.append(c); });
  stack.append(frame);
  stack.style.setProperty('--n', String(cards.length));
  stack.classList.add('ss-on');
  const copy = document.querySelector<HTMLElement>('#cucina .split .copy');
  const split = stack.parentElement!;

  function size() {   // desktop: the frame is as tall as the menu beside it, at a 4:5 photo shape
    if (phone() || !copy) { stack!.style.removeProperty('--frame'); split.style.removeProperty('--photo-cols'); return; }
    const room = innerHeight - parseFloat(getComputedStyle(frame).top) - 24;
    for (let pass = 0; pass < 2; pass++) {
      const h = Math.min(copy.offsetHeight, room);
      stack!.style.setProperty('--frame', h + 'px');
      split.style.setProperty('--photo-cols', `${Math.round(Math.min(h * 0.8, split.clientWidth * 0.5))}px 1fr`);
    }
  }
  function update() {
    const step = innerHeight * (phone() ? 0.62 : 0.7);
    const scrolled = parseFloat(getComputedStyle(frame).top) - stack!.getBoundingClientRect().top;
    const k = cards.map((_, i) => (i === 0 ? 1 : clamp((scrolled - (i - 1) * step) / step)));
    cards.forEach((c, i) => {
      const covered = k.slice(i + 1).reduce((a, b) => a + b, 0);
      const y = i === 0 ? 0 : (1 - smooth(k[i])) * 100;
      c.style.transform = `translateY(${y.toFixed(2)}%) scale(${(1 - 0.05 * covered).toFixed(4)})`;
      c.style.filter = covered ? `brightness(${(1 - 0.12 * Math.min(covered, 2)).toFixed(3)})` : '';
    });
  }
  fontsReady().then(() => { size(); update(); });
  addEventListener('resize', size);
  size();
  onScroll(update);
}

// The place: photos drift up over the pinned title, each at its own speed.
export function initDrift() {
  const sec = document.getElementById('locale');
  const items = [...document.querySelectorAll<HTMLElement>('.drift-item')];
  if (!sec || !items.length || reduced()) return;
  const speeds = items.map((el) => Number(el.dataset.speed) || 0);
  onScroll(() => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const k = phone() ? 0.4 : 1;
    items.forEach((el, i) => { el.style.transform = `translate3d(0,${(r.top * speeds[i] * k).toFixed(1)}px,0)`; });
  });
}

// Footer wordmark fills the full width.
export function initFootMark() {
  const mark = document.querySelector<HTMLElement>('.foot-mark');
  const span = mark?.querySelector<HTMLElement>('span');
  if (!mark || !span) return;
  const fit = () => {
    mark.style.fontSize = '100px';
    mark.style.fontSize = (100 * mark.clientWidth / span.offsetWidth).toFixed(2) + 'px';
  };
  fontsReady().then(fit);
  addEventListener('resize', fit);
  fit();
}
