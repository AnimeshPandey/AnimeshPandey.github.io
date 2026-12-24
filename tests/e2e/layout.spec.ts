import { test, expect } from '@playwright/test';
import { layoutAudit } from '../lib/layout-audit.js';

const PAGES = ['/', '/es/', '/hi/', '/how-well-do-you-know-this/', '/streaming-agent-ui-without-chatbot-clipart/', '/fundamentals-of-functional-javascript/', '/contrast-audit/', '/review-desk/', '/agent-console/', '/break-any-page/', '/privacy/', '/redesign-2026/', '/404.html'];
const STATES = ['long', 'missing', 'arabic', 'huge', 'rows', 'slow', 'empty'];
const SIZES = [[280, 653], [320, 568], [375, 812], [430, 932], [667, 375], [768, 1024], [1024, 768], [1440, 900], [2560, 1440]];

// scripts/sweep.mjs runs the same audit at 29 sizes, in every theme.
async function sweep(page: import('@playwright/test').Page, sizes = SIZES) {
  const found: string[] = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))));
    for (const p of await page.evaluate(layoutAudit, { width, touch: width < 1024 })) found.push(`${width}x${height}: ${p}`);
  }
  return found;
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

for (const path of PAGES) {
  test(`${path} fits every size: nothing sideways, cut, overlapping or too small to tap`, async ({ page }) => {
    await page.goto(path);
    expect(await sweep(page)).toEqual([]);
  });

  test(`${path} fits with the browser's text size doubled`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'needs CDP');
    await (await page.context().newCDPSession(page)).send('Page.setFontSizes' as any, { fontSizes: { standard: 32, fixed: 26 } } as any);
    await page.goto(path);
    expect(await sweep(page)).toEqual([]);
  });
}

for (const state of STATES) {
  test(`with the fixes on, "${state}" fits every size in three languages`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const path of ['/', '/es/', '/hi/']) {
      await page.goto(`${path}?break=${state}`);
      await expect(page.locator('html')).toHaveAttribute('data-break', state);
      if (state === 'slow') await expect(page.locator('#rows')).not.toHaveAttribute('aria-busy', 'true', { timeout: 5000 });
      expect(await sweep(page), path).toEqual([]);
    }
  });
}

test('every headline line fills its width, in three languages', async ({ page }) => {
  for (const path of ['/', '/es/', '/hi/']) {
    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const lines = await page.locator('#h1').evaluate((h) => {
        const rows: Record<number, number[]> = {}, full = h.parentElement!.clientWidth;
        for (const s of h.querySelectorAll('span')) for (const r of s.getClientRects()) (rows[Math.round(r.top + r.height / 2)] ||= []).push(r.left, r.right);
        return Object.values(rows).map((x) => (Math.max(...x) - Math.min(...x)) / full * 100);
      });
      expect(lines.length).toBeGreaterThan(1);
      for (const pct of lines) {
        expect(pct, `${path} ${width}`).toBeLessThanOrEqual(100.3);
        // Hindi reaches its widest letters before it fills a desktop line.
        expect(pct, `${path} ${width}`).toBeGreaterThan(path === '/hi/' && width > 800 ? 75 : 98);
      }
    }
  }
});

test('WCAG 1.4.12 text spacing: nothing clipped, no sideways scroll at 320', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const url of ['/', '/es/', '/404.html']) {
    await page.goto(url);
    await page.addStyleTag({ content: '*:not(.big, .big *) { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
    const found = (await page.evaluate(layoutAudit, { width: 320, touch: false })).filter((x: string) => !/text on text/.test(x));
    expect(found, url).toEqual([]);
  }
});

test('loading moves nothing, at any width', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).shift = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).shift += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  for (const path of ['/', '/es/', '/hi/', '/how-well-do-you-know-this/']) {
    for (const width of [320, 360, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => (window as any).shift), `${path} at ${width}`).toBeLessThan(0.01);
    }
  }
});
