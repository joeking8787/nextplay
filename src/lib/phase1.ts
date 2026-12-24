// The 28-day book (content/phase1.json): any day, any order, no dates. Pure.
import { config, moments, phase1 } from '../content/load.ts';
import type { Day } from '../content/schema.ts';
import { daysBetween, toDateKey, type DateKey } from './dates.ts';
import type { ProgressRow } from './db.ts';

/** "p1-05" (DATA_SCHEMA progress.dayKey). */
export const dayKeyFor = (n: number): string => `p1-${String(n).padStart(2, '0')}`;

export function getDay(n: number): Day | undefined {
  return phase1.days.find((d) => d.day === n);
}

const byDate = (a: ProgressRow, b: ProgressRow) => a.firstOpenedAt.localeCompare(b.firstOpenedAt);
const dayOf = (r: ProgressRow | undefined) =>
  phase1.days.find((d) => dayKeyFor(d.day) === r?.dayKey);

/** His bookmark: the next unread day after the last one he read, wrapping round. None once all are read. */
export function nextInBook(progress: readonly ProgressRow[]): number | undefined {
  const read = new Set(progress.map((r) => r.dayKey));
  const last = dayOf([...progress].sort(byDate).pop())?.day ?? 0;
  const unread = phase1.days.map((d) => d.day).filter((n) => !read.has(dayKeyFor(n)));
  return unread.find((n) => n > last) ?? unread[0];
}

/** The day he read last on this date, if any: its play is what Yesterday's play asks about. */
export function readOn(progress: readonly ProgressRow[], date: DateKey): number | undefined {
  const rows = progress.filter((r) => toDateKey(new Date(r.firstOpenedAt)) === date);
  return dayOf(rows.sort(byDate).pop())?.day;
}

/** After the day page: the stone moment if the day has one, else the reset rep. */
export const afterDay = (day: Day): string =>
  `/day/${day.day}/${day.stoneMoment ? 'stones' : 'reset'}`;

/** One Chosen line per calendar day, rotating through moments.chosenLines. */
export function chosenLineFor(today: DateKey): (typeof moments.chosenLines)[number] {
  const lines = moments.chosenLines;
  const i = daysBetween('2026-01-01', today);
  return (
    lines[((i % lines.length) + lines.length) % lines.length] ?? { id: '', text: '', refs: '' }
  );
}

/** Welcome back shows once, on the first open after `welcomeBackAfterDays`+ days away. */
export function shouldShowWelcomeBack(
  lastOpened: DateKey | undefined,
  shownFor: DateKey | undefined,
  today: DateKey,
  afterDays: number = config.defaults.welcomeBackAfterDays,
): boolean {
  if (shownFor === today) return false;
  if (!lastOpened) return false;
  return daysBetween(lastOpened, today) >= afterDays;
}

/** The steps of a day that live on the day page. The reset rep and Done follow as their own routes. */
export type DayStep = 'watch' | 'question' | 'verse' | 'reading' | 'truth' | 'answer' | 'play';

export function daySteps(day: Day): DayStep[] {
  if (day.type === 'inspiration') return ['watch', 'question', 'truth', 'play'];
  const middle: DayStep[] = day.reading ? ['reading'] : day.truth ? ['truth'] : [];
  return ['verse', ...middle, 'answer', 'play'];
}

/** All steps, with the reset rep and Done: the "of 6". */
export const dayStepTotal = (day: Day): number => daySteps(day).length + 2;

/** Back from the reset rep: the stone moment if the day has one, else the last day-page step. */
export const beforeReset = (day: Day): string =>
  day.stoneMoment ? `/day/${day.day}/stones` : `/day/${day.day}?step=${daySteps(day).length}`;
