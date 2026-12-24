import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { config, phase1, stones } from '../../src/content/load';
import { buildToday } from '../../src/engine/today';
import { exportData, importData, resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { listEntries, saveThanks } from '../../src/lib/journal';
import { isFirstRestDayOfMonth } from '../../src/lib/schedule';
import { defaultSettings, saveSetting } from '../../src/lib/settings';
import {
  carryStones,
  getMyStones,
  getStonesState,
  saveMyStones,
  setFocus,
  starStone,
  toPick,
  type StonePick,
} from '../../src/lib/stones';
import { getTotals } from '../../src/lib/totals';

const s = defaultSettings(); // Season = 28 Feb 2027
const pick = (stoneId: 'brave' | 'thankful' | 'joyful' | 'respect' | 'honest'): StonePick => ({
  source: 'catalogue',
  stoneId,
});
const own: StonePick = { source: 'custom', name: 'Encourage', godsWay: 'I lift someone up.' };
const texts = async () => (await listEntries()).map((e) => e.text).reverse();
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const h1 = (name: string) => screen.findByRole('heading', { level: 1, name });
const button = (name: string | RegExp) => screen.findByRole('button', { name });
/** Freeze only the clock: IndexedDB and Testing Library still need real timers. */
const onDay = (n: number) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2027, 0, 30 + n, 9));
};

const noon = (n: number) => new Date(2027, 0, 30 + n, 12).toISOString();

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
});
afterEach(() => vi.useRealTimers());

describe('stones data', () => {
  it('writes one journal entry per change, and none when nothing changed', async () => {
    await saveMyStones([pick('brave'), pick('joyful')]);
    await saveMyStones((await getMyStones()).map(toPick));
    await saveMyStones([pick('brave'), pick('respect')]);
    await saveMyStones([pick('brave'), pick('respect'), own]);
    const [, , mine] = await getMyStones();
    await saveMyStones([
      pick('brave'),
      { ...own, name: 'Lift others', slot: mine?.slot } as StonePick,
    ]);
    expect(await texts()).toEqual([
      'Draft stones: Brave, Joyful',
      'Changed Joyful to Respect',
      'Added Encourage',
      'Took out Respect. Changed Encourage to Lift others',
    ]);
    expect((await getMyStones()).map((r) => r.slot)).toEqual([1, 2]);
  });

  it('keeps 1 to 5 stones, and one focus at most', async () => {
    await expect(saveMyStones([])).rejects.toThrow(RangeError);
    await expect(saveMyStones(Array(6).fill(own))).rejects.toThrow(RangeError);
    await saveMyStones([pick('brave'), pick('joyful')]);
    await setFocus(1);
    await setFocus(2);
    expect((await getMyStones()).map((r) => !!r.focus)).toEqual([false, true]);
  });

  it('never changes a total', async () => {
    const before = await getTotals();
    await starStone('brave', true);
    await saveMyStones([pick('brave'), own]);
    await setFocus(1);
    await carryStones();
    await saveThanks('p1-02', '2027-02-01', 'my coach');
    expect(await getTotals()).toEqual(before);
  });

  it('survives export, reset and import; a schema 1 backup leaves stones empty', async () => {
    await saveMyStones([pick('brave'), own]);
    const rows = await getMyStones();
    const backup = JSON.parse(JSON.stringify(await exportData()));
    expect(backup.schema).toBe(2);
    await resetApp();
    expect(await getMyStones()).toEqual([]);
    await importData(backup);
    expect(await getMyStones()).toEqual(rows);

    const { tables } = backup;
    delete tables.myStones;
    await importData({ app: 'nextplay', version: 1, exportedAt: '', tables });
    expect(await getMyStones()).toEqual([]);
    expect(await db.journal.count()).toBe(1);
  });

  it('saves a thank only if he typed one, once per day', async () => {
    await saveThanks('p1-02', '2027-02-01', '  ');
    expect(await db.journal.count()).toBe(0);
    await saveThanks('p1-02', '2027-02-01', 'my coach');
    await saveThanks('p1-02', '2027-02-01', 'my team');
    expect(await texts()).toEqual(['my team']);
  });
});

