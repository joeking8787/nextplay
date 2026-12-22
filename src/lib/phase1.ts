// Phase 1 helpers over content/phase1.json. Pure.
import { config, moments, phase1 } from '../content/load.ts';
import type { Day } from '../content/schema.ts';
import { addDays, daysBetween, type DateKey } from './dates.ts';
import { getAppState, type ScheduleSettings } from './schedule.ts';

/** "p1-05" (DATA_SCHEMA progress.dayKey). */
export const dayKeyFor = (n: number): string => `p1-${String(n).padStart(2, '0')}`;

export function getDay(n: number): Day | undefined {
  return phase1.days.find((d) => d.day === n);
}

export function dateOfDay(s: ScheduleSettings, n: number): DateKey {
  return addDays(s.phase1Start, n - 1);
}

/** Highest day that can be opened (all of them in parent Preview): Day 1 as a preview before the start, all once Phase 1 is over. */
export function lastOpenableDay(
  s: ScheduleSettings & { previewAll?: boolean },
  today: DateKey,
): number {
  if (s.previewAll) return s.phase1Length;
  const { state, dayNumber } = getAppState(s, today);
  if (state === 'before') return 1;
  if (state === 'phase1') return dayNumber;
  return s.phase1Length;
}

/** Opening a day counts it in Days done, but not the Day 1 preview or a parent's Preview. */
export function countsAsDone(s: ScheduleSettings, n: number, today: DateKey): boolean {
  return (
    getAppState(s, today).state !== 'before' &&
    n >= 1 &&
    n <= lastOpenableDay({ ...s, previewAll: false }, today)
  );
}

/** After the day page: the stone moment if the day has one, else the reset rep. */
export const afterDay = (day: Day): string =>
  `/day/${day.day}/${day.stoneMoment ? 'stones' : 'reset'}`;

/** One Chosen line per calendar day, rotating through moments.chosenLines. */
export function chosenLineFor(
  s: ScheduleSettings,
  today: DateKey,
): (typeof moments.chosenLines)[number] {
  const lines = moments.chosenLines;
  const i = daysBetween(s.phase1Start, today);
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
