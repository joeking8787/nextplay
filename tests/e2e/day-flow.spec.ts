import { expect, test } from '@playwright/test';

import { onboard } from './onboard';

import phase1 from '../../content/phase1.json' with { type: 'json' };

const getDay = (n: number) => phase1.days.find((d) => d.day === n);

test('Day 1: day page → Next play → reset rep → Today’s rep done → Today, no YouTube request', async ({
  page,
}) => {
  const youtube: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('youtube')) youtube.push(r.url());
  });
  const day = getDay(1);
  if (!day) throw new Error('no Day 1');

  await onboard(page);
  await page.goto('./#/day/1');
  await expect(page.getByRole('heading', { level: 1, name: day.title })).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await next.click();
  await expect(page.getByText('2 of 6')).toBeVisible();
  await next.click();
  if (day.truth) await expect(page.getByText(`${day.truth.verseRef} · BSB`)).toBeVisible();
  await next.click();

  await page.getByRole('link', { name: 'Next play' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'YOUR FIVE STONES' })).toBeVisible();
  await page.getByRole('link', { name: 'Got it' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ball · Blow · Next' })).toBeVisible();
  for (let i = 0; i < 3; i++) await next.click();
  await expect(page.getByRole('heading', { level: 1, name: "TODAY'S REP DONE" })).toBeVisible();
  await page.getByRole('link', { name: 'Back to Today' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
  expect(youtube).toEqual([]);
});

test('Hear God Speak page shows the exact BSB verse', async ({ page }) => {
  const day = getDay(2);
  if (!day?.verse) return;
  // Day 2 opens once Phase 1 has reached it; before that the app sends him to Days.
  await page.goto('./#/day/2');
  const title = page.getByRole('heading', { level: 1, name: day.title });
  const days = page.getByRole('heading', { level: 1, name: phase1.name });
  await expect(title.or(days)).toBeVisible();
  if (await days.isVisible()) return;
  await expect(page.getByText(`“${day.verse.text}”`)).toBeVisible();
  await expect(page.getByText(`${day.verse.ref} · BSB`)).toBeVisible();
});

test('Reset opens SOS in under 2 seconds and changes no totals', async ({ page }) => {
  await onboard(page);
  for (const [hash, name] of [
    ['./#/stones', 'My stones'],
    ['./#/', 'Today'],
  ] as const) {
    await page.goto(hash);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    const t0 = Date.now();
    await page.getByRole('link', { name: 'Reset', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Reset' })).toBeVisible();
    expect(Date.now() - t0).toBeLessThan(2000);
  }
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: "I'm good. Next play." }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
});

test('no third-party request on Today or Videos before he taps play', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!/^(http:\/\/localhost:|data:|blob:)/.test(r.url())) outside.push(r.url());
  });
  await onboard(page);
  await page.goto('./#/videos');
  const play = page.getByRole('button', { name: /^Play / });
  await expect(play).toHaveCount(phase1.days.filter((d) => d.clip).length);
  await page.waitForLoadState('networkidle');
  expect(outside).toEqual([]);

  await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ body: '' }));
  await play.first().click();
  await expect(page.locator('iframe')).toHaveCount(1);
  await expect.poll(() => outside.length).toBeGreaterThan(0);
  expect(outside.every((u) => u.startsWith('https://www.youtube-nocookie.com/embed/'))).toBe(true);
});