describe('Today cards', () => {
  const types = (d: string, extra = {}) =>
    buildToday({ settings: s, now: new Date(`${d}T09:00:00`), ...extra }).cards.map((c) => c.type);

  it("shows yesterday's play straight after Chosen, in or out of season", () => {
    expect(types('2027-02-01', { yesterdayPlay: 9 }).slice(0, 2)).toEqual([
      'chosen',
      'yesterdayPlay',
    ]);
    expect(types('2027-03-01', { yesterdayPlay: 9 })).toContain('yesterdayPlay');
    expect(types('2027-02-01')).not.toContain('yesterdayPlay');
  });

  it('offers a stone check on the first Season rest day of a month', () => {
    const due = { stoneCheckDue: true };
    expect(types('2027-03-01', due)).toEqual(['chosen', 'stoneCheck', 'inspire', 'book']);
    expect(types('2027-03-01')).not.toContain('stoneCheck');
    expect(types('2027-03-03', due)).not.toContain('stoneCheck');
    expect(isFirstRestDayOfMonth(s, '2027-02-08')).toBe(false); // before the season
  });

  it("Yesterday's play shows once; Not yet saves nothing, Did it saves one play entry", async () => {
    await db.progress.add({ dayKey: 'p1-01', firstOpenedAt: noon(1) });
    onDay(2);
    const first = open('/');
    fireEvent.click(await button('Not yet'));
    expect(screen.getByText(config.copy.yesterdayPlayNotYetLine ?? '')).toBeInTheDocument();
    expect(first.container.textContent).not.toMatch(/missed/i);
    await waitFor(async () =>
      expect((await db.settings.get('yesterdayPlayShownFor'))?.value).toBe('2027-02-01'),
    );
    expect(await db.journal.count()).toBe(0);
    first.unmount();

    const again = open('/');
    await screen.findByText('1 of 28 done');
    expect(screen.queryByRole('button', { name: 'Not yet' })).toBeNull();
    again.unmount();

    await db.progress.add({ dayKey: 'p1-02', firstOpenedAt: noon(2) });
    const before = await getTotals();
    onDay(3);
    open('/');
    fireEvent.click(await button('Did it'));
    await waitFor(async () => expect(await db.journal.count()).toBe(1));
    expect((await listEntries())[0]).toMatchObject({ type: 'play', text: phase1.days[1]?.doIt });
    expect(await getTotals()).toEqual(before);
  });
});

describe('day pages', () => {
  it('renders a devotion with the reading, second verse, prayer and Today’s play', async () => {
    onDay(13);
    const { container } = open('/day/13');
    await h1('FAITH OVER FEAR');
    expect(container.textContent).toContain('Hear God Speak · Devotion · Day 13 · 4 min');
    const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('1 of 6')).toBeInTheDocument();
    next();
    expect(screen.getByRole('heading', { name: 'Read it slowly' })).toBeInTheDocument();
    expect(screen.getByText('Isaiah 41:10 · BSB')).toBeInTheDocument();
    next();
    expect(screen.getByRole('heading', { name: 'Pray' })).toBeInTheDocument();
    next();
    expect(screen.getByText('“When I am afraid, I put my trust in You”')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByRole('link', { name: 'Next play' })).toHaveAttribute(
      'href',
      '/day/13/reset',
    );
    await waitFor(async () => expect((await getTotals()).daysDone).toBe(1));
  });

  it('saves the thank when he leaves without blurring the field', async () => {
    onDay(2);
    const { unmount } = open('/day/2?step=3');
    await h1("TODAY'S PLAY");
    fireEvent.change(screen.getByLabelText('Thank'), { target: { value: 'my coach' } });
    unmount();
    await waitFor(async () => expect(await texts()).toEqual(['my coach']));
  });

  it('looking ahead does not count; reading to Today\u2019s play does', async () => {
    const look = open('/day/20');
    await h1('STRENGTH AT ZIKLAG');
    await act(() => new Promise((r) => setTimeout(r, 30)));
    expect((await getTotals()).daysDone).toBe(0);
    look.unmount();
    open('/day/20?step=4');
    await h1("TODAY'S PLAY");
    await waitFor(async () => expect((await getTotals()).daysDone).toBe(1));
  });
});

