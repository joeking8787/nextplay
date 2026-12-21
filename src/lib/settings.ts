// Settings = content/config.json defaults, overridden by what parents saved in IndexedDB.
import { config, phase1 } from '../content/load.ts';
import type { Config } from '../content/schema.ts';
import { db, type NextPlayDB, type SettingKey, type SettingsValues } from './db.ts';
import { defaultPhase1Start, type ScheduleSettings } from './schedule.ts';

export type Settings = ScheduleSettings & Partial<Omit<SettingsValues, keyof ScheduleSettings>>;

/** Defaults from content/config.json (phase1Start = gradingStart − lengthDays unless set). */
export function defaultSettings(
  cfg: Config = config,
  phase1Length: number = phase1.lengthDays,
): ScheduleSettings {
  const d = cfg.defaults;
  return {
    phase1Start: d.phase1Start ?? defaultPhase1Start(cfg.anchors.gradingStart, phase1Length),
    preseasonStart: cfg.anchors.preseasonStart,
    gradingStart: cfg.anchors.gradingStart,
    phase1Length,
    trainingDays: [...d.trainingDays],
    gameDay: d.gameDay,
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
  return out as unknown as Settings;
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
