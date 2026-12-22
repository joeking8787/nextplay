// His Five Stones: the only code that reads or writes `myStones`. Every change writes one
// private `stones` journal entry. There is deliberately no count, score or total here.
import { stones as content } from '../content/load.ts';
import type { Stone, StoneId } from '../content/schema.ts';
import { todayKey } from './dates.ts';
import { db, type MyStoneRow, type NextPlayDB, type SettingsValues } from './db.ts';
import { addEntry } from './journal.ts';

export type StonesStatus = SettingsValues['stonesStatus'];

/** One pick in the editor. `slot` is where it is saved now (undefined = new). */
export type StonePick =
  | { source: 'catalogue'; stoneId: StoneId; slot?: number }
  | { source: 'custom'; name: string; godsWay: string; slot?: number };

/** What a screen needs to show one of his stones, whichever kind it is. */
export interface StoneView {
  id: string;
  name: string;
  line: string;
  /** One God's way line for chips and Lock in. */
  godsWay: string;
  custom: boolean;
  focus: boolean;
}

export interface StonesState {
  mine: MyStoneRow[];
  status: StonesStatus;
  starred: StoneId[];
}

export const getStone = (id: string | null | undefined): Stone | undefined =>
  content.stones.find((s) => s.id === id);

/** Route id of a stone he wrote himself: `own-3` is the one in slot 3. */
export const customId = (slot: number): string => `own-${slot}`;

/** "When I miss, I smile, reset and take the next shot." The spec's default kind is `failing`. */
export function godsWayLine(stone: Stone): string {
  const a = stone.anchors.find((x) => x.kind === 'failing') ?? stone.anchors[0];
  return a ? `${a.when}, ${a.godsWay}.` : stone.line;
}

export function viewOf(row: MyStoneRow): StoneView {
  const stone = row.source === 'catalogue' ? getStone(row.stoneId) : undefined;
  return {
    id: stone?.id ?? customId(row.slot),
    name: stone?.name ?? row.name ?? '',
    line: stone?.line ?? row.godsWay ?? '',
    godsWay: stone ? godsWayLine(stone) : (row.godsWay ?? ''),
    custom: !stone,
    focus: !!row.focus,
  };
}

/** NEVER QUIT → "Never quit", TRUST GOD → "Trust God". His own names stay as he typed them. */
function journalName(p: StonePick): string {
  if (p.source === 'custom') return p.name;
  const name = (getStone(p.stoneId)?.name ?? p.stoneId).toLowerCase();
  return (name.charAt(0).toUpperCase() + name.slice(1)).replace(/\bgod\b/g, 'God');
}

export const toPick = (r: MyStoneRow): StonePick =>
  r.source === 'catalogue' && r.stoneId
    ? { source: 'catalogue', stoneId: r.stoneId, slot: r.slot }
    : { source: 'custom', name: r.name ?? '', godsWay: r.godsWay ?? '', slot: r.slot };

const sameStone = (a: StonePick, b: StonePick): boolean =>
  a.source === 'catalogue'
    ? b.source === 'catalogue' && a.stoneId === b.stoneId
    : b.source === 'custom' && a.slot !== undefined && a.slot === b.slot;

/** Plain journal summary of a change, or undefined when nothing changed. */
export function describeChange(before: StonePick[], after: StonePick[]): string | undefined {
  if (before.length === 0) return `Draft stones: ${after.map(journalName).join(', ')}`;
  const out = before.filter((b) => !after.some((a) => sameStone(a, b))).map(journalName);
  const added = after.filter((a) => !before.some((b) => sameStone(a, b))).map(journalName);
  const parts: string[] = [];
  while (out.length && added.length) parts.push(`Changed ${out.shift()} to ${added.shift()}`);
  if (added.length) parts.push(`Added ${added.join(', ')}`);
  if (out.length) parts.push(`Took out ${out.join(', ')}`);
  for (const a of after) {
    const b = before.find((x) => sameStone(a, x));
    if (a.source !== 'custom' || b?.source !== 'custom') continue;
    if (a.name !== b.name) parts.push(`Changed ${b.name} to ${a.name}`);
    else if (a.godsWay !== b.godsWay) parts.push(`Changed God's way for ${a.name}`);
  }
  return parts.length ? parts.join('. ') : undefined;
}

