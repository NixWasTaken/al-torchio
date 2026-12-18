import { onScroll } from './util';

// Phone menu: full-screen overlay, focus kept inside, closes on Escape, a link or Close.
export function initMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.menu-btn')];
  if (!menu || !buttons.length) return;
  const close = menu.querySelector<HTMLButtonElement>('.mm-close')!;
  let opener: HTMLElement | null = null;
  const focusables = () => [...menu.querySelectorAll<HTMLElement>('a[href], button')].filter((el) => el.offsetParent !== null);

  function set(open: boolean, refocus = true) {
    menu!.hidden = !open;
    buttons.forEach((b) => b.setAttribute('aria-expanded', String(open)));
    document.body.classList.toggle('menu-open', open);
    if (open) close.focus({ preventScroll: true });
    else if (refocus) opener?.focus({ preventScroll: true });
  }
  buttons.forEach((b) => b.addEventListener('click', () => { opener = b; set(true); }));
  close.addEventListener('click', () => set(false));
  menu.querySelectorAll('.mm-links a').forEach((a) => a.addEventListener('click', () => set(false, false)));
  addEventListener('keydown', (e) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') set(false);
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches && !menu.hidden) set(false); });
}

// Compact bar: once past the hero it slides in when scrolling up, and out when scrolling down.
// While hidden it is inert, so keyboard users never land on invisible links.
export function initTopbar() {
  const bar = document.querySelector<HTMLElement>('.topbar');
  const hero = document.querySelector<HTMLElement>('.hero-pin');
  if (!bar) return;
  let lastY = scrollY, shown = false;
  const set = (v: boolean) => {
    if (v === shown) return;
    shown = v;
    bar.classList.toggle('show', v);
    bar.toggleAttribute('inert', !v);
    bar.setAttribute('aria-hidden', String(!v));
  };
  onScroll(() => {
    const y = scrollY;
    const past = hero ? hero.getBoundingClientRect().bottom < 0 : y > innerHeight;
    if (!past) set(false);
    else if (y < lastY - 4) set(true);
    else if (y > lastY + 4) set(false);
    lastY = y;
  });
  // keyboard users reaching the page content get the bar too
  document.addEventListener('focusin', (e) => { if (bar.contains(e.target as Node)) set(true); });
}
