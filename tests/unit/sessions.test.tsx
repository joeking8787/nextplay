// Any number of practices and games in a week: Settings, Today, Lock in and Reflect.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { saveLockIn } from '../../src/lib/routines';
import { loadSettings, saveSetting } from '../../src/lib/settings';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const at = (h: number) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2027, 2, 6, h)); // a Season Saturday
};
const links = () => screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '');

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
  await saveSetting('phase1Start', '2027-01-31');
  await saveSetting('installAsked', true);
});
afterEach(() => vi.useRealTimers());

describe('Settings', () => {
  it('adds, changes and removes games with no limit', async () => {
    open('/settings');
    const games = await screen.findByRole('group', { name: 'Games each week' });
    for (let n = 2; n <= 9; n++) {
      fireEvent.click(within(games).getByRole('button', { name: 'Add a game' }));
      await within(games).findByLabelText(`Game ${n} day`);
    }
    fireEvent.change(within(games).getByLabelText('Game 2 day'), { target: { value: 'sat' } });
    fireEvent.change(within(games).getByLabelText('Game 2 tip-off (optional)'), {
      target: { value: '09:30' },
    });
    fireEvent.click(within(games).getByRole('button', { name: 'Remove game 1' }));
    await waitFor(async () => {
      const saved = (await loadSettings()).sessions.filter((t) => t.kind === 'game');
      expect(saved).toHaveLength(8);
      expect(saved[0]).toMatchObject({ day: 'sat', time: '09:30' });
    });
  });
});

describe('a day with two games and a practice', () => {
  beforeEach(() =>
    saveSetting('sessions', [
      { id: 'a', kind: 'game', day: 'sat', time: '09:00' },
      { id: 'b', kind: 'game', day: 'sat', time: '15:00' },
      { id: 'p', kind: 'practice', day: 'sat', time: '12:00' },
    ]),
  );

  it('Today lists each one, and finishing one leaves the others open', async () => {
    at(8);
    await saveLockIn({ date: '2027-03-06', kind: 'game', sessionId: 'a' });
    open('/');
    await screen.findByText(/^3:00 pm · Before the game/i);
    await waitFor(() => expect(links()).not.toContain('/lockin/game?session=a'));
    expect(links()).toEqual(
      expect.arrayContaining([
        '/reflect/game?session=a',
        '/lockin/practice?session=p',
        '/lockin/game?session=b',
      ]),
    );
  });

  it('each Reflect unlocks from its own tip-off and saves to its own game', async () => {
    at(12);
    const second = open('/reflect/game?session=b');
    expect(await screen.findByText(/^Opens at 5:00 pm/)).toBeInTheDocument();
    second.unmount();
    open('/reflect/game?session=a');
    const done = await screen.findByRole('button', { name: 'Done. Next play.' });
    expect(done).toBeEnabled();
    fireEvent.click(done);
    await waitFor(async () => expect(await db.routines.count()).toBe(1));
    expect((await db.routines.toArray())[0]).toMatchObject({ kind: 'game', sessionId: 'a' });
  });
});