export async function getMyStones(database: NextPlayDB = db): Promise<MyStoneRow[]> {
  return database.myStones.orderBy('slot').toArray();
}

export async function getStonesState(database: NextPlayDB = db): Promise<StonesState> {
  const [mine, status, starred] = await Promise.all([
    getMyStones(database),
    database.settings.get('stonesStatus'),
    database.settings.get('starredStones'),
  ]);
  return {
    mine,
    status: (status?.value as StonesStatus | undefined) ?? 'none',
    starred: (starred?.value as StoneId[] | undefined) ?? [],
  };
}

function clean(p: StonePick): StonePick {
  if (p.source === 'catalogue') {
    if (!getStone(p.stoneId)) throw new RangeError(`Unknown stone ${p.stoneId}`);
    return p;
  }
  const name = p.name.trim().slice(0, content.custom.nameMax);
  const godsWay = p.godsWay.trim().slice(0, content.custom.godsWayMax);
  if (!name || !godsWay) throw new RangeError("His own stone needs a name and a God's way line");
  return { ...p, name, godsWay };
}

/** Replaces his stones with 1-5 picks, in order, and journals the change once. */
export async function saveMyStones(
  picks: readonly StonePick[],
  database: NextPlayDB = db,
): Promise<void> {
  if (picks.length < content.minStones || picks.length > content.maxStones)
    throw new RangeError(`Pick ${content.minStones} to ${content.maxStones} stones`);
  const next = picks.map(clean);
  await database.transaction(
    'rw',
    [database.myStones, database.settings, database.journal],
    async () => {
      const rows = await getMyStones(database);
      const change = describeChange(rows.map(toPick), next);
      if (!change) return;
      const at = new Date().toISOString();
      await database.myStones.clear();
      await database.myStones.bulkAdd(
        next.map((p, i): MyStoneRow => {
          const old = rows.find((r) => sameStone(p, toPick(r)));
          return {
            slot: i + 1,
            ...(p.source === 'catalogue'
              ? { source: p.source, stoneId: p.stoneId }
              : { source: p.source, name: p.name, godsWay: p.godsWay }),
            ...(old?.focus ? { focus: true } : {}),
            chosenAt: old?.chosenAt ?? at,
            updatedAt: at,
          };
        }),
      );
      const status = await database.settings.get('stonesStatus');
      if (!status || status.value === 'none')
        await database.settings.put({ key: 'stonesStatus', value: 'draft' });
      await addEntry(
        {
          dayKey: 'stones',
          date: todayKey(),
          type: 'stones',
          prompt: '',
          text: change,
          lionBear: false,
        },
        database,
      );
    },
  );
}

/** The one he'll need most (Day 24). At most one; undefined clears it. */
export async function setFocus(slot: number | undefined, database: NextPlayDB = db): Promise<void> {
  await database.transaction('rw', database.myStones, async () => {
    for (const row of await getMyStones(database)) {
      const { focus, ...rest } = row;
      if (!!focus !== (row.slot === slot))
        await database.myStones.put(row.slot === slot ? { ...rest, focus: true } : rest);
    }
  });
}

/** Star or unstar a stone while he is still looking. Returns the new list. */
export async function starStone(
  id: StoneId,
  on: boolean,
  database: NextPlayDB = db,
): Promise<StoneId[]> {
  return database.transaction('rw', database.settings, async () => {
    const { value } = (await database.settings.get('starredStones')) ?? {};
    const rest = ((value as StoneId[] | undefined) ?? []).filter((s) => s !== id);
    const next = on ? [...rest, id] : rest;
    await database.settings.put({ key: 'starredStones', value: next });
    return next;
  });
}

/** Day 28: the Draft label drops. He can still change them any time. */
export async function carryStones(database: NextPlayDB = db): Promise<void> {
  await database.settings.put({ key: 'stonesStatus', value: 'carried' });
}
