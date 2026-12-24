// Dexie database `nextplay`, version 2 (docs/DATA_SCHEMA.md §2).
// User data lives only here, on the device.
import Dexie, { type Table } from 'dexie';
import type { StoneId } from '../content/schema.ts';
import type { DateKey, Weekday } from './dates.ts';
import type { TeamSession } from './schedule.ts';

export type TotalKey = 'giants' | 'goliath' | 'resets';

export interface SettingsValues {
  preseasonStart: DateKey;
  gradingStart: DateKey;
  sessions: TeamSession[];
  /** Before `sessions`: read only until the parents change the week. */
  trainingDays: Weekday[];
  gameDay: Weekday;
  defaultTipoff: string;
  huddleFrom: string;
  athleteName: string;
  inspireTime: string;
  parentPinHash: string;
  /** He answered the Home Screen prompt once, either way: don't ask again. */
  installAsked: boolean;
  /** He answered the reminders row once, either way. */
  remindersAsked: boolean;
  /** What the sender was last told, while reminders are on. This phone only: never in a backup. */
  remindersSent: string;
  onboarded: boolean;
  lastOpenedDate: DateKey;
  welcomeBackShownFor: DateKey;
  starredStones: StoneId[];
  stonesStatus: 'none' | 'draft' | 'carried';
  yesterdayPlayShownFor: DateKey;
  /** YYYY-MM of the last Season stone check he opened. */
  seasonStoneCheckMonth: string;
}
export type SettingKey = keyof SettingsValues;

export interface SettingRow<K extends SettingKey = SettingKey> {
  key: K;
  value: SettingsValues[K];
}
export interface TotalRow {
  key: TotalKey;
  value: number;
}
export interface ProgressRow {
  dayKey: string;
  /** When he first read the day through to Today's play. */
  firstOpenedAt: string;
  completedResetAt?: string;
}
export interface RoutineRow {
  id?: number;
  date: DateKey;
  moment: 'lockIn' | 'reflect';
  kind: 'practice' | 'game' | 'test';
  /** Which of the day's practices or games (TeamSession id). */
  sessionId?: string;
  controllable?: string;
  target?: number;
  playCardId?: string;
  tipoff?: string;
  howDidItGo?: 'good' | 'ok' | 'rough';
  didIt?: 'yes' | 'some' | 'notToday';
  repsLogged?: number;
  createdAt: string;
}
export interface JournalRow {
  id?: number;
  dayKey: string;
  date: DateKey;
  type: 'scripture' | 'inspiration' | 'reflect' | 'rest' | 'free' | 'thanks' | 'play' | 'stones';
  prompt: string;
  choice?: string;
  text?: string;
  lionBear: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface KeptCardRow {
  id?: number;
  sourceId: string;
  verseRef: string;
  translation: 'BSB';
  verseText: string;
  ownWords?: string;
  keptAt: string;
}
export interface PlayRow {
  id?: number;
  name: string;
  if: string;
  say: string;
  do: string[];
  countsAs: 'giant' | 'goliath';
  createdAt: string;
}
/** One of his Five Stones. Never scored or counted. */
export interface MyStoneRow {
  slot: number; // 1-5
  source: 'catalogue' | 'custom';
  stoneId?: StoneId;
  name?: string;
  godsWay?: string;
  focus?: boolean;
  chosenAt: string;
  updatedAt: string;
}
export interface RotationRow {
  key: string;
  value: unknown;
}

export class NextPlayDB extends Dexie {
  settings!: Table<SettingRow, SettingKey>;
  totals!: Table<TotalRow, TotalKey>;
  progress!: Table<ProgressRow, string>;
  routines!: Table<RoutineRow, number>;
  journal!: Table<JournalRow, number>;
  keptCards!: Table<KeptCardRow, number>;
  plays!: Table<PlayRow, number>;
  myStones!: Table<MyStoneRow, number>;
  rotation!: Table<RotationRow, string>;

  constructor(name = 'nextplay') {
    super(name);
    this.version(1).stores({
      settings: 'key',
      totals: 'key',
      progress: 'dayKey, firstOpenedAt',
      routines: '++id, date, moment, kind',
      journal: '++id, dayKey, date, createdAt, type, lionBear',
      keptCards: '++id, sourceId, keptAt',
      plays: '++id, createdAt',
      rotation: 'key',
    });
    this.version(2).stores({ myStones: 'slot' });
  }
}

export const db = new NextPlayDB();

/** Ask the browser not to evict our data. Safe to call more than once. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
    if (await navigator.storage.persisted?.()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
