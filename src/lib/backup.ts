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
  'myStones',
  'rotation',
] as const;
type TableName = (typeof TABLES)[number];
export interface Backup {
  app: 'nextplay';
  schema: 2;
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
  return { app: 'nextplay', schema: 2, exportedAt: new Date().toISOString(), tables };
}

/** Replaces everything except the PIN with the backup's contents. */
export async function importData(data: unknown, database: NextPlayDB = db): Promise<void> {
  // Schema 1 files say `version: 1` and have no myStones table: it is left empty.
  const b = data as { app?: string; schema?: number; version?: number; tables?: unknown } | null;
  const schema = b?.schema ?? b?.version;
  if (
    !b ||
    b.app !== 'nextplay' ||
    (schema !== 1 && schema !== 2) ||
    !b.tables ||
    typeof b.tables !== 'object'
  )
    throw new Error('That file is not a Next Play backup.');
  const tables = b.tables as Partial<Record<TableName, unknown[]>>;
  await database.transaction(
    'rw',
    TABLES.map((n) => database.table(n)),
    async () => {
      const pin = await database.settings.get('parentPinHash');
      for (const name of TABLES) {
        const t = database.table(name);
        await t.clear();
        const rows = tables[name];
        if (!Array.isArray(rows)) continue;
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
