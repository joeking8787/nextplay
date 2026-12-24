import 'fake-indexeddb/auto';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { db } from '../../src/lib/db';
import { loadSettings, saveSetting } from '../../src/lib/settings';

const openOn = (y: number, m: number, d: number, path = '/') => {
  vi.setSystemTime(new Date(y, m - 1, d, 9));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  await Promise.all(db.tables.map((t) => t.clear()));
});
afterEach(() => vi.useRealTimers());

it('the first open is Day 1, and later opens carry on from it', async () => {
  await saveSetting('onboarded', true);
  const first = openOn(2026, 12, 24);
  expect(await screen.findByText('Day 1 of 28')).toBeTruthy();
  expect((await loadSettings()).phase1Start).toBe('2026-12-24');
  first.unmount();

  openOn(2026, 12, 25);
  expect(await screen.findByText('Day 2 of 28')).toBeTruthy();
  expect((await loadSettings()).phase1Start).toBe('2026-12-24');
});

it('looking at setup does not start Day 1', async () => {
  openOn(2026, 12, 24, '/setup/parent');
  await screen.findByLabelText('Practice 1 day');
  expect(screen.queryByLabelText('Day 1 of Phase 1')).toBeNull();
  expect(await db.settings.get('phase1Start')).toBeUndefined();
});

it('keeps a Day 1 the parents chose', async () => {
  await saveSetting('onboarded', true);
  await saveSetting('phase1Start', '2026-12-20');
  openOn(2026, 12, 24);
  expect(await screen.findByText('Day 5 of 28')).toBeTruthy();
});
