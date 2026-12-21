// Play cards: built-in ones from config.playCards plus his own (plays table).
import { config } from '../content/load';
import { db, type NextPlayDB, type PlayRow } from './db';

export interface Play {
  id: string;
  name: string;
  number?: string;
  subtitle?: string;
  if: string;
  say: string;
  do: string[];
  truth?: string;
  verseRef?: string;
  countsAs: 'giant' | 'goliath';
  own: boolean;
}

const fromRow = (r: PlayRow): Play => ({
  id: `own-${r.id}`,
  name: r.name,
  if: r.if,
  say: r.say,
  do: r.do,
  countsAs: r.countsAs,
  own: true,
});

export async function listPlays(database: NextPlayDB = db): Promise<Play[]> {
  const own = await database.plays.orderBy('createdAt').toArray();
  return [...config.playCards.map((p) => ({ ...p, own: false })), ...own.map(fromRow)];
}

export async function getPlay(id: string, database: NextPlayDB = db): Promise<Play | undefined> {
  const builtIn = config.playCards.find((p) => p.id === id);
  if (builtIn) return { ...builtIn, own: false };
  const n = /^own-(\d+)$/.exec(id)?.[1];
  const row = n ? await database.plays.get(Number(n)) : undefined;
  return row ? fromRow(row) : undefined;
}

export async function addPlay(
  play: Omit<PlayRow, 'id' | 'createdAt'>,
  database: NextPlayDB = db,
): Promise<string> {
  const id = await database.plays.add({ ...play, createdAt: new Date().toISOString() });
  return `own-${id}`;
}

/** "My voice": his own wording of the I SAY line, kept on the device. */
export async function getVoice(id: string, database: NextPlayDB = db): Promise<string | undefined> {
  const row = await database.rotation.get(`voice:${id}`);
  return typeof row?.value === 'string' ? row.value : undefined;
}

export async function setVoice(id: string, say: string, database: NextPlayDB = db): Promise<void> {
  await database.rotation.put({ key: `voice:${id}`, value: say });
}
