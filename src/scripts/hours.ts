import { getStatus, todayIndex, type Hours } from '../lib/hours';

// Live open/closed status and "today" in the hours list, in the restaurant's time zone.
export function initHours() {
  const dataEl = document.getElementById('hours-data');
  const strEl = document.getElementById('status-strings');
  if (!dataEl || !strEl) return;
  const hours = JSON.parse(dataEl.textContent || '{}') as Hours;
  const S = JSON.parse(strEl.textContent || '{}');
  const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

  function render() {
    const now = new Date();
    const st = getStatus(hours, now);
    let long: string, short: string;
    if (st.open) { short = S.open; long = `${S.open} · ${fill(S.closes, { t: st.closesAt })}`; }
    else {
      short = S.closed;
      if (st.opensAt === null) long = S.closed;
      else if (st.inDays === 0) long = `${S.closed} · ${fill(S.opensToday, { t: st.opensAt })}`;
      else if (st.inDays === 1) long = `${S.closed} · ${fill(S.opensTomorrow, { t: st.opensAt })}`;
      else long = `${S.closed} · ${fill(S.opensOn, { t: st.opensAt, day: S.days[(todayIndex(hours, now) + (st.inDays ?? 0)) % 7] })}`;
    }
    document.querySelectorAll<HTMLElement>('[data-status]').forEach((el) => {
      el.dataset.open = String(st.open);
      const txt = el.querySelector('[data-status-text]'); if (txt) txt.textContent = long;
    });
    document.querySelectorAll<HTMLElement>('[data-status-pill]').forEach((el) => {
      el.dataset.open = String(st.open);
      const s = el.querySelector('[data-status-short]'); if (s) s.textContent = short;
      el.querySelector('[data-status-sep]')?.removeAttribute('hidden');
      el.setAttribute('title', long);
    });
    const ti = todayIndex(hours, now);
    document.querySelectorAll<HTMLElement>('.hours li').forEach((li) => li.classList.toggle('today', Number(li.dataset.day) === ti));
  }
  render();
  setInterval(render, 60_000);
}
