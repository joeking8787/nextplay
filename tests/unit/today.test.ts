import { describe, expect, it } from 'vitest';
import { buildToday, type MomentCard } from '../../src/engine/today';
import { defaultSettings } from '../../src/lib/settings';

const s = defaultSettings();
const at = (key: string, hh = 9, mm = 0): Date => {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, hh, mm);
};
const types = (cards: MomentCard[]): string[] =>
  cards.map((c) =>
    'kind' in c ? `${c.type}:${c.kind}` : 'variant' in c ? `${c.type}:${c.variant}` : c.type,
  );

describe('Today engine (SPEC §2 day-type table)', () => {
  it('always opens with the Chosen line', () => {
    for (let i = -5; i < 60; i++) {
      const d = new Date(2027, 0, 31 + i, 12);
      expect(buildToday({ settings: s, now: d }).cards[0]).toEqual({ type: 'chosen' });
    }
  });

  it('before preseason: only the book, even on a practice weekday', () => {
    const p = buildToday({ settings: s, now: at('2027-01-26'), bookDay: 5 }); // a Tuesday
    expect(p.dayType).toBe('rest');
    expect(p.cards).toEqual([{ type: 'chosen' }, { type: 'book', dayNumber: 5 }]);
  });

  it('preseason training: Lock in + Reflect (practice), then the book', () => {
    const p = buildToday({ settings: s, now: at('2027-02-02'), bookDay: 3 });
    expect(p.cards).toEqual([
      { type: 'chosen' },
      { type: 'lockIn', kind: 'practice', sessionId: 'practice-tue' },
      { type: 'reflect', kind: 'practice', sessionId: 'practice-tue', unlocked: true },
      { type: 'book', dayNumber: 3 },
    ]);
  });

  it('no game before the season, and Huddle every Sunday evening', () => {
    expect(types(buildToday({ settings: s, now: at('2027-01-31', 19) }).cards)).toEqual([
      'chosen',
      'huddle',
      'book',
    ]);
  });

  it('the two streams are independent: his place in the book changes no habit', () => {
    for (let i = 0; i < 60; i++) {
      const now = new Date(2027, 0, 20 + i, 19);
      const habits = (bookDay?: number) =>
        buildToday({ settings: s, now, bookDay }).cards.filter((c) => c.type !== 'book');
      expect(habits(1)).toEqual(habits(20));
      expect(habits()).toEqual(habits(20));
      expect(buildToday({ settings: s, now, bookDay: 9 }).cards.at(-1)).toEqual({
        type: 'book',
        dayNumber: 9,
      });
    }
  });

  it('Season training: short Inspire + Lock in + Reflect', () => {
    expect(types(buildToday({ settings: s, now: at('2027-03-02') }).cards)).toEqual([
      'chosen',
      'inspire:short',
      'lockIn:practice',
      'reflect:practice',
      'book',
    ]);
  });

  it('Season rest: a Hear God Speak page', () => {
    expect(types(buildToday({ settings: s, now: at('2027-03-03') }).cards)).toEqual([
      'chosen',
      'inspire:restScripture',
      'book',
    ]);
  });

  it('Season game: game Lock in, Reflect locked until tip-off + 2 h, Huddle in the evening', () => {
    const morning = buildToday({ settings: s, now: at('2027-02-28', 9) });
    expect(types(morning.cards)).toEqual([
      'chosen',
      'inspire:short',
      'lockIn:game',
      'reflect:game',
      'book',
    ]);
    const reflect = morning.cards[3] as Extract<MomentCard, { type: 'reflect' }>;
    expect(reflect.unlocked).toBe(false);
    expect(reflect.unlocksAt?.getTime()).toBe(at('2027-02-28', 20).getTime());

    const evening = buildToday({ settings: s, now: at('2027-02-28', 20, 5) });
    expect(types(evening.cards)).toEqual([
      'chosen',
      'inspire:short',
      'lockIn:game',
      'reflect:game',
      'huddle',
      'book',
    ]);
    expect((evening.cards[3] as Extract<MomentCard, { type: 'reflect' }>).unlocked).toBe(true);

    const early = buildToday({
      settings: s,
      now: at('2027-02-28', 15),
      routines: [
        { date: '2027-02-28', moment: 'lockIn', kind: 'game', tipoff: '12:30', createdAt: '' },
      ],
    });
    expect((early.cards[3] as Extract<MomentCard, { type: 'reflect' }>).unlocked).toBe(true);
  });
});
