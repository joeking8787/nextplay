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

export type AppStateName = 'preseason' | 'season';
export type DayType = 'training' | 'game' | 'rest';

/** One practice or game in the usual week. A day can hold any number of them. */
export interface TeamSession {
  id: string;
  kind: 'practice' | 'game';
  day: Weekday;
  /** Start or tip-off, HH:MM. Without one, a game uses `defaultTipoff`. */
  time?: string;
}

export interface ScheduleSettings {
  preseasonStart: DateKey;
  gradingStart: DateKey;
  sessions: TeamSession[];
  defaultTipoff: string; // HH:MM
  postGameUnlockHours: number;
  huddleDay: Weekday;
  huddleFrom: string; // HH:MM
}

/** The habits stream follows the parents' dates only. The 28-day book (book.ts) has no dates. */
export function getAppState(s: ScheduleSettings, key: DateKey): AppStateName {
  return key < s.gradingStart ? 'preseason' : 'season';
}

/** Every practice (from preseason) and game (Season only) on this date, earliest first. */
export function sessionsOn(s: ScheduleSettings, key: DateKey): TeamSession[] {
  const wd = weekday(key);
  const inSeason = getAppState(s, key) === 'season';
  // A practice with no time sorts first; ties keep the parents' order.
  const start = (t: TeamSession) =>
    parseHHMM(t.time ?? (t.kind === 'game' ? s.defaultTipoff : '00:00'));
  return s.sessions
    .filter((t) => t.day === wd && (t.kind === 'game' ? inSeason : key >= s.preseasonStart))
    .sort((a, b) => start(a) - start(b));
}

/** A day with any game is a game day, even if it also has practice. */
export function getDayType(s: ScheduleSettings, key: DateKey): DayType {
  const sessions = sessionsOn(s, key);
  if (sessions.some((t) => t.kind === 'game')) return 'game';
  return sessions.length > 0 ? 'training' : 'rest';
}

/**
 * The newest of a day's Lock in or Reflect records for one session. Records saved before
 * sessions had ids match on kind alone.
 */
export function routineFor<
  R extends { moment: 'lockIn' | 'reflect'; kind: string; sessionId?: string },
>(
  rows: readonly R[],
  moment: R['moment'],
  kind: TeamSession['kind'],
  sessionId: string | undefined,
): R | undefined {
  return rows
    .filter(
      (r) =>
        r.moment === moment &&
        r.kind === kind &&
        (!sessionId || !r.sessionId || r.sessionId === sessionId),
    )
    .pop();
}

/** Season only: no earlier Season rest day in the same month. */
export function isFirstRestDayOfMonth(s: ScheduleSettings, key: DateKey): boolean {
  const isRest = (k: DateKey) => getAppState(s, k) === 'season' && getDayType(s, k) === 'rest';
  if (!isRest(key)) return false;
  for (let d = `${key.slice(0, 7)}-01`; d < key; d = addDays(d, 1)) if (isRest(d)) return false;
  return true;
}

/** Sunday Huddle overlay: every huddle day, after huddleFrom. */
export function isHuddleTime(s: ScheduleSettings, now: Date): boolean {
  return weekday(toDateKey(now)) === s.huddleDay && minutesOfDay(now) >= parseHHMM(s.huddleFrom);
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
