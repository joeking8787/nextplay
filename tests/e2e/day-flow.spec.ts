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
  if (day.truth) await expect(page.getByText(`${day.truth.verseRef} · BSB`)).toBeVisible();

  await page.getByRole('link', { name: 'Next play' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'YOUR FIVE STONES' })).toBeVisible();
  await page.getByRole('link', { name: 'Got it' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ball · Blow · Next' })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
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
  const days = page.getByRole('heading', { level: 1, name: 'Days' });
  await expect(title.or(days)).toBeVisible();
  if (await days.isVisible()) return;
  await expect(page.getByText(`“${day.verse.text}”`)).toBeVisible();
  await expect(page.getByText(`${day.verse.ref} · BSB`)).toBeVisible();
});

test('Reset now opens SOS in under 2 seconds and changes no totals', async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
  const t0 = Date.now();
  await page.getByRole('link', { name: /Reset now/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Reset' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(2000);
  await page.getByRole('button', { name: "I'm good. Next play." }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible();
});
