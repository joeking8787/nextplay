import { expect, test } from '@playwright/test';

import { onboard } from './onboard';

import { headingFor } from '../headings';
import { todayKey } from '../../src/lib/dates';

const paths: [string, string][] = [
  ['#/install', 'Install'],
  ['#/welcome', 'Welcome'],
  ['#/setup/parent', 'Parent setup'],
  ['#/setup/athlete', 'Athlete setup'],
  ['#/', 'Today'],
  ['#/day/1', 'Day page'],
  ['#/day/1/stones', 'Stone moment'],
  ['#/day/1/reset', 'Reset rep'],
  ['#/day/1/done', 'Done'],
  [`#/rest/${todayKey()}`, 'Rest day'],
  ['#/lockin/game', 'Lock in'],
  ['#/reflect/practice', 'Reflect'],
  ['#/sos', 'SOS reset'],
  ['#/rough', 'Rough day'],
  ['#/huddle', 'Huddle'],
  ['#/days', 'Days'],
  ['#/videos', 'Videos'],
  ['#/stones', 'Stones'],
  ['#/stones/drill', 'Reset drill'],
  ['#/stones/play/goliath', 'Play card'],
  ['#/stones/stone/brave', 'Stone detail'],
  ['#/journal', 'Journal'],
  ['#/journal/stones', 'My Stones'],
  ['#/settings', 'Settings'],
  ['#/reminders', 'Reminders'],
  ['#/settings/car-ride', 'Car-ride card'],
  ['#/reset', 'SOS reset'],
];

for (const [hash, stub] of paths) {
  const name = headingFor(
    hash
      .slice(1)
      .replace(/^\/day\/1/, '/day/:n')
      .replace('/stone/brave', '/stone/:id')
      .replace('/play/goliath', '/play/:id')
      .replace(/^\/rest\/.*/, '/rest/:date')
      .replace(/^\/reflect\/.*/, '/reflect/:kind'),
    stub,
  );
  test(`${hash} opens and survives a refresh`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    if (hash === '#/') await onboard(page);
    await page.goto(`./${hash}`);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
