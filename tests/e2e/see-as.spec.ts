import { test, expect } from '@playwright/test';

test('See this page as filters the page and goes back to typical colours', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const group = page.locator('[data-see-control]');
  await group.getByRole('radio', { name: 'Deuteranopia (green-blind)' }).check();
  await expect(html).toHaveAttribute('data-see', 'deuteranopia');
  expect(await html.evaluate((el) => getComputedStyle(el).filter)).toContain('see-deuteranopia');
  await group.getByRole('radio', { name: 'Typical colour vision' }).check();
  await expect(html).not.toHaveAttribute('data-see', /./);
  expect(await html.evaluate((el) => getComputedStyle(el).filter)).toBe('none');
});
