import { describe, expect, it } from 'vitest';
import { buildToday, type MomentCard } from '../../src/engine/today';
import { defaultSettings } from '../../src/lib/settings';

const s = { ...defaultSettings(), phase1Start: '2027-01-31' };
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

  it('before start: countdown with Day 1 preview, no routines', () => {
    const p = buildToday({ settings: s, now: at('2027-01-26') }); // a Tuesday
    expect(p.state).toBe('before');
    expect(p.cards).toEqual([
      { type: 'chosen' },
      { type: 'countdown', daysUntilStart: 5, previewDay: 1 },
    ]);
  });

  it('Phase 1 rest: Inspire only (numbered day)', () => {
    const p = buildToday({ settings: s, now: at('2027-02-03') }); // Wed, Day 4
    expect(p.dayType).toBe('rest');
    expect(p.cards).toEqual([
      { type: 'chosen' },
      { type: 'inspire', variant: 'phase1Day', dayNumber: 4 },
    ]);
  });

  it('Phase 1 training before preseasonStart is rest (Inspire only)', () => {
    const early = { ...s, phase1Start: '2027-01-10' };
    expect(types(buildToday({ settings: early, now: at('2027-01-26') }).cards)).toEqual([
      'chosen',
      'inspire:phase1Day',
    ]);
  });

  it('Phase 1 training: Inspire + Lock in + Reflect (practice)', () => {
    const p = buildToday({ settings: s, now: at('2027-02-02') }); // Tue, Day 3
    expect(p.cards).toEqual([
      { type: 'chosen' },
      { type: 'inspire', variant: 'phase1Day', dayNumber: 3 },
      { type: 'lockIn', kind: 'practice', sessionId: 'practice-tue' },
      { type: 'reflect', kind: 'practice', sessionId: 'practice-tue', unlocked: true },
    ]);
  });

  it('Phase 1 has no game days, and Huddle from Day 7 on Sunday evening', () => {
    expect(types(buildToday({ settings: s, now: at('2027-01-31', 19) }).cards)).toEqual([
      'chosen',
      'inspire:phase1Day',
    ]);
    expect(types(buildToday({ settings: s, now: at('2027-02-07', 19) }).cards)).toEqual([
      'chosen',
      'inspire:phase1Day',
      'huddle',
    ]);
  });

  it('gap: replay Inspire, routines on training days', () => {
    const early = { ...s, phase1Start: '2027-01-24' };
    expect(types(buildToday({ settings: early, now: at('2027-02-23') }).cards)).toEqual([
      'chosen',
      'inspire:replay',
      'lockIn:practice',
      'reflect:practice',
    ]);
  });

  it('Season training: short Inspire + Lock in + Reflect', () => {
    expect(types(buildToday({ settings: s, now: at('2027-03-02') }).cards)).toEqual([
      'chosen',
      'inspire:short',
      'lockIn:practice',
      'reflect:practice',
    ]);
  });

  it('Season rest: a Hear God Speak page', () => {
    expect(types(buildToday({ settings: s, now: at('2027-03-03') }).cards)).toEqual([
      'chosen',
      'inspire:restScripture',
    ]);
  });

  it('Season game: game Lock in, Reflect locked until tip-off + 2 h, Huddle in the evening', () => {
    const morning = buildToday({ settings: s, now: at('2027-02-28', 9) });
    expect(types(morning.cards)).toEqual([
      'chosen',
      'inspire:short',
      'lockIn:game',
      'reflect:game',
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
