import { expect, test } from '@playwright/test';

const paths: [string, string][] = [
  ['#/welcome', 'Welcome'],
  ['#/setup/parent', 'Parent setup'],
  ['#/setup/athlete', 'Athlete setup'],
  ['#/', 'Today'],
  ['#/day/5', 'Day page'],
  ['#/day/5/reset', 'Reset rep'],
  ['#/day/5/done', 'Done'],
  ['#/rest/2027-03-01', 'Rest day'],
  ['#/lockin/game', 'Lock in'],
  ['#/reflect/practice', 'Reflect'],
  ['#/sos', 'SOS reset'],
  ['#/rough', 'Rough day'],
  ['#/huddle', 'Huddle'],
  ['#/days', 'Days'],
  ['#/stones', 'Stones'],
  ['#/stones/drill', 'Reset drill'],
  ['#/stones/play/goliath', 'Play card'],
  ['#/journal', 'Journal'],
  ['#/settings', 'Settings'],
  ['#/settings/car-ride', 'Car-ride card'],
  ['#/reset', 'SOS reset'],
];

for (const [hash, name] of paths) {
  test(`${hash} opens and survives a refresh`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(`./${hash}`);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
