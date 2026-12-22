// Schedule logic, exactly as SPEC §4. All day-type decisions go through here.
import {
  addDays,
  atLocalTime,
  daysBetween,
  minutesOfDay,
  parseHHMM,
  toDateKey,
  weekday,
  type DateKey,
  type Weekday,
} from './dates.ts';

export type AppStateName = 'before' | 'phase1' | 'gap' | 'phase2';
export type DayType = 'training' | 'game' | 'rest';

export interface ScheduleSettings {
  phase1Start: DateKey;
  preseasonStart: DateKey;
  gradingStart: DateKey;
  phase1Length: number;
  trainingDays: Weekday[];
  gameDay: Weekday;
  defaultTipoff: string; // HH:MM
  postGameUnlockHours: number;
  huddleDay: Weekday;
  huddleFrom: string; // HH:MM
  huddleFromPhase1Day: number;
}

export interface AppState {
  state: AppStateName;
  /** Phase 1 day number for this date (≤ 0 before start, > phase1Length after). */
  dayNumber: number;
  phase1Length: number;
  /** Days until Day 1; 0 once Phase 1 has started. */
  daysUntilStart: number;
}

/** Default Phase 1 start: gradingStart − phase1Length. */
export function defaultPhase1Start(gradingStart: DateKey, phase1Length: number): DateKey {
  return addDays(gradingStart, -phase1Length);
}

export function getAppState(s: ScheduleSettings, key: DateKey): AppState {
  const dayNumber = daysBetween(s.phase1Start, key) + 1;
  const base = { dayNumber, phase1Length: s.phase1Length };
  if (key < s.phase1Start) return { ...base, state: 'before', daysUntilStart: 1 - dayNumber };
  const daysUntilStart = 0;
  if (dayNumber <= s.phase1Length) return { ...base, state: 'phase1', daysUntilStart };
  if (key < s.gradingStart) return { ...base, state: 'gap', daysUntilStart };
  return { ...base, state: 'phase2', daysUntilStart };
}

export function getDayType(s: ScheduleSettings, key: DateKey): DayType {
  const wd = weekday(key);
  if (wd === s.gameDay && getAppState(s, key).state === 'phase2') return 'game';
  if (s.trainingDays.includes(wd) && key >= s.preseasonStart) return 'training';
  return 'rest';
}

/** Season only: no earlier Season rest day in the same month. */
export function isFirstRestDayOfMonth(s: ScheduleSettings, key: DateKey): boolean {
  const isRest = (k: DateKey) =>
    getAppState(s, k).state === 'phase2' && getDayType(s, k) === 'rest';
  if (!isRest(key)) return false;
  for (let d = `${key.slice(0, 7)}-01`; d < key; d = addDays(d, 1)) if (isRest(d)) return false;
  return true;
}

/** Sunday Huddle overlay: huddle day, after huddleFrom, in Season mode or from Phase 1 Day 7. */
export function isHuddleTime(s: ScheduleSettings, now: Date): boolean {
  const key = toDateKey(now);
  if (weekday(key) !== s.huddleDay) return false;
  if (minutesOfDay(now) < parseHHMM(s.huddleFrom)) return false;
  const { state, dayNumber } = getAppState(s, key);
  return state === 'phase2' || dayNumber >= s.huddleFromPhase1Day;
}

/** When game Reflect unlocks: tip-off (or the default) + postGameUnlockHours, local wall clock. */
export function reflectUnlocksAt(
  s: ScheduleSettings,
  tipoff: string | undefined,
  key: DateKey,
): Date {
  const minutes = parseHHMM(tipoff ?? s.defaultTipoff) + Math.round(s.postGameUnlockHours * 60);
  return atLocalTime(key, minutes);
}

export function isReflectUnlocked(
  s: ScheduleSettings,
  tipoff: string | undefined,
  key: DateKey,
  now: Date,
): boolean {
  return now.getTime() >= reflectUnlocksAt(s, tipoff, key).getTime();
}

/** "Welcome back. Next play." after this many days away (shown once per return). */
export function isWelcomeBack(
  lastOpened: DateKey | undefined,
  today: DateKey,
  afterDays: number,
): boolean {
  return lastOpened !== undefined && daysBetween(lastOpened, today) >= afterDays;
}
