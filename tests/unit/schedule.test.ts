import { describe, expect, it } from 'vitest';
import { addDays } from '../../src/lib/dates';
import {
  getAppState,
  getDayType,
  sessionsOn,
  isHuddleTime,
  isReflectUnlocked,
  isWelcomeBack,
  reflectUnlocksAt,
  type ScheduleSettings,
} from '../../src/lib/schedule';
import { defaultSettings } from '../../src/lib/settings';

const s: ScheduleSettings = { ...defaultSettings(), phase1Start: '2027-01-31' };
const at = (key: string, hh: number, mm = 0): Date => {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, hh, mm);
};

describe('defaults', () => {
  it('starts Phase 1 today', () => {
    expect(defaultSettings(undefined, undefined, '2026-12-24').phase1Start).toBe('2026-12-24');
    expect(s.phase1Length).toBe(28);
    expect(s.preseasonStart).toBe('2027-02-01');
    expect(s.gradingStart).toBe('2027-02-28');
  });
});

describe('getAppState', () => {
  it('the day before start is "before" with a countdown', () => {
    expect(getAppState(s, '2027-01-30')).toMatchObject({
      state: 'before',
      daysUntilStart: 1,
      dayNumber: 0,
    });
    expect(getAppState(s, '2026-12-21')).toMatchObject({ state: 'before', daysUntilStart: 41 });
  });
  it('Day 1 and Day 28', () => {
    expect(getAppState(s, '2027-01-31')).toMatchObject({
      state: 'phase1',
      dayNumber: 1,
      daysUntilStart: 0,
    });
    expect(getAppState(s, '2027-02-27')).toMatchObject({ state: 'phase1', dayNumber: 28 });
  });
  it('grading day is Season mode', () => {
    expect(getAppState(s, '2027-02-28')).toMatchObject({ state: 'phase2', dayNumber: 29 });
  });
  it('the gap between Day 28 and grading', () => {
    const early = { ...s, phase1Start: '2027-01-24' };
    expect(getAppState(early, '2027-02-20')).toMatchObject({ state: 'phase1', dayNumber: 28 });
    expect(getAppState(early, '2027-02-21')).toMatchObject({ state: 'gap' });
    expect(getAppState(early, '2027-02-27')).toMatchObject({ state: 'gap' });
    expect(getAppState(early, '2027-02-28')).toMatchObject({ state: 'phase2' });
  });
  it('recalculates when the start date moves to the past or future', () => {
    const past = { ...s, phase1Start: '2026-12-01' };
    expect(getAppState(past, '2026-12-21')).toMatchObject({ state: 'phase1', dayNumber: 21 });
    const future = { ...s, phase1Start: '2027-02-07' };
    expect(getAppState(future, '2027-01-31')).toMatchObject({ state: 'before', daysUntilStart: 7 });
    expect(getAppState(future, '2027-02-07')).toMatchObject({ state: 'phase1', dayNumber: 1 });
  });
  it('counts across a month boundary', () => {
    expect(getAppState(s, '2027-02-01').dayNumber).toBe(2);
    const dec = { ...s, phase1Start: '2026-12-20' };
    expect(getAppState(dec, '2027-01-02').dayNumber).toBe(14);
  });
});

describe('getDayType', () => {
  it('a training day before preseasonStart is rest, after it is training', () => {
    const early = { ...s, phase1Start: '2027-01-10' };
    expect(getDayType(early, '2027-01-26')).toBe('rest'); // Tue before preseason
    expect(getDayType(early, '2027-02-02')).toBe('training'); // Tue after
  });
  it('non-training days are rest', () => {
    expect(getDayType(s, '2027-02-03')).toBe('rest'); // Wed
  });
  it('Sunday is game day only in Season mode', () => {
    expect(getDayType(s, '2027-02-21')).toBe('rest'); // Phase 1 Sunday
    expect(getDayType(s, '2027-02-28')).toBe('game'); // grading day
    expect(getDayType(s, '2027-03-07')).toBe('game');
  });
  it('follows the parents\u2019 training days', () => {
    const mwf: ScheduleSettings = {
      ...s,
      sessions: (['mon', 'wed', 'fri'] as const).map((day) => ({ id: day, kind: 'practice', day })),
    };
    expect(getDayType(mwf, '2027-02-03')).toBe('training');
    expect(getDayType(mwf, '2027-02-02')).toBe('rest');
  });
});

