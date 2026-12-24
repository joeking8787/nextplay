import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { phase2 } from '../../src/content/load';
import { buildToday } from '../../src/engine/today';
import { resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { toggleKept, listKept } from '../../src/lib/journal';
import { addPlay } from '../../src/lib/plays';
import { saveReflect } from '../../src/lib/routines';
import { isReflectUnlocked } from '../../src/lib/schedule';
import {
  huddleQuestion,
  huddleTalkedThisWeek,
  markHuddleTalked,
  restPageFor,
  seasonWeek,
  shortInspireFor,
} from '../../src/lib/season';
import { defaultSettings, loadSettings, saveSetting } from '../../src/lib/settings';
import { addGiants, getTotals } from '../../src/lib/totals';
import { addDays } from '../../src/lib/dates';
import { Huddle } from '../../src/pages/Huddle';

const at = (d: string, hm = '09:00') => new Date(`${d}T${hm}:00`);
const s = defaultSettings();
const refOf = (p: Awaited<ReturnType<typeof restPageFor>>) =>
  p.kind === 'kept' ? p.card.verseRef : p.day.verse.ref;

describe('M6 Season mode', () => {
  beforeEach(() => resetApp());

  it('switches to Season mode on 28 Feb 2027 with no action', () => {
    expect(buildToday({ settings: s, now: at('2027-02-27') }).state).toBe('preseason');
    const p = buildToday({ settings: s, now: at('2027-02-28') });
    expect(p.state).toBe('season');
    expect(p.dayType).toBe('game');
    expect(p.cards.map((c) => c.type)).toEqual(['chosen', 'inspire', 'lockIn', 'reflect', 'book']);
    expect(seasonWeek(s, '2027-02-28')).toBe(1);
    expect(seasonWeek(s, '2027-03-07')).toBe(2);
  });

  it('Season training and rest days pick the right Inspire', () => {
    const tue = buildToday({ settings: s, now: at('2027-03-02') });
    expect(tue.cards[1]).toEqual({ type: 'inspire', variant: 'short' });
    const mon = buildToday({ settings: s, now: at('2027-03-01') });
    expect(mon.cards).toEqual([
      { type: 'chosen' },
      { type: 'inspire', variant: 'restScripture' },
      { type: 'book' },
    ]);
  });

  it('game Reflect is locked at tip-off + 1 h 59 min and open at + 2 h', () => {
    const reflect = (hm: string, tipoff?: string) =>
      buildToday({
        settings: s,
        now: at('2027-02-28', hm),
        routines: [{ date: '2027-02-28', moment: 'lockIn', kind: 'game', tipoff, createdAt: '' }],
      }).cards.find((c) => c.type === 'reflect');
    expect(reflect('19:59')).toMatchObject({ unlocked: false });
    expect(reflect('20:00')).toMatchObject({ unlocked: true });
    expect(reflect('17:29', '15:30')).toMatchObject({ unlocked: false });
    expect(reflect('17:30', '15:30')).toMatchObject({ unlocked: true });
    expect(isReflectUnlocked(s, undefined, '2027-02-28', at('2027-02-28', '19:59'))).toBe(false);
  });

  it('rest days never repeat a verse until all 12 have shown', async () => {
    const refs: string[] = [];
    for (let i = 0; i < 12; i++) refs.push(refOf(await restPageFor(addDays('2027-03-01', i))));
    expect(new Set(refs).size).toBe(12);
    expect(refs[0]).toBe(phase2.restDays[0]?.verse.ref);
    expect(refOf(await restPageFor('2027-03-13'))).toBe(refs[0]); // cycle starts again
  });

  it('rest days show kept cards first, and stay the same all day', async () => {
    const first = await restPageFor('2027-03-01');
    expect(first.kind).toBe('rest');
    await toggleKept({ sourceId: 'game-01', verseRef: '1 Samuel 17:47', verseText: 'x' });
    const kept = await restPageFor('2027-03-02');
    expect(kept).toMatchObject({ kind: 'kept', card: { sourceId: 'game-01' } });
    expect(await restPageFor('2027-03-02')).toEqual(kept);
    // The kept verse is not shown again this cycle.
    expect((await restPageFor('2027-03-03')).kind).toBe('rest');
  });

  it('short Inspire uses a kept card first, else gameDayCards in order', async () => {
    expect(await shortInspireFor('2027-03-02')).toMatchObject({
      kind: 'game',
      card: { id: phase2.gameDayCards[0]?.id },
    });
    expect(await shortInspireFor('2027-03-04')).toMatchObject({
      card: { id: phase2.gameDayCards[1]?.id },
    });
    await toggleKept({ sourceId: 'p1-03', verseRef: 'Psalm 139:14', verseText: 'x' });
    expect((await shortInspireFor('2027-03-06')).kind).toBe('kept');
  });

  it('Huddle asks one question a week, before the season and from gradingStart', () => {
    const q = phase2.huddleQuestions;
    const before = q.map((_, i) => huddleQuestion(s, addDays('2026-08-02', i * 7)));
    expect(new Set(before)).toEqual(new Set(q));
    expect(huddleQuestion(s, '2027-02-28')).toBe(q[0]); // Season week 1
    expect(huddleQuestion(s, '2027-03-07')).toBe(q[1]);
    expect(huddleQuestion(s, '2027-03-09')).toBe(q[1]); // same week's question on Tuesday
  });

  it('Huddle card shows on Sunday after huddleFrom, until "We talked"', async () => {
    const huddle = (hm: string, talked?: boolean) =>
      buildToday({ settings: s, now: at('2027-02-28', hm), huddleTalked: talked }).cards.some(
        (c) => c.type === 'huddle',
      );
    expect(huddle('16:59')).toBe(false);
    expect(huddle('17:00')).toBe(true);
    await markHuddleTalked(s, '2027-02-28');
    expect(await huddleTalkedThisWeek(s, '2027-02-28')).toBe(true);
    expect(huddle('17:00', true)).toBe(false);
    expect(await huddleTalkedThisWeek(s, '2027-03-07')).toBe(false); // next week
  });

  it('Huddle stores no answer: "We talked" is the only thing saved', async () => {
    const puts = db.tables.flatMap((t) =>
      (['add', 'put', 'update', 'bulkAdd', 'bulkPut'] as const).map((m) =>
        vi.spyOn(t as unknown as Record<string, () => unknown>, m),
      ),
    );
    render(
      <MemoryRouter>
        <Huddle />
      </MemoryRouter>,
    );
    const btn = await screen.findByRole('button', { name: 'We talked' });
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toContain('We talked');
    fireEvent.click(btn);
    await waitFor(async () => expect(await db.rotation.count()).toBe(1));
    const rows = await db.rotation.toArray();
    expect(rows[0]?.key).toBe('huddle:talked');
    expect(typeof rows[0]?.value).toBe('string');
    for (const t of ['journal', 'routines', 'totals', 'progress'] as const)
      expect(await db.table(t).count()).toBe(0);
    puts.forEach((p) => p.mockRestore());
  });

  it('new season dates keep totals, kept cards and plays, and restart the engine', async () => {
    await addGiants(3, { goliath: true });
    await saveReflect({ date: '2027-03-02', kind: 'practice', repsLogged: 2, target: 3 });
    await toggleKept({ sourceId: 'rest-01', verseRef: 'Joshua 1:9', verseText: 'x' });
    await addPlay({ name: 'Trials', if: 'a', say: 'b', do: ['c'], countsAs: 'giant' });
    const before = await getTotals();

    await saveSetting('preseasonStart', '2028-02-01');
    await saveSetting('gradingStart', '2028-02-27');
    const next = await loadSettings();

    expect(await getTotals()).toEqual(before);
    expect(await listKept()).toHaveLength(1);
    expect(await db.plays.count()).toBe(1);
    expect(buildToday({ settings: next, now: at('2028-02-26') }).state).toBe('preseason');
    const day1 = buildToday({ settings: next, now: at('2028-02-27') });
    expect(day1).toMatchObject({ state: 'season', dayType: 'game' });
    expect(seasonWeek(next, '2028-02-27')).toBe(1);
    expect(huddleQuestion(next, '2028-02-27')).toBe(phase2.huddleQuestions[0]);
  });
});
