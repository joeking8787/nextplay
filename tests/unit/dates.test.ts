import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addDays,
  atLocalTime,
  daysBetween,
  isDateKey,
  parseHHMM,
  toDateKey,
  weekday,
} from '../../src/lib/dates';

const originalTz = process.env.TZ;
afterEach(() => {
  process.env.TZ = originalTz;
});

describe('dates', () => {
  it('validates calendar dates', () => {
    expect(isDateKey('2027-02-28')).toBe(true);
    expect(isDateKey('2027-02-29')).toBe(false);
    expect(isDateKey('2028-02-29')).toBe(true);
    expect(isDateKey('2027-2-1')).toBe(false);
  });

  it('crosses month and year boundaries', () => {
    expect(addDays('2027-01-31', 1)).toBe('2027-02-01');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(daysBetween('2027-01-31', '2027-02-28')).toBe(28);
    expect(daysBetween('2027-02-28', '2027-01-31')).toBe(-28);
  });

  it('knows weekdays', () => {
    expect(weekday('2027-01-31')).toBe('sun');
    expect(weekday('2027-02-02')).toBe('tue');
  });

  it('parses HH:MM', () => {
    expect(parseHHMM('18:00')).toBe(1080);
    expect(() => parseHHMM('24:00')).toThrow();
  });

  describe.each(['Australia/Sydney', 'America/New_York', 'Pacific/Auckland'])('DST in %s', (tz) => {
    beforeEach(() => {
      process.env.TZ = tz;
    });

    it('counts calendar days across DST changes', () => {
      // Sydney: DST ends 2027-04-04, starts 2027-10-03. New York: 2027-03-14 / 2027-11-07.
      expect(daysBetween('2027-04-01', '2027-04-08')).toBe(7);
      expect(daysBetween('2027-10-01', '2027-10-08')).toBe(7);
      expect(daysBetween('2027-03-10', '2027-03-17')).toBe(7);
      expect(daysBetween('2027-11-05', '2027-11-12')).toBe(7);
      for (let i = 0; i < 400; i++) {
        const k = addDays('2027-01-01', i);
        expect(toDateKey(atLocalTime(k, 12 * 60))).toBe(k);
      }
    });

    it('uses the local date late at night and early in the morning', () => {
      expect(toDateKey(new Date(2027, 1, 1, 23, 59))).toBe('2027-02-01');
      expect(toDateKey(new Date(2027, 1, 2, 0, 1))).toBe('2027-02-02');
    });
  });
});