describe('sessionsOn', () => {
  const week: ScheduleSettings = {
    ...s,
    sessions: [
      { id: 'g2', kind: 'game', day: 'sat', time: '15:00' },
      { id: 'g-usual', kind: 'game', day: 'sat' }, // default tip-off, 18:00
      { id: 'g1', kind: 'game', day: 'sat', time: '09:00' },
      { id: 'p1', kind: 'practice', day: 'sat', time: '12:00' },
      { id: 'g3', kind: 'game', day: 'wed' },
    ],
  };
  const ids = (key: string) => sessionsOn(week, key).map((t) => t.id);
  it('holds any number of practices and games on a day, earliest first', () => {
    expect(ids('2027-03-06')).toEqual(['g1', 'p1', 'g2', 'g-usual']);
    expect(getDayType(week, '2027-03-06')).toBe('game');
    expect(getDayType(week, '2027-03-03')).toBe('game');
    expect(getDayType(week, '2027-03-07')).toBe('rest');
  });
  it('shows only the practices before the Season starts', () => {
    expect(ids('2027-02-06')).toEqual(['p1']);
    expect(getDayType(week, '2027-02-06')).toBe('training');
    expect(ids('2027-01-30')).toEqual([]); // before preseason
  });
});

describe('isHuddleTime', () => {
  it('a Sunday before Phase 1 Day 7 has no Huddle', () => {
    expect(isHuddleTime(s, at('2027-01-31', 19))).toBe(false); // Day 1
  });
  it('a Sunday from Day 7 has Huddle after huddleFrom', () => {
    expect(getAppState(s, '2027-02-07').dayNumber).toBe(8);
    expect(isHuddleTime(s, at('2027-02-07', 16, 59))).toBe(false);
    expect(isHuddleTime(s, at('2027-02-07', 17, 0))).toBe(true);
    const day7 = { ...s, phase1Start: '2027-02-01' }; // Sunday 2027-02-07 is Day 7
    expect(isHuddleTime(day7, at('2027-02-07', 18))).toBe(true);
    const day6 = { ...s, phase1Start: '2027-02-02' };
    expect(isHuddleTime(day6, at('2027-02-07', 18))).toBe(false);
  });
  it('Season mode Sundays have Huddle; other days never', () => {
    expect(isHuddleTime(s, at('2027-03-07', 20))).toBe(true);
    expect(isHuddleTime(s, at('2027-03-08', 20))).toBe(false);
  });
});

describe('game Reflect unlock', () => {
  const sun = '2027-03-07';
  it('unlocks 2 hours after the default tip-off', () => {
    expect(reflectUnlocksAt(s, undefined, sun).getTime()).toBe(at(sun, 20).getTime());
    expect(isReflectUnlocked(s, undefined, sun, at(sun, 19, 59))).toBe(false);
    expect(isReflectUnlocked(s, undefined, sun, at(sun, 20))).toBe(true);
  });
  it('uses the entered tip-off', () => {
    expect(isReflectUnlocked(s, '14:30', sun, at(sun, 16, 29))).toBe(false);
    expect(isReflectUnlocked(s, '14:30', sun, at(sun, 16, 30))).toBe(true);
  });
  it('a late tip-off unlocks after midnight', () => {
    expect(reflectUnlocksAt(s, '23:00', sun).getTime()).toBe(at(addDays(sun, 1), 1).getTime());
  });
});

describe('isWelcomeBack', () => {
  it('after 3+ days away only', () => {
    expect(isWelcomeBack(undefined, '2027-02-10', 3)).toBe(false);
    expect(isWelcomeBack('2027-02-08', '2027-02-10', 3)).toBe(false);
    expect(isWelcomeBack('2027-02-07', '2027-02-10', 3)).toBe(true);
    expect(isWelcomeBack('2027-01-30', '2027-02-02', 3)).toBe(true);
  });
});
