// Journal and kept cards: private, on-device only.
import { db, type JournalRow, type KeptCardRow, type NextPlayDB } from './db.ts';

type NewEntry = Omit<JournalRow, 'id' | 'createdAt' | 'updatedAt'>;

export async function addEntry(entry: NewEntry, database: NextPlayDB = db): Promise<number> {
  const at = new Date().toISOString();
  return database.journal.add({ ...entry, createdAt: at, updatedAt: at });
}

/** One saved answer per day page: saving again updates it. */
export async function saveDayAnswer(entry: NewEntry, database: NextPlayDB = db): Promise<void> {
  const at = new Date().toISOString();
  const existing = await database.journal
    .where('dayKey')
    .equals(entry.dayKey)
    .filter((r) => r.type === entry.type)
    .first();
  if (existing?.id !== undefined)
    await database.journal.update(existing.id, { ...entry, updatedAt: at });
  else await database.journal.add({ ...entry, createdAt: at, updatedAt: at });
}

export async function listEntries(database: NextPlayDB = db): Promise<JournalRow[]> {
  return (await database.journal.orderBy('createdAt').toArray()).reverse();
}

export async function isKept(sourceId: string, database: NextPlayDB = db): Promise<boolean> {
  return (await database.keptCards.where('sourceId').equals(sourceId).count()) > 0;
}

export async function toggleKept(
  card: Omit<KeptCardRow, 'id' | 'keptAt' | 'translation'>,
  database: NextPlayDB = db,
): Promise<boolean> {
  const existing = await database.keptCards.where('sourceId').equals(card.sourceId).first();
  if (existing?.id !== undefined) {
    await database.keptCards.delete(existing.id);
    return false;
  }
  await database.keptCards.add({ ...card, translation: 'BSB', keptAt: new Date().toISOString() });
  return true;
}

export async function listKept(database: NextPlayDB = db): Promise<KeptCardRow[]> {
  return (await database.keptCards.orderBy('keptAt').toArray()).reverse();
}
