// The four totals (SPEC §1). This is the only code that writes them, and they only go up:
// there is deliberately no subtract, set or reset function here.
import { db, type NextPlayDB, type TotalKey } from './db.ts';

export interface Totals {
  giants: number;
  goliath: number;
  resets: number;
  stonesGathered: number;
}

function assertCount(n: number): void {
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError('Totals only go up: n must be a whole number ≥ 1');
}

async function bump(database: NextPlayDB, key: TotalKey, n: number): Promise<void> {
  const row = await database.totals.get(key);
  await database.totals.put({ key, value: (row?.value ?? 0) + n });
}

/** Giants faced (+ Goliath reps when `goliath`). From Reflect reps and "+1" on play cards. */
export async function addGiants(
  n = 1,
  opts: { goliath?: boolean } = {},
  database: NextPlayDB = db,
): Promise<void> {
  assertCount(n);
  await database.transaction('rw', database.totals, async () => {
    await bump(database, 'giants', n);
    if (opts.goliath) await bump(database, 'goliath', n);
  });
}

/** One finished reset rep in a session, Lock in or the drill. Never called from SOS. */
export async function addReset(database: NextPlayDB = db): Promise<void> {
  await database.transaction('rw', database.totals, () => bump(database, 'resets', 1));
}

/** First open of a Phase 1 day gathers its stone. Opening it again changes nothing. */
export async function gatherStone(
  dayKey: string,
  now: Date = new Date(),
  database: NextPlayDB = db,
): Promise<void> {
  await database.transaction('rw', database.progress, async () => {
    if (!(await database.progress.get(dayKey))) {
      await database.progress.add({ dayKey, firstOpenedAt: now.toISOString() });
    }
  });
}

export async function getTotals(database: NextPlayDB = db): Promise<Totals> {
  const rows = await database.totals.toArray();
  const v = (k: TotalKey): number => rows.find((r) => r.key === k)?.value ?? 0;
  return {
    giants: v('giants'),
    goliath: v('goliath'),
    resets: v('resets'),
    stonesGathered: await database.progress.count(),
  };
}
