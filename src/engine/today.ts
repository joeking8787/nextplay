// Today engine: a calendar date → the ordered moment cards for Today (SPEC §2).
// Pure: no storage, no clock except the `now` passed in.
import { toDateKey, type DateKey } from '../lib/dates.ts';
import {
  getAppState,
  getDayType,
  isHuddleTime,
  reflectUnlocksAt,
  type AppStateName,
  type DayType,
  type ScheduleSettings,
} from '../lib/schedule.ts';

export type RoutineKind = 'practice' | 'game';

export type MomentCard =
  | { type: 'chosen' }
  | { type: 'countdown'; daysUntilStart: number; previewDay: 1 }
  | { type: 'inspire'; variant: 'phase1Day'; dayNumber: number }
  | { type: 'inspire'; variant: 'replay' }
  | { type: 'inspire'; variant: 'short' }
  | { type: 'inspire'; variant: 'restScripture' }
  | { type: 'lockIn'; kind: RoutineKind }
  | { type: 'reflect'; kind: RoutineKind; unlocksAt?: Date; unlocked: boolean }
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
  /** Tip-off entered in today's game Lock in, if any. */
  tipoff?: string;
  /** "We talked" already tapped for this week's Huddle. */
  huddleTalked?: boolean;
}

export function buildToday({ settings, now, tipoff, huddleTalked }: TodayInput): TodayPlan {
  const date = toDateKey(now);
  const { state, dayNumber, daysUntilStart } = getAppState(settings, date);
  const dayType = getDayType(settings, date);
  // Worth before work: the Chosen line always comes first.
  const cards: MomentCard[] = [{ type: 'chosen' }];

  if (state === 'before') {
    cards.push({ type: 'countdown', daysUntilStart, previewDay: 1 });
  } else if (state === 'phase1') {
    cards.push({ type: 'inspire', variant: 'phase1Day', dayNumber });
  } else if (state === 'gap') {
    cards.push({ type: 'inspire', variant: 'replay' });
  } else if (dayType === 'rest') {
    cards.push({ type: 'inspire', variant: 'restScripture' });
  } else {
    cards.push({ type: 'inspire', variant: 'short' });
  }

  // Lock in and Reflect only once the app has started (never in the countdown).
  if (state === 'before') {
    // countdown only
  } else if (dayType === 'training') {
    cards.push(
      { type: 'lockIn', kind: 'practice' },
      { type: 'reflect', kind: 'practice', unlocked: true },
    );
  } else if (dayType === 'game') {
    const unlocksAt = reflectUnlocksAt(settings, tipoff, date);
    cards.push(
      { type: 'lockIn', kind: 'game' },
      { type: 'reflect', kind: 'game', unlocksAt, unlocked: now.getTime() >= unlocksAt.getTime() },
    );
  }

  if (isHuddleTime(settings, now) && !huddleTalked) cards.push({ type: 'huddle' });

  return { date, state, dayType, dayNumber, cards };
}
