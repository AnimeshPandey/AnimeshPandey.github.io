import { test, expect, type Page } from '@playwright/test';

const line = (page: Page, file: number, n: number) => page.locator('.diff').nth(file).locator(':scope > li').nth(n - 1).locator('.ln');

test('flags score against the real problems, and comments wait for the review', async ({ page }) => {
  await page.goto('/review-desk/');
  const status = page.locator('#desk-status');
  await expect(page.locator('.note-c').first()).toBeHidden();
  await expect(page.locator('#verdict')).toBeHidden();

  for (const [f, n] of [[0, 19], [0, 22], [1, 16], [1, 23], [1, 8]]) await line(page, f, n).click();
  await expect(status).toHaveText('5 lines flagged, of five.');
  await line(page, 1, 10).click();
  await expect(status).toHaveText('Five lines at most. Unflag one first.');
  await expect(line(page, 1, 10)).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#desk-show').click();
  await expect(status).toHaveText('You found 2 of 3 problems, with 3 false alarms.');
  await expect(page.locator('.note-c')).toHaveCount(5);
  for (const note of await page.locator('.note-c').all()) await expect(note).toBeVisible();
  await expect(page.locator('#verdict')).toBeVisible();
  await expect(page.locator('.tag', { hasText: 'Missed' })).toHaveCount(1);

  await page.locator('#desk-show').click();
  await expect(status).toHaveText('No lines flagged yet.');
  await expect(page.locator('.tag')).toHaveCount(0);
});

test('"Disagree?" carries the line into the contact form', async ({ page }) => {
  await page.goto('/review-desk/');
  await page.locator('#desk-show').click();
  await page.locator('a[data-about="useSearch.ts, line 19"]').click();
  await expect(page.locator('#fmsg')).toHaveValue('About the review desk, useSearch.ts, line 19: ');
});

test('without JavaScript the review reads as a plain page', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/review-desk/');
  await expect(page.locator('.note-c')).toHaveCount(5);
  for (const note of await page.locator('.note-c').all()) await expect(note).toBeVisible();
  await expect(page.locator('#verdict')).toBeVisible();
  await expect(page.locator('.desk-bar')).toBeHidden();
  await context.close();
});
