// Season mode (SPEC §3 Phase 2): rest-day and short-Inspire rotations, Huddle question.
// Kept cards always come first; a stored rotation means no verse repeats until all have shown.
import { phase2 } from '../content/load.ts';
import type { Phase2 } from '../content/schema.ts';
import { addDays, daysBetween, weekday, type DateKey } from './dates.ts';
import { db, type KeptCardRow, type NextPlayDB } from './db.ts';
import { getAppState, type ScheduleSettings } from './schedule.ts';

export type RestDay = Phase2['restDays'][number];
export type GameDayCard = Phase2['gameDayCards'][number];

export type RotationItem<T> = { id: string; ref: string; item: T };
export interface RotationState {
  date: DateKey;
  id: string;
  /** Verse refs shown this cycle. */
  seen: string[];
}

/**
 * Pure pick for `date`: the same item all day; otherwise the first item (kept cards
 * come first in `pool`) whose verse hasn't shown this cycle. When all have shown, start again.
 */
export function pickRotation<T>(
  pool: RotationItem<T>[],
  prev: RotationState | undefined,
  date: DateKey,
): { item: RotationItem<T>; state: RotationState } {
  if (pool.length === 0) throw new Error('Rotation pool is empty');
  if (prev?.date === date) {
    const same = pool.find((p) => p.id === prev.id);
    if (same) return { item: same, state: prev };
  }
  let seen = prev?.seen ?? [];
  let next = pool.find((p) => !seen.includes(p.ref));
  if (!next) {
    seen = [];
    next = pool[0] as RotationItem<T>;
  }
  return { item: next, state: { date, id: next.id, seen: [...seen, next.ref] } };
}

async function rotate<T>(
  key: string,
  pool: RotationItem<T>[],
  date: DateKey,
  database: NextPlayDB,
): Promise<RotationItem<T>> {
  return database.transaction('rw', database.rotation, async () => {
    const row = await database.rotation.get(key);
    const { item, state } = pickRotation(pool, row?.value as RotationState | undefined, date);
    await database.rotation.put({ key, value: state });
    return item;
  });
}

const keptItems = (kept: KeptCardRow[]): RotationItem<KeptCardRow>[] =>
  [...kept]
    .sort((a, b) => a.keptAt.localeCompare(b.keptAt))
    .map((k) => ({ id: `kept:${k.sourceId}`, ref: k.verseRef, item: k }));

export type RestPick = { kind: 'kept'; card: KeptCardRow } | { kind: 'rest'; day: RestDay };

/** The Let God Speak page for a Season rest day (stored rotation, kept cards first). */
export async function restPageFor(date: DateKey, database: NextPlayDB = db): Promise<RestPick> {
  const pool: RotationItem<RestPick>[] = [
    ...keptItems(await database.keptCards.toArray()).map((k) => ({
      ...k,
      item: { kind: 'kept', card: k.item } as RestPick,
    })),
    ...phase2.restDays.map((d) => ({
      id: d.id,
      ref: d.verse.ref,
      item: { kind: 'rest', day: d } as RestPick,
    })),
  ];
  return (await rotate('season:rest', pool, date, database)).item;
}

export type ShortInspirePick =
  | { kind: 'kept'; card: KeptCardRow }
  | { kind: 'game'; card: GameDayCard };

/** Short Inspire card on training and game days: a kept card first, else gameDayCards. */
export async function shortInspireFor(
  date: DateKey,
  database: NextPlayDB = db,
): Promise<ShortInspirePick> {
  const pool: RotationItem<ShortInspirePick>[] = [
    ...keptItems(await database.keptCards.toArray()).map((k) => ({
      ...k,
      item: { kind: 'kept', card: k.item } as ShortInspirePick,
    })),
    ...phase2.gameDayCards.map((c) => ({
      id: c.id,
      ref: c.verseRef,
      item: { kind: 'game', card: c } as ShortInspirePick,
    })),
  ];
  return (await rotate('season:shortInspire', pool, date, database)).item;
}

/** "Season week 2": week 1 starts on gradingStart. */
export function seasonWeek(s: ScheduleSettings, date: DateKey): number {
  return Math.floor(daysBetween(s.gradingStart, date) / 7) + 1;
}

/** The Huddle day on or before `date` (the week the Huddle belongs to). */
export function huddleWeekOf(s: ScheduleSettings, date: DateKey): DateKey {
  let d = date;
  while (weekday(d) !== s.huddleDay) d = addDays(d, -1);
  return d;
}

/** One question per week, in order from gradingStart (Phase 1 Huddles start the list from Day 7). */
export function huddleQuestion(
  s: ScheduleSettings,
  date: DateKey,
  questions: readonly string[] = phase2.huddleQuestions,
): string {
  const week = huddleWeekOf(s, date);
  const anchor =
    getAppState(s, week).state === 'phase2'
      ? s.gradingStart
      : addDays(s.phase1Start, s.huddleFromPhase1Day - 1);
  const i = Math.max(0, Math.floor(daysBetween(anchor, week) / 7));
  return questions[i % questions.length] ?? '';
}

const TALKED = 'huddle:talked';

/** "We talked": the only thing the Huddle saves (the week's date, never an answer). */
export async function markHuddleTalked(
  s: ScheduleSettings,
  date: DateKey,
  database: NextPlayDB = db,
): Promise<void> {
  await database.rotation.put({ key: TALKED, value: huddleWeekOf(s, date) });
}

export async function huddleTalkedThisWeek(
  s: ScheduleSettings,
  date: DateKey,
  database: NextPlayDB = db,
): Promise<boolean> {
  return (await database.rotation.get(TALKED))?.value === huddleWeekOf(s, date);
}
