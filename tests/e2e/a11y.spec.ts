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

  test('keyboard walk: every stop is visible, on screen and shows a focus ring', async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    const problems: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 160; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(async () => {
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        if (el.dataset.walked) return { repeat: true } as any;
        el.dataset.walked = '1';
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
        const id = el.id || el.getAttribute('aria-label') || el.textContent!.trim().slice(0, 40) || el.tagName;
        return { id: `${el.tagName.toLowerCase()} "${id}"`, w: r.width, h: r.height, onScreen: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, ring };
      });
      if (!info || info.repeat) break;
      seen.add(info.id);
      if (!info.w || !info.h) problems.push(`${info.id}: zero size`);
      else if (!info.onScreen) problems.push(`${info.id}: off screen`);
      else if (!info.ring) problems.push(`${info.id}: no focus ring`);
    }
    expect(seen.size).toBeGreaterThan(20);
    expect(problems, problems.join('\n')).toEqual([]);
  });
});
