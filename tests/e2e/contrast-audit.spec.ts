import { test, expect } from '@playwright/test';
import * as path from 'path';

// The page loads this same file, so the formula exists once.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ContrastUtils = require(path.join(__dirname, '../../assets/js/contrast.js'));

test('every theme and state passes AA, and the page agrees with the shared formula', async ({ page }) => {
  await page.goto('/contrast-audit/');
  await expect(page.locator('#summary')).toContainText('96 of 96 pairs pass');
  await expect(page.locator('#audit tbody tr')).toHaveCount(6);
  const ratios = await page.locator('#audit [data-ratio]').evaluateAll((els) => els.map((e) => +(e as HTMLElement).dataset.ratio!));
  expect(ratios).toHaveLength(96);
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);

  // Read one pair off the home page itself, so the table cannot drift from what people see.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/?break=long');
  await expect(page.locator('html')).toHaveAttribute('data-break', 'long');
  const seen = await page.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d')!;
    const rgb = (c: string) => { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return `rgb(${[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ')})`; };
    return [rgb(getComputedStyle(document.body).color), rgb(getComputedStyle(document.getElementById('page')!).backgroundColor)];
  });
  expect(Math.abs(ContrastUtils.contrastRatio(seen[0], seen[1]) - ratios[2])).toBeLessThan(0.02);
});
