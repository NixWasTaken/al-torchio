// Opening-hours logic, shared by the server render and the browser.
// Everything is computed in the restaurant's own time zone, whatever the visitor's clock says.

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export interface Slot { from: string; to: string }
export interface Day { day: DayKey; closed: boolean; slots: Slot[] }
export interface Closure { from: string; to: string; label?: Record<string, string> }
export interface Hours { timezone: string; days: Day[]; closures?: Closure[] }

export const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export interface LocalTime { dayIndex: number; minutes: number; date: string } // dayIndex 0 = Monday; date = YYYY-MM-DD

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Wall-clock time in the given zone for an absolute instant. */
export function localTime(now: Date, timeZone: string): LocalTime {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
  return { dayIndex: wd, minutes: Number(get('hour')) * 60 + Number(get('minute')), date: `${get('year')}-${get('month')}-${get('day')}` };
}

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function isClosedOn(hours: Hours, date: string): boolean {
  return (hours.closures ?? []).some((c) => c.from <= date && date <= (c.to || c.from));
}

function slotsFor(hours: Hours, dayIndex: number, date: string): Slot[] {
  if (isClosedOn(hours, date)) return [];
  const d = hours.days.find((x) => x.day === DAY_KEYS[dayIndex]);
  return d && !d.closed ? d.slots : [];
}

export type Status =
  | { open: true; closesAt: string }
  | { open: false; opensAt: string | null; inDays: number | null };

/** Open or closed right now, when it closes, or when it opens next (within two weeks). */
export function getStatus(hours: Hours, now: Date): Status {
  const t = localTime(now, hours.timezone);
  // a slot from yesterday that runs past midnight (e.g. 18:00–01:00) still counts
  const yIdx = (t.dayIndex + 6) % 7;
  for (const s of slotsFor(hours, yIdx, addDays(t.date, -1))) {
    const from = toMin(s.from), to = toMin(s.to);
    if (to <= from && t.minutes < to) return { open: true, closesAt: s.to };
  }
  for (const s of slotsFor(hours, t.dayIndex, t.date)) {
    const from = toMin(s.from), to = toMin(s.to);
    const overnight = to <= from;
    if (t.minutes >= from && (overnight || t.minutes < to)) return { open: true, closesAt: s.to };
  }
  for (let k = 0; k < 14; k++) {
    const idx = (t.dayIndex + k) % 7;
    const date = addDays(t.date, k);
    const next = slotsFor(hours, idx, date)
      .map((s) => toMin(s.from))
      .filter((m) => k > 0 || m > t.minutes)
      .sort((a, b) => a - b)[0];
    if (next !== undefined) {
      const hh = String(Math.floor(next / 60)).padStart(2, '0');
      const mm = String(next % 60).padStart(2, '0');
      return { open: false, opensAt: `${hh}:${mm}`, inDays: k };
    }
  }
  return { open: false, opensAt: null, inDays: null };
}

/** Monday-first index of "today" in the restaurant's zone. */
export function todayIndex(hours: Hours, now: Date): number {
  return localTime(now, hours.timezone).dayIndex;
}

/** schema.org OpeningHoursSpecification entries. */
export function toSchema(hours: Hours) {
  const names: Record<DayKey, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
  return hours.days.flatMap((d) => (d.closed ? [] : d.slots.map((s) => ({
    '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${names[d.day]}`, opens: s.from, closes: s.to,
  }))));
}
