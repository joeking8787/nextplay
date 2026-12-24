// Settings = content/config.json defaults, overridden by what parents saved in IndexedDB.
import { config, phase1 } from '../content/load.ts';
import type { Config } from '../content/schema.ts';
import { db, type NextPlayDB, type SettingKey, type SettingsValues } from './db.ts';
import { todayKey, type DateKey, type Weekday } from './dates.ts';
import type { ScheduleSettings, TeamSession } from './schedule.ts';

export type Settings = ScheduleSettings & Partial<Omit<SettingsValues, keyof ScheduleSettings>>;

const weekly = (kind: TeamSession['kind'], days: readonly Weekday[]): TeamSession[] =>
  days.map((day) => ({ id: `${kind}-${day}`, kind, day }));

/** Defaults from content/config.json. Until Day 1 is saved (`startPhase1`), it is today. */
export function defaultSettings(
  cfg: Config = config,
  phase1Length: number = phase1.lengthDays,
  today: DateKey = todayKey(),
): ScheduleSettings {
  const d = cfg.defaults;
  return {
    phase1Start: d.phase1Start ?? today,
    preseasonStart: cfg.anchors.preseasonStart,
    gradingStart: cfg.anchors.gradingStart,
    phase1Length,
    sessions: [...weekly('practice', d.trainingDays), ...weekly('game', [d.gameDay])],
    defaultTipoff: d.defaultTipoff,
    postGameUnlockHours: d.postGameUnlockHours,
    huddleDay: d.huddleDay,
    huddleFrom: d.huddleFrom,
    huddleFromPhase1Day: d.huddleFromPhase1Day,
  };
}

/** Pure merge: saved rows win over defaults. */
export function mergeSettings(
  defaults: ScheduleSettings,
  saved: ReadonlyArray<{ key: SettingKey; value: unknown }>,
): Settings {
  const out: Record<string, unknown> = { ...defaults };
  for (const row of saved)
    if (row.value !== undefined && row.value !== null) out[row.key] = row.value;
  const s = out as unknown as Settings;
  // A phone or backup from before `sessions`: build the week from the days it saved.
  if (!saved.some((r) => r.key === 'sessions' && r.value)) {
    const usual = (kind: TeamSession['kind']) => defaults.sessions.filter((t) => t.kind === kind);
    s.sessions = [
      ...(s.trainingDays ? weekly('practice', s.trainingDays) : usual('practice')),
      ...(s.gameDay ? weekly('game', [s.gameDay]) : usual('game')),
    ];
  }
  return s;
}

export async function loadSettings(database: NextPlayDB = db): Promise<Settings> {
  return mergeSettings(defaultSettings(), await database.settings.toArray());
}

export async function saveSetting<K extends SettingKey>(
  key: K,
  value: SettingsValues[K],
  database: NextPlayDB = db,
): Promise<void> {
  await database.settings.put({ key, value });
}

/** His first open of Today is Day 1. Does nothing once Day 1 is saved. */
export async function startPhase1(today: DateKey, database: NextPlayDB = db): Promise<void> {
  await database.transaction('rw', database.settings, async () => {
    if (await database.settings.get('phase1Start')) return;
    const { phase1Start } = defaultSettings(undefined, undefined, today);
    await saveSetting('phase1Start', phase1Start, database);
  });
}

/** Changes the week's practices and games. In one transaction, so quick taps never lose one. */
export async function updateSessions(
  change: (sessions: TeamSession[]) => TeamSession[],
  database: NextPlayDB = db,
): Promise<void> {
  await database.transaction('rw', database.settings, async () => {
    const { sessions } = await loadSettings(database);
    await saveSetting('sessions', change(sessions), database);
  });
}

/** A new session, on the same day as the last one of its kind. */
export function addSession(sessions: TeamSession[], kind: TeamSession['kind']): TeamSession[] {
  const day = sessions.filter((t) => t.kind === kind).pop()?.day ?? 'sat';
  const id = `${kind}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return [...sessions, { id, kind, day }];
}
