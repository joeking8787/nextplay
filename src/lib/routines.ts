// Lock in and Reflect records. Keyed by calendar date, so an undone moment simply
// isn't there tomorrow: nothing ever lists it as missed (SPEC §4, rule 1).
import { moments } from '../content/load.ts';
import { db, type JournalRow, type NextPlayDB, type RoutineRow } from './db.ts';
import { addEntry } from './journal.ts';
import { addGiants, addReset } from './totals.ts';
import type { DateKey } from './dates.ts';
import { routineFor, type TeamSession } from './schedule.ts';

export type LockInKind = 'practice' | 'game' | 'test';

export async function routinesFor(date: DateKey, database: NextPlayDB = db): Promise<RoutineRow[]> {
  return database.routines.where('date').equals(date).toArray();
}

/** The Lock in saved for one of the day's practices or games. */
export async function todaysLockIn(
  date: DateKey,
  kind: TeamSession['kind'],
  sessionId?: string,
  database: NextPlayDB = db,
): Promise<RoutineRow | undefined> {
  return routineFor(await routinesFor(date, database), 'lockIn', kind, sessionId);
}

/** Saves the Lock in and counts its finished reset rep. */
export async function saveLockIn(
  r: Pick<
    RoutineRow,
    'date' | 'kind' | 'sessionId' | 'controllable' | 'target' | 'playCardId' | 'tipoff'
  >,
  database: NextPlayDB = db,
): Promise<void> {
  await database.routines.add({ ...r, moment: 'lockIn', createdAt: new Date().toISOString() });
  await addReset(database);
}

/** Saves a Reflect: reps go to Giants faced (and Goliath reps), his lines to the journal. */
export async function saveReflect(
  r: Pick<
    RoutineRow,
    | 'date'
    | 'kind'
    | 'sessionId'
    | 'howDidItGo'
    | 'didIt'
    | 'repsLogged'
    | 'target'
    | 'controllable'
  > & {
    bestRep?: string;
    freeData?: string;
    unchangedTruth?: string;
  },
  database: NextPlayDB = db,
): Promise<void> {
  const { bestRep, freeData, unchangedTruth, ...row } = r;
  await database.routines.add({ ...row, moment: 'reflect', createdAt: new Date().toISOString() });
  if (row.repsLogged && row.repsLogged > 0)
    await addGiants(row.repsLogged, { goliath: true }, database);
  // The Journal shows only the text, so the two extra lines carry their own label.
  const lines = [
    { prompt: 'Best rep', label: '', text: bestRep, lionBear: true },
    { prompt: 'Free data', label: 'Free data: ', text: freeData, lionBear: false },
    { prompt: 'Truth', label: 'Truth: ', text: unchangedTruth, lionBear: false },
  ];
  for (const { prompt, label, text, lionBear } of lines) {
    if (!text?.trim()) continue;
    const entry: Omit<JournalRow, 'id' | 'createdAt' | 'updatedAt'> = {
      dayKey: `reflect-${row.date}`,
      date: row.date,
      type: 'reflect',
      prompt,
      text: label + text.trim(),
      lionBear,
    };
    await addEntry(entry, database);
  }
}

/** "Target 3 · you logged 1. That's still a rep." Never the word "missed". */
export function targetLine(target: number, logged: number): string {
  const t = moments.reflect.targetLine;
  const tpl = logged === 0 ? t.zero : logged >= target ? t.met : t.under;
  return tpl.replace('{target}', String(target)).replace('{logged}', String(logged));
}
