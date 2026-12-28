import { test, expect, type Page } from '@playwright/test';

const item = (number: number, title: string) => ({
  repository_url: 'https://api.github.com/repos/AnimeshPandey/AnimeshPandey.github.io',
  html_url: `https://github.com/AnimeshPandey/AnimeshPandey.github.io/pull/${number}`,
  number,
  title,
  pull_request: { merged_at: new Date(Date.UTC(2026, 11, 28) - number * 36e5).toISOString() },
});

const stub = (page: Page, items: object[]) => page.route('https://api.github.com/**', (route) =>
  route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { total_count: items.length, items } }));

test('release notes list merged changes under the page policy and fit a narrow screen', async ({ page }) => {
  const blocked: string[] = [];
  page.on('console', (m) => m.text().includes('Content Security Policy') && blocked.push(m.text()));
  await page.setViewportSize({ width: 280, height: 653 });
  await stub(page, [item(1, '<img src=x onerror=alert(1)>'), item(2, `${'a'.repeat(120)} 🎉 नमस्ते`)]);
  await page.goto('/releases/');
  await expect(page.getByRole('link', { name: '<img src=x onerror=alert(1)>' })).toBeVisible();
  await expect(page.locator('[data-status]')).toHaveText('2 of 2 merged changes');
  await expect(page.locator('[data-list] img')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(blocked).toEqual([]);
});