describe('stone moments', () => {
  it('Day 7 saves draft stones, and a sixth asks for a swap', async () => {
    onDay(7);
    open('/day/7/stones');
    const save = await button('Save my draft stones');
    expect(save).toBeDisabled();
    for (const st of stones.stones.slice(0, 6))
      fireEvent.click(screen.getByRole('button', { name: `Pick ${st.name}` }));
    const dialog = screen.getByRole('dialog', { name: 'Swap one out' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'BRAVE' }));
    fireEvent.click(save);
    expect(await screen.findByText(stones.moments.pick.saved)).toBeInTheDocument();
    expect((await getMyStones()).map((r) => r.stoneId)).toEqual([
      stones.stones[5]?.id,
      ...stones.stones.slice(1, 5).map((x) => x.id),
    ]);
    expect((await getStonesState()).status).toBe('draft');
    expect(await db.journal.count()).toBe(1);
  });

  it.each([14, 21, 24, 28])('Day %i opens the picker when he has no stones', async (n) => {
    onDay(n);
    open(`/day/${n}/stones`);
    await h1(stones.moments.pick.title);
  });

  it('Days 14, 24 and 28 show their own moment once he has stones', async () => {
    await saveMyStones([pick('brave'), pick('honest')]);
    onDay(28);
    const check = open('/day/14/stones');
    await h1('STONE CHECK');
    expect(screen.getByRole('link', { name: 'Keep my stones' })).toHaveAttribute(
      'href',
      '/day/14/reset',
    );
    check.unmount();

    const season = open('/day/24/stones');
    fireEvent.click(await button(/^HONEST: the one/));
    fireEvent.click(await button(stones.moments.season.button));
    await waitFor(async () => expect((await getMyStones())[1]?.focus).toBe(true));
    season.unmount();

    open('/day/28/stones');
    fireEvent.click(await button(stones.moments.carry.button));
    await h1('Ball · Blow · Next');
    expect((await getStonesState()).status).toBe('carried');
    expect(await texts()).toEqual(['Draft stones: Brave, Honest']);
  });

  it('he can add, rename and delete his own stone; it shows no verse', async () => {
    const page = open('/journal/stones');
    const type = (label: RegExp, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(await button('+ My own stone'));
    type(/^Name/, 'Encourage');
    type(/^God's way/, 'I lift someone up.');
    fireEvent.click(await button('Add it'));
    fireEvent.click(await button('Save my draft stones'));
    await screen.findByText(stones.moments.pick.saved);
    fireEvent.click(await button('Edit Encourage'));
    type(/^Name/, 'Lift others');
    fireEvent.click(await button('Done'));
    fireEvent.click(await button('Save my draft stones'));
    await waitFor(async () => expect((await getMyStones())[0]?.name).toBe('Lift others'));
    page.unmount();

    const detail = open('/stones/stone/own-1');
    await h1('Lift others');
    expect(screen.getByText('My own stone')).toBeInTheDocument();
    expect(detail.container.textContent).not.toContain('BSB');
    detail.unmount();

    open('/journal/stones');
    fireEvent.click(await button('Delete Lift others'));
    fireEvent.click(await button('Pick BRAVE'));
    fireEvent.click(await button('Save'));
    await waitFor(async () => expect((await getMyStones())[0]?.stoneId).toBe('brave'));
  });
});

it('Lock in offers a stone only once he has some, and never saves the choice', async () => {
  const none = open('/lockin/practice');
  await h1('LOCK IN');
  expect(screen.queryByText(stones.moments.lockIn.prompt)).toBeNull();
  none.unmount();
  await saveMyStones([pick('brave')]);
  open('/lockin/practice');
  fireEvent.click(await button('BRAVE'));
  expect(screen.getByText(/God's way: When I've missed my last three/)).toBeInTheDocument();
  fireEvent.click(await button('Lock in. Go play.'));
  await waitFor(async () => expect(await db.routines.count()).toBe(1));
  expect(JSON.stringify(await db.routines.toArray())).not.toMatch(/brave/i);
});
