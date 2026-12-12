import { test, expect } from '@playwright/test';

const WIDTHS = [320, 375, 768, 1024, 1440, 1920, 2560];

test.describe('Hero layout', () => {
  for (const width of WIDTHS) {
    test(`no sideways scroll and the stress card fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const card = await page.locator('#stress').boundingBox();
      expect(card!.x).toBeGreaterThanOrEqual(0);
      expect(card!.x + card!.width).toBeLessThanOrEqual(width);
    });
  }

  test('text and card sit side by side on desktop, stacked on phone', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const text = await page.locator('.hero-text').boundingBox();
    const card = await page.locator('#stress').boundingBox();
    expect(card!.x).toBeGreaterThan(text!.x + text!.width - 1);
    await page.setViewportSize({ width: 375, height: 812 });
    const t2 = await page.locator('.hero-text').boundingBox();
    const c2 = await page.locator('#stress').boundingBox();
    expect(c2!.y).toBeGreaterThan(t2!.y + t2!.height - 1);
  });
});
