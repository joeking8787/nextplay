import { expect, test } from '@playwright/test';

import { onboard } from './onboard';

import { todayKey } from '../../src/lib/dates';

test('loads in Airplane mode after one visit', async ({ page, context, browserName }) => {
  // Playwright's WebKit can't emulate offline while a service worker serves the
  // page (navigation fails with "WebKit encountered an internal error").
  // iPhone Safari is checked by hand: Add to Home Screen, then Airplane mode.
  test.skip(browserName === 'webkit', 'Offline emulation with a service worker is Chromium-only');

  await onboard(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();

  // Wait until the service worker has precached the shell and controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
      );
    }
  });

  await context.setOffline(true);
  const failed: string[] = [];
  page.on('requestfailed', (r) => failed.push(r.url()));
  for (const hash of [
    '#/',
    '#/install',
    '#/day/1',
    '#/day/1?step=3',
    '#/day/1/stones',
    '#/day/1/reset',
    '#/day/1/done',
    `#/rest/${todayKey()}`,
    '#/lockin/game',
    '#/lockin/test',
    '#/reflect/practice',
    '#/sos',
    '#/rough',
    '#/huddle',
    '#/days',
    '#/videos',
    '#/stones',
    '#/stones/drill',
    '#/stones/play/goliath',
    '#/stones/stone/brave',
    '#/journal',
    '#/journal/stones',
    '#/settings',
    '#/settings/car-ride',
  ]) {
    await page.goto(`./${hash}`);
    await page.reload();
    await expect(page.locator('h1')).toBeVisible();
    // Every scene on the screen decodes from the cache.
    await expect
      .poll(() => page.$$eval('img', (l) => l.filter((i) => !i.complete || !i.naturalWidth).length))
      .toBe(0);
  }
  for (const font of ['16px Inter', '700 16px "Barlow Condensed"', 'italic 16px "Source Serif 4"'])
    expect(await page.evaluate((f) => document.fonts.load(f).then((l) => l.length), font)).toBe(1);
  expect(failed).toEqual([]);
});

test('serves the web app manifest', async ({ request }) => {
  const res = await request.get('./manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest).toMatchObject({
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#0A0F16',
    background_color: '#0A0F16',
  });
});
