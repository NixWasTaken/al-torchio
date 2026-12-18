import { EASE, EASE_DRIFT, EASE_LIGHT, finePointer, reduced } from './util';

// Pizza menu filter: one dark pill glides to the chosen tab, the current rows fade and lift,
// the list eases to its new height, and the matching rows rise in one after another.
export function initMenuFilter() {
  const sec = document.getElementById('pizze');
  const bar = sec?.querySelector<HTMLElement>('.tabs');
  const list = sec?.querySelector<HTMLElement>('.pz-list');
  if (!sec || !bar || !list) return;
  const tabs = [...bar.querySelectorAll<HTMLButtonElement>('.tab')];
  const rows = [...list.querySelectorAll<HTMLElement>('.pz')];
  const counter = sec.querySelector<HTMLElement>('[data-menu-count]');
  const calm = reduced();

  const pill = document.createElement('span');
  pill.className = 'tab-pill'; pill.setAttribute('aria-hidden', 'true');
  bar.prepend(pill); bar.classList.add('glide');
  const place = () => {
    const t = tabs.find((x) => x.getAttribute('aria-pressed') === 'true') || tabs[0];
    pill.style.width = t.offsetWidth + 'px'; pill.style.height = t.offsetHeight + 'px';
    pill.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop}px)`;
  };
  place();
  requestAnimationFrame(() => pill.classList.add('moving'));
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(bar);
  (document as any).fonts?.ready?.then(place);

  const matches = (f: string, r: HTMLElement) => f === 'all' || (f === 'gf' ? r.dataset.gf === '1' : r.dataset.c === f);
  const announce = (n: number) => {
    if (!counter) return;
    counter.textContent = n === 1 ? sec.dataset.countOne! : sec.dataset.countMany!.replace('{n}', String(n));
  };

  let run = 0;
  tabs.forEach((t) => t.addEventListener('click', async () => {
    if (t.getAttribute('aria-pressed') === 'true') return;
    tabs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
    place();
    const f = t.dataset.f!;
    const show = rows.filter((r) => matches(f, r));
    announce(show.length);
    if (calm) { rows.forEach((r) => (r.hidden = !show.includes(r))); return; }
    const me = ++run;
    const before = list.offsetHeight;
    rows.filter((r) => !r.hidden).forEach((r) => r.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }));
    await new Promise((r) => setTimeout(r, 170));
    if (me !== run) return;
    rows.forEach((r) => { r.getAnimations().forEach((a) => a.cancel()); r.hidden = !show.includes(r); });
    const after = list.offsetHeight;
    list.style.overflow = 'hidden';
    list.animate([{ height: before + 'px' }, { height: after + 'px' }], { duration: 380, easing: EASE })
      .finished.then(() => { if (me === run) list.style.overflow = ''; }, () => {});
    show.forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 35, easing: EASE, fill: 'backwards' }));
  }));
}

// Over the menu, ingredient photos trail the cursor: a new one every few centimetres of mouse
// travel, popping in at a lagging point, overtaking the cursor and fading. When the mouse rests,
// the newest one settles under it until the mouse moves on. Desktop only.
export function initTrail() {
  const sec = document.getElementById('pizze');
  const wrap = sec?.querySelector<HTMLElement>('.trail');
  const zone = sec?.querySelector<HTMLElement>('.pizzas');
  if (!sec || !wrap || !zone || !finePointer() || reduced()) return;
  const cards = [...wrap.querySelectorAll<HTMLElement>('.trail-card')];
  if (!cards.length) return;
  let loaded = false;
  const load = () => { if (loaded) return; loaded = true; cards.forEach((c) => { const i = c.querySelector('img')!; i.src = i.dataset.src!; }); };
  sec.addEventListener('pointerenter', load, { once: true });

  const STEP = 70, REST = 160;
  const mouse = { x: 0, y: 0 }, last = { x: 0, y: 0 }, lag = { x: 0, y: 0 };
  let over = false, idx = -1, z = 1, newest: HTMLElement | null = null, held: HTMLElement | null = null, movedAt = 0;

  const pos = (card: HTMLElement, x: number, y: number) => {
    const r = wrap.getBoundingClientRect();
    return `translate(${(x - r.left - card.offsetWidth / 2).toFixed(1)}px, ${(y - r.top - card.offsetHeight / 2).toFixed(1)}px)`;
  };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; movedAt = performance.now(); }, { passive: true });
  zone.addEventListener('pointerenter', (e) => { over = true; mouse.x = lag.x = last.x = e.clientX; mouse.y = lag.y = last.y = e.clientY; });
  zone.addEventListener('pointerleave', () => { over = false; letGo(); newest = null; });

  function settle(card: HTMLElement) {
    const cs = getComputedStyle(card);
    const from = { transform: cs.transform === 'none' ? 'none' : cs.transform, opacity: cs.opacity };
    card.getAnimations().forEach((a) => a.cancel());
    card.style.zIndex = String(++z);
    card.animate([from, { transform: `${pos(card, mouse.x, mouse.y)} scale(1)`, opacity: 1 }], { duration: 420, easing: EASE_DRIFT, fill: 'forwards' });
    held = card;
  }
  function letGo() {
    if (!held) return;
    const card = held, cs = getComputedStyle(card);
    card.getAnimations().forEach((a) => a.cancel());
    card.animate([{ transform: cs.transform, opacity: cs.opacity }, { transform: `${cs.transform === 'none' ? '' : cs.transform} scale(.96)`, opacity: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
    held = null;
  }
  function spawn() {
    letGo();
    idx = (idx + 1) % cards.length;
    const card = cards[idx], img = card.firstElementChild as HTMLElement;
    card.getAnimations().concat(img.getAnimations()).forEach((a) => a.cancel());
    let dx = mouse.x - lag.x, dy = mouse.y - lag.y;
    const d = Math.hypot(dx, dy) || 1;
    dx = (dx / d) * Math.min(d, 140) * 0.9; dy = (dy / d) * Math.min(d, 140) * 0.9;
    card.style.zIndex = String(++z);
    card.animate([
      { transform: `${pos(card, lag.x, lag.y)} scale(0)`, easing: EASE_LIGHT },
      { transform: `${pos(card, mouse.x, mouse.y)} scale(1)`, offset: 0.25, easing: EASE_DRIFT },
      { transform: `${pos(card, mouse.x + dx, mouse.y + dy)} scale(1)` },
    ], { duration: 1500, fill: 'forwards' });
    card.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
    img.animate([{ transform: 'scale(1.8)' }, { transform: 'scale(1)' }], { duration: 420, easing: EASE_LIGHT, fill: 'forwards' });
    newest = card;
  }
  let prev = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(now - prev, 100); prev = now;
    if (over) {
      if (Math.hypot(mouse.x - last.x, mouse.y - last.y) > STEP) { spawn(); last.x = mouse.x; last.y = mouse.y; }
      const k = 1 - Math.pow(0.9, dt / 16.67);
      lag.x += (mouse.x - lag.x) * k; lag.y += (mouse.y - lag.y) * k;
      if (newest && !held && now - movedAt > REST) settle(newest);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
