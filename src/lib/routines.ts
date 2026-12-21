// Lock in and Reflect records. Keyed by calendar date, so an undone moment simply
// isn't there tomorrow: nothing ever lists it as missed (SPEC §4, rule 1).
import { moments } from '../content/load.ts';
import { db, type JournalRow, type NextPlayDB, type RoutineRow } from './db.ts';
import { addEntry } from './journal.ts';
import { addGiants, addReset } from './totals.ts';
import type { DateKey } from './dates.ts';

export type LockInKind = 'practice' | 'game' | 'test';

export async function routinesFor(date: DateKey, database: NextPlayDB = db): Promise<RoutineRow[]> {
  return database.routines.where('date').equals(date).toArray();
}

export async function todaysLockIn(
  date: DateKey,
  database: NextPlayDB = db,
): Promise<RoutineRow | undefined> {
  return (await routinesFor(date, database)).filter((r) => r.moment === 'lockIn').pop();
}

/** Saves the Lock in and counts its finished reset rep. */
export async function saveLockIn(
  r: Pick<RoutineRow, 'date' | 'kind' | 'controllable' | 'target' | 'playCardId' | 'tipoff'>,
  database: NextPlayDB = db,
): Promise<void> {
  await database.routines.add({ ...r, moment: 'lockIn', createdAt: new Date().toISOString() });
  await addReset(database);
}

/** Saves a Reflect: reps go to Giants faced (and Goliath reps), best rep to the journal. */
export async function saveReflect(
  r: Pick<
    RoutineRow,
    'date' | 'kind' | 'howDidItGo' | 'didIt' | 'repsLogged' | 'target' | 'controllable'
  > & {
    bestRep?: string;
  },
  database: NextPlayDB = db,
): Promise<void> {
  const { bestRep, ...row } = r;
  await database.routines.add({ ...row, moment: 'reflect', createdAt: new Date().toISOString() });
  if (row.repsLogged && row.repsLogged > 0)
    await addGiants(row.repsLogged, { goliath: true }, database);
  if (bestRep?.trim()) {
    const entry: Omit<JournalRow, 'id' | 'createdAt' | 'updatedAt'> = {
      dayKey: `reflect-${row.date}`,
      date: row.date,
      type: 'reflect',
      prompt: 'Best rep',
      text: bestRep.trim(),
      lionBear: true,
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
