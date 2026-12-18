import { describe, expect, it } from 'vitest';
import { getStatus, localTime, todayIndex, type Hours } from '../src/lib/hours';
import real from '../src/data/hours.json';

const hours = real as Hours;
// Instants are given in UTC; Rome is UTC+1 in winter, UTC+2 in summer.
const at = (iso: string) => new Date(iso);

describe('localTime', () => {
  it('converts to Rome time in winter and summer', () => {
    expect(localTime(at('2026-12-18T12:04:00Z'), 'Europe/Rome')).toMatchObject({ dayIndex: 4, minutes: 13 * 60 + 4, date: '2026-12-18' });
    expect(localTime(at('2026-07-01T21:30:00Z'), 'Europe/Rome')).toMatchObject({ dayIndex: 2, minutes: 23 * 60 + 30 });
  });
});

describe('getStatus with the current hours.json', () => {
  it('Friday 13:04 is closed and opens at 17:00 the same day (matches Google, 18 Dec 2026)', () => {
    expect(getStatus(hours, at('2026-12-18T12:04:00Z'))).toEqual({ open: false, opensAt: '17:00', inDays: 0 });
  });
  it('Friday 19:30 is open until 23:00', () => {
    expect(getStatus(hours, at('2026-12-18T18:30:00Z'))).toEqual({ open: true, closesAt: '23:00' });
  });
  it('closes exactly at 23:00', () => {
    expect(getStatus(hours, at('2026-12-18T22:00:00Z'))).toEqual({ open: false, opensAt: '17:00', inDays: 1 });
  });
  it('Sunday night after closing skips Monday and points to Tuesday', () => {
    expect(getStatus(hours, at('2026-12-20T22:30:00Z'))).toEqual({ open: false, opensAt: '17:00', inDays: 2 });
  });
  it('all of Monday is closed', () => {
    expect(getStatus(hours, at('2026-12-21T18:00:00Z'))).toEqual({ open: false, opensAt: '17:00', inDays: 1 });
  });
  it('today index is Monday-first in Rome time', () => {
    expect(todayIndex(hours, at('2026-12-20T23:30:00Z'))).toBe(0); // 00:30 Monday in Rome
  });
});

describe('edge cases', () => {
  const base: Hours = {
    timezone: 'Europe/Rome',
    days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => ({ day: day as never, closed: false, slots: [{ from: '18:00', to: '01:00' }] })),
  };
  it('handles slots that run past midnight', () => {
    expect(getStatus(base, at('2026-12-18T23:30:00Z'))).toEqual({ open: true, closesAt: '01:00' }); // 00:30 Saturday
  });
  it('respects closures', () => {
    const closed = { ...base, closures: [{ from: '2026-12-24', to: '2026-12-26' }] };
    expect(getStatus(closed, at('2026-12-24T19:00:00Z'))).toEqual({ open: false, opensAt: '18:00', inDays: 3 });
  });
  it('lunch and dinner on the same day', () => {
    const two: Hours = { timezone: 'Europe/Rome', days: [{ day: 'fri', closed: false, slots: [{ from: '11:30', to: '14:00' }, { from: '17:00', to: '23:00' }] }] };
    expect(getStatus(two, at('2026-12-18T11:00:00Z'))).toEqual({ open: true, closesAt: '14:00' });
    expect(getStatus(two, at('2026-12-18T14:30:00Z'))).toEqual({ open: false, opensAt: '17:00', inDays: 0 });
  });
});
