import { EASE, reduced } from './util';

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

  const matches = (f: string, r: HTMLElement) => f === 'all' || r.dataset.c === f;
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
    // stagger the first rows only, so a long category still settles in about a second
    show.forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(i, 12) * 35, easing: EASE, fill: 'backwards' }));
  }));
}
