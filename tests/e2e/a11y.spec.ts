import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';

const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const THEMES = ['light', 'dark', 'sage', 'slate', 'dusk', 'high-contrast'];
const PAGES = ['/', '/es/', '/hi/', '/how-well-do-you-know-this/', '/streaming-agent-ui-without-chatbot-clipart/', '/fundamentals-of-functional-javascript/', '/contrast-audit/', '/redesign-2026/', '/404.html'];

test.describe('Accessibility', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop project covers this');

  for (const url of PAGES) {
    test(`axe: ${url} has no WCAG 2.2 AA violations in any theme`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axeSource });
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
      // .nf-code: aria-hidden 404 watermark, decoration under WCAG 1.4.3
      const found: string[] = [];
      for (const theme of THEMES) {
        await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
        const { violations } = await page.evaluate(() =>
          (window as any).axe.run({ exclude: [['.nf-code']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
        );
        for (const v of violations) for (const n of v.nodes.slice(0, 3)) found.push(`[${theme}] ${v.id}: ${n.target.join(' ')}`);
      }
      expect(found, found.join('\n')).toEqual([]);
    });
  }

  for (const width of [1440, 375]) {
    for (const url of PAGES) {
      test(`keyboard walk: ${url} at ${width}px, every stop is on screen, uncovered and ringed, with no trap`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: width < 500 ? 812 : 900 });
        await page.goto(url, { waitUntil: 'networkidle' });
        const problems: string[] = [];
        let stops = 0;
        let left = false;
        while (stops < 200) {
          await page.keyboard.press('Tab');
          const info = await page.evaluate(async () => {
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const el = document.activeElement as HTMLElement | null;
            if (!el || el === document.body) return null;
            if (el.dataset.walked) return { repeat: true } as any;
            el.dataset.walked = '1';
            const box = el.matches('input[type=radio], input[type=checkbox]') ? el.closest('label') || el : el;
            const r = box.getBoundingClientRect();
            const rings = [el, el.nextElementSibling, box].filter(Boolean).map((e) => getComputedStyle(e as Element));
            const ring = rings.some((cs) => cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2);
            const top = document.elementFromPoint(r.left + r.width / 2, Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1));
            const fits = r.height > innerHeight - 100 ? r.bottom > 0 && r.top < innerHeight : r.top >= 0 && r.bottom + 4 <= innerHeight;
            return {
              id: `${el.tagName.toLowerCase()} "${el.id || el.getAttribute('aria-label') || el.textContent!.trim().slice(0, 40)}"`,
              size: r.width * r.height, ring, onScreen: fits && r.right > 0 && r.left < innerWidth,
              covered: !!top && !box.contains(top) && !top.contains(box) && String(top.className || top.tagName),
            };
          });
          if (!info) { left = true; break; }
          if (info.repeat) break;
          stops++;
          if (!info.size) problems.push(`${info.id}: zero size`);
          else if (!info.onScreen) problems.push(`${info.id}: ring or box off screen`);
          else if (info.covered) problems.push(`${info.id}: covered by ${info.covered}`);
          if (!info.ring) problems.push(`${info.id}: no focus ring`);
        }
        expect(problems, problems.join('\n')).toEqual([]);
        expect(stops).toBeGreaterThan(20);
        expect(left, 'Tab reaches the end of the page').toBe(true);
      });
    }
  }

  for (const url of PAGES) {
    test(`keyboard: ${url} skip link, and a phone drawer that holds focus and gives it back`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(url);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement!.closest('main'))).toBe(true);

      await page.locator('#hamburger').focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#mobile-nav-close')).toBeFocused();
      for (let i = 0; i < 24; i++) {
        await page.keyboard.press(i < 12 ? 'Tab' : 'Shift+Tab');
        expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement!.closest('#mobile-nav'))).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(page.locator('#hamburger')).toBeFocused();
      await expect(page.locator('#mobile-nav')).not.toHaveClass(/open/);
      expect(await page.evaluate(() => document.querySelector('main')!.inert)).toBe(false);
    });
  }

  for (const url of ['/', '/es/', '/hi/']) {
    test(`keyboard: ${url} shortcuts work and every overlay gives focus back on Escape`, async ({ page }) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', { get: () => true }));
      await page.route('**/resume.pdf*', (r) => r.fulfill({ contentType: 'text/html', body: '' }));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });

      const resume = page.locator('#nav-resume-preview');
      await resume.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#resume-preview')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(resume).toBeFocused();

      await page.keyboard.press('Shift+P');
      await expect(page.locator('.perf-panel')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('.perf-panel')).toHaveCount(0);

      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.nav a[href="#work"]')).toHaveAttribute('aria-current', 'location');

      const keys = page.locator('[data-shortcuts]');
      await keys.focus();
      await page.keyboard.press('?');
      await expect(page.locator('#shortcuts')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(keys).toBeFocused();

      await page.keyboard.press('?');
      await page.locator('#constellation-btn').focus();
      await page.keyboard.press('Enter');
      const close = page.locator('.egg-desktop-close');
      await expect(close).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(close).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('#egg-desktop-overlay')).toBeHidden();
      await expect(keys).toBeFocused();
    });
  }

  test('keyboard: pages without the home shortcuts do not offer them', async ({ page }) => {
    for (const url of PAGES.filter((u) => !['/', '/es/', '/hi/'].includes(u))) {
      await page.goto(url);
      await expect(page.locator('[data-shortcuts], #shortcuts')).toHaveCount(0);
    }
  });
});
