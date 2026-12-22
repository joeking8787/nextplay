import type { Page } from '@playwright/test';

/** First launch: Welcome → skip parent setup → Let's go, landing on Today. */
export async function onboard(page: Page): Promise<void> {
  await page.goto('./#/welcome');
  await page.getByRole('link', { name: 'Get started' }).click();
  await page.getByRole('link', { name: /Skip/ }).click();
  await page.getByRole('button', { name: "Let's go" }).click();
  await page.getByRole('heading', { level: 1, name: 'Today' }).waitFor();
}
