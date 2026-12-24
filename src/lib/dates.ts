// Calendar-date helpers. A day is a local calendar date string "YYYY-MM-DD",
// never a UTC timestamp, so time zones and daylight saving never shift a day.

export type DateKey = string;
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

const WEEKDAYS: readonly Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

const pad = (n: number): string => String(n).padStart(2, '0');

export function isDateKey(value: string): boolean {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
}

function parts(key: DateKey): [number, number, number] {
  const m = DATE_RE.exec(key);
  if (!m || !isDateKey(key)) throw new Error(`Not a calendar date: ${key}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function utcDay(key: DateKey): number {
  const [y, m, d] = parts(key);
  return Date.UTC(y, m - 1, d);
}

/** The local calendar date of a moment in time. */
export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

/** Whole calendar days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: DateKey, to: DateKey): number {
  return Math.round((utcDay(to) - utcDay(from)) / MS_PER_DAY);
}

export function addDays(key: DateKey, n: number): DateKey {
  const t = new Date(utcDay(key) + n * MS_PER_DAY);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function weekday(key: DateKey): Weekday {
  return WEEKDAYS[new Date(utcDay(key)).getUTCDay()] as Weekday;
}

/** Minutes after local midnight for "HH:MM". */
export function parseHHMM(hhmm: string): number {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  if (!m) throw new Error(`Not a time: ${hhmm}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Minutes after local midnight of a moment in time (wall clock). */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** A local wall-clock moment on a calendar date. Minutes may run past midnight. */
export function atLocalTime(key: DateKey, minutes: number): Date {
  const [y, m, d] = parts(key);
  return new Date(y, m - 1, d, 0, minutes);
}

/** "6:00 pm" */
export function formatClock(d: Date): string {
  return d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
}
