import { expect, test } from '@playwright/test';

test('loads in Airplane mode after one visit', async ({ page, context }) => {
  await page.goto('./#/');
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
  for (const [hash, name] of [
    ['#/', 'Today'],
    ['#/stones/drill', 'Reset drill'],
    ['#/sos', 'SOS reset'],
  ] as const) {
    await page.goto(`./${hash}`);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});

test('serves the web app manifest', async ({ request }) => {
  const res = await request.get('./manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest).toMatchObject({
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#0369A1',
    background_color: '#F0F8FF',
  });
});
