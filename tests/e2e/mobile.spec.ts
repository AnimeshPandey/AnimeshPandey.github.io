import { test, expect, type Page } from '@playwright/test';
import { layoutAudit } from '../lib/layout-audit.js';

const PAGES = ['/', '/es/', '/hi/', '/how-well-do-you-know-this/', '/contrast-audit/', '/404.html'];

test.use({ isMobile: true, hasTouch: true });

for (const path of PAGES) {
  test(`${path} fits this phone, upright and on its side`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const { width, height } = page.viewportSize()!;
    for (const [w, h] of [[width, height], [height, width]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(150);
      expect(await page.evaluate(layoutAudit, { width: w, touch: true }), `${w}x${h}`).toEqual([]);
    }
  });
}

test('tapping a bar breaks the page, and the name, menu and buttons are still reachable', async ({ page }) => {
  await page.goto('/');
  await page.locator('#keys [data-key="long"]').tap();
  await expect(page.locator('html')).toHaveAttribute('data-break', 'long');
  await expect(page.locator('.bar nav a:visible')).toHaveCount(await page.evaluate(() => (innerWidth < 600 ? 3 : 5)));
  expect(await page.evaluate(() => (window as any).breakAudit())).toEqual({ over: 0, cut: 0 });
});

test('dragging a finger across the bars plays the states, and scrolling over them does not', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'raw touch sequences need CDP');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const cdp = await page.context().newCDPSession(page);
  const keys = (await page.locator('#keys').boundingBox())!;
  const touch = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
  const y = keys.y + keys.height / 2, at = (i: number) => keys.x + keys.width / 8 * (i + 0.5);
  await touch('touchStart', at(1), y);
  for (const i of [1.5, 2, 2.5, 3, 3.5, 4]) { await touch('touchMove', at(i), y); await page.waitForTimeout(190); }
  await touch('touchEnd');
  await expect(page.locator('html')).toHaveAttribute('data-break', 'huge');
});

test('the brief opens by tap and gives focus back', async ({ page }) => {
  await page.goto('/');
  const open = page.locator('[data-dialog="brief"]');
  await open.tap();
  await expect(page.locator('#brief')).toBeVisible();
  await page.locator('#brief [data-close]').tap();
  await expect(page.locator('#brief')).toBeHidden();
  await expect(open).toBeFocused();
});

test('the bars thin out once the headline has gone, and come back with it', async ({ page }) => {
  await page.goto('/');
  const dock = page.locator('#dock');
  await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }));
  await expect(dock).toHaveClass(/thin/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(dock).not.toHaveClass(/thin/);
});

test.describe('Language switch', () => {
  const pick = (page: Page, lang: string) => page.locator(`.langs label:has(input[value=${lang}])`).click();

  test('the pressed control stays put while the copy reflows', async ({ page }) => {
    await page.goto('/');
    const group = page.locator('[data-lang-control]');
    await group.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    for (const lang of ['hi', 'es', 'en']) {
      await page.waitForTimeout(300);
      const before = (await group.boundingBox())!.y;
      await pick(page, lang);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.waitForTimeout(500);
      expect(Math.abs((await group.boundingBox())!.y - before)).toBeLessThanOrEqual(2);
    }
  });

  test('/es/ and /hi/ ship translated HTML with their own canonical and hreflang links', async ({ request }) => {
    for (const [loc, h1] of [['es', 'Construyo '], ['hi', 'फ्रंटएंड बनाता हूँ']]) {
      const html = await (await request.get(`/${loc}/`)).text();
      expect(html).toMatch(new RegExp(`<html[^>]*lang="${loc}"`));
      expect(html).toContain(h1);
      expect(html).toContain(`rel="canonical" href="https://anmshpndy.com/${loc}/"`);
      expect(html).toContain('hreflang="x-default" href="https://anmshpndy.com/"');
      expect(html).toMatch(new RegExp(`<input[^>]*value="${loc}"[^>]*checked|<input checked[^>]*value="${loc}"`));
      expect(html.includes('href="/assets/fonts/anek-devanagari.woff2" as="font"')).toBe(loc === 'hi');
    }
  });

  test('a saved language opens its own page, and switching moves the address', async ({ page }) => {
    await page.addInitScript(() => { if (!localStorage.getItem('locale')) localStorage.setItem('locale', 'hi'); });
    await page.goto('/');
    await expect(page).toHaveURL(/\/hi\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await pick(page, 'es');
    await expect(page).toHaveURL(/\/es\/$/);
    await pick(page, 'en');
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  });
});
