import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it } from 'vitest';

import { App } from '../../src/App';
import { phase1 } from '../../src/content/load';
import { resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { saveSetting } from '../../src/lib/settings';
import { markDayDone } from '../../src/lib/totals';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const book = async () => within(await screen.findByRole('region', { name: 'Your book' }));
const pages = (b: Awaited<ReturnType<typeof book>>) =>
  b.getAllByRole('link').map((a) => a.getAttribute('href'));

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
});

it('starts at Day 1, and carries on from a day he skipped ahead to', async () => {
  const first = open('/');
  expect(pages(await book())).toEqual(['/day/1', '/days']);
  first.unmount();

  const day = open('/day/12');
  for (let i = 0; i < 6 && !screen.queryByRole('link', { name: 'Next play' }); i++)
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
  await waitFor(async () => expect(await db.progress.count()).toBe(1));
  day.unmount();

  open('/');
  expect(pages(await book())).toEqual(['/day/13', '/days']);
});

it('stays open to re-read once all 28 are read', async () => {
  for (const d of phase1.days) await markDayDone(`p1-${String(d.day).padStart(2, '0')}`);
  open('/');
  const b = await book();
  expect(await b.findByText('28 of 28 done')).toBeInTheDocument();
  expect(pages(b)).toEqual(['/days', '/days']);
});
