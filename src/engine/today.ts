// Today engine: a calendar date → the ordered moment cards for Today (SPEC §2).
// Pure: no storage, no clock except the `now` passed in.
import type { RoutineRow } from '../lib/db.ts';
import { atLocalTime, formatClock, parseHHMM, toDateKey, type DateKey } from '../lib/dates.ts';
import {
  getAppState,
  getDayType,
  isFirstRestDayOfMonth,
  isHuddleTime,
  reflectUnlocksAt,
  routineFor,
  sessionsOn,
  type AppStateName,
  type DayType,
  type ScheduleSettings,
  type TeamSession,
} from '../lib/schedule.ts';

export type RoutineKind = TeamSession['kind'];

/** Which practice or game a Lock in or Reflect belongs to. */
interface SessionCard {
  kind: RoutineKind;
  sessionId: string;
  /** Only when the day has more than one: its time, or "Game 2". */
  label?: string;
}

export type MomentCard =
  | { type: 'chosen' }
  | { type: 'yesterdayPlay'; dayNumber: number }
  | { type: 'stoneCheck' }
  | { type: 'countdown'; daysUntilStart: number; previewDay: 1 }
  | { type: 'inspire'; variant: 'phase1Day'; dayNumber: number }
  | { type: 'inspire'; variant: 'replay' }
  | { type: 'inspire'; variant: 'short' }
  | { type: 'inspire'; variant: 'restScripture' }
  | ({ type: 'lockIn' } & SessionCard)
  | ({ type: 'reflect'; unlocksAt?: Date; unlocked: boolean } & SessionCard)
  | { type: 'huddle' };

export interface TodayPlan {
  date: DateKey;
  state: AppStateName;
  dayType: DayType;
  dayNumber: number;
  cards: MomentCard[];
}

export interface TodayInput {
  settings: ScheduleSettings;
  now: Date;
  /** Today's saved Lock ins and Reflects: a game Lock in can hold its own tip-off. */
  routines?: readonly RoutineRow[];
  /** "We talked" already tapped for this week's Huddle. */
  huddleTalked?: boolean;
  /** First open today, and he opened yesterday's day page. */
  yesterdayPlay?: boolean;
  /** He has stones and hasn't opened this month's Season stone check. */
  stoneCheckDue?: boolean;
}

export function buildToday({
  settings,
  now,
  routines = [],
  huddleTalked,
  yesterdayPlay,
  stoneCheckDue,
}: TodayInput): TodayPlan {
  const date = toDateKey(now);
  const { state, dayNumber, daysUntilStart } = getAppState(settings, date);
  const dayType = getDayType(settings, date);
  // Worth before work: the Chosen line always comes first.
  const cards: MomentCard[] = [{ type: 'chosen' }];

  if (state === 'before') {
    cards.push({ type: 'countdown', daysUntilStart, previewDay: 1 });
  } else if (state === 'phase1') {
    if (yesterdayPlay && dayNumber >= 2)
      cards.push({ type: 'yesterdayPlay', dayNumber: dayNumber - 1 });
    cards.push({ type: 'inspire', variant: 'phase1Day', dayNumber });
  } else if (state === 'gap') {
    cards.push({ type: 'inspire', variant: 'replay' });
  } else if (dayType === 'rest') {
    if (stoneCheckDue && isFirstRestDayOfMonth(settings, date)) cards.push({ type: 'stoneCheck' });
    cards.push({ type: 'inspire', variant: 'restScripture' });
  } else {
    cards.push({ type: 'inspire', variant: 'short' });
  }

  // Lock in and Reflect only once the app has started (never in the countdown).
  if (state !== 'before') {
    const sessions = sessionsOn(settings, date);
    for (const session of sessions) {
      const { kind, id: sessionId } = session;
      const tipoff = routineFor(routines, 'lockIn', kind, sessionId)?.tipoff ?? session.time;
      const label = sessionLabel(session, sessions, tipoff, date);
      const base = { kind, sessionId, ...(label ? { label } : {}) };
      cards.push({ type: 'lockIn', ...base });
      if (kind === 'practice') {
        cards.push({ type: 'reflect', ...base, unlocked: true });
      } else {
        const unlocksAt = reflectUnlocksAt(settings, tipoff, date);
        const unlocked = now.getTime() >= unlocksAt.getTime();
        cards.push({ type: 'reflect', ...base, unlocksAt, unlocked });
      }
    }
  }

  if (isHuddleTime(settings, now) && !huddleTalked) cards.push({ type: 'huddle' });

  return { date, state, dayType, dayNumber, cards };
}

/** Tells the day's sessions apart. One session needs no label. */
function sessionLabel(
  session: TeamSession,
  sessions: TeamSession[],
  time: string | undefined,
  date: DateKey,
): string | undefined {
  if (sessions.length < 2) return undefined;
  if (time) return formatClock(atLocalTime(date, parseHHMM(time)));
  const same = sessions.filter((t) => t.kind === session.kind);
  if (same.length < 2) return undefined;
  return `${session.kind === 'game' ? 'Game' : 'Practice'} ${same.indexOf(session) + 1}`;
}
