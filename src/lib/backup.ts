// Export / Import / Reset app (Settings). The PIN hash is never exported.
import { db, type NextPlayDB } from './db.ts';

const TABLES = [
  'settings',
  'totals',
  'progress',
  'routines',
  'journal',
  'keptCards',
  'plays',
  'rotation',
] as const;
type TableName = (typeof TABLES)[number];
export interface Backup {
  app: 'nextplay';
  version: 1;
  exportedAt: string;
  tables: Record<TableName, unknown[]>;
}

export async function exportData(database: NextPlayDB = db): Promise<Backup> {
  const tables = {} as Record<TableName, unknown[]>;
  for (const name of TABLES) {
    const rows = await database.table(name).toArray();
    tables[name] =
      name === 'settings' ? rows.filter((r: { key: string }) => r.key !== 'parentPinHash') : rows;
  }
  return { app: 'nextplay', version: 1, exportedAt: new Date().toISOString(), tables };
}

/** Replaces everything except the PIN with the backup's contents. */
export async function importData(data: unknown, database: NextPlayDB = db): Promise<void> {
  const b = data as Partial<Backup> | null;
  if (!b || b.app !== 'nextplay' || b.version !== 1 || typeof b.tables !== 'object')
    throw new Error('That file is not a Next Play backup.');
  const tables = b.tables;
  await database.transaction(
    'rw',
    TABLES.map((n) => database.table(n)),
    async () => {
      const pin = await database.settings.get('parentPinHash');
      for (const name of TABLES) {
        const t = database.table(name);
        await t.clear();
        const rows = Array.isArray(tables[name]) ? tables[name] : [];
        const clean =
          name === 'settings'
            ? rows.filter((r) => (r as { key?: string }).key !== 'parentPinHash')
            : rows;
        if (clean.length) await t.bulkPut(clean);
      }
      if (pin) await database.settings.put(pin);
    },
  );
}

/** Clears every table on this device. */
export async function resetApp(database: NextPlayDB = db): Promise<void> {
  await database.transaction(
    'rw',
    TABLES.map((n) => database.table(n)),
    async () => {
      for (const name of TABLES) await database.table(name).clear();
    },
  );
}
