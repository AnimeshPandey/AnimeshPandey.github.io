import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';

const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const THEMES = ['light', 'dark', 'pocket', 'blueprint', 'thermal', 'high-contrast'];
const STATES = ['', 'long', 'missing', 'arabic', 'huge', 'rows', 'slow', 'empty'];
const PAGES = ['/', '/es/', '/hi/', '/how-well-do-you-know-this/', '/streaming-agent-ui-without-chatbot-clipart/', '/fundamentals-of-functional-javascript/', '/contrast-audit/', '/review-desk/', '/agent-console/', '/break-any-page/', '/privacy/', '/redesign-2026/', '/404.html'];

test.describe('Accessibility', () => {
  // axe goes in as an inline script, which the page's own policy rightly blocks.
  test.use({ bypassCSP: true });
  test.skip(({ isMobile }) => isMobile, 'desktop project covers this');

  for (const url of PAGES) {
    test(`axe: ${url} has no WCAG 2.2 AA violations in any theme`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.addScriptTag({ content: axeSource });
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
      const found: string[] = [];
      for (const theme of THEMES) {
        await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
        const { violations } = await page.evaluate(() =>
          (window as any).axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
        );
        for (const v of violations) for (const n of v.nodes.slice(0, 3)) found.push(`[${theme}] ${v.id}: ${n.target.join(' ')}`);
      }
      expect(found, found.join('\n')).toEqual([]);
    });
  }

  for (const state of STATES.slice(1)) {
    test(`axe: the "${state}" state has no violations in any theme, with the fixes on`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(`/?break=${state}`, { waitUntil: 'networkidle' });
      await expect(page.locator('html')).toHaveAttribute('data-break', state);
      if (state === 'slow') await expect(page.locator('#rows')).not.toHaveAttribute('aria-busy', 'true', { timeout: 5000 });
      await page.addScriptTag({ content: axeSource });
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
      await page.evaluate(() => document.querySelectorAll('#page details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
      const found: string[] = [];
      for (const theme of THEMES) {
        await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
        const { violations } = await page.evaluate(() => (window as any).axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
        for (const v of violations) for (const n of v.nodes.slice(0, 3)) found.push(`[${theme}] ${v.id}: ${n.target.join(' ')}`);
      }
      expect(found, found.join('\n')).toEqual([]);
    });
  }

  test('a typed headline keeps the hero controls readable in every theme', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#own').fill('أشخاص مشغولون جدا');
    await page.locator('#own').blur();
    await expect(page.locator('html')).toHaveAttribute('data-break', 'own');
    await page.addScriptTag({ content: axeSource });
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
    const found: string[] = [];
    for (const theme of THEMES) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      const { violations } = await page.evaluate(() => (window as any).axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
      for (const v of violations) for (const n of v.nodes.slice(0, 3)) found.push(`[${theme}] ${v.id}: ${n.target.join(' ')}`);
      // axe files text the same colour as its background under "incomplete", not as a violation.
      found.push(...(await page.evaluate((t) => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const lum = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0); };
        const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const under = (el: Element | null) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/^rgba\(.*,\s*0\)$/.test(c) && c !== 'transparent') return c; } return '#fff'; };
        const brief = [...document.querySelectorAll('#hero button')].find((b) => /60-second/.test(b.textContent!))!;
        const out: string[] = [];
        for (const [name, el, edge] of [['brief', brief, false], ['email', document.querySelector('#hero a[href^="mailto"]')!, true], ['typed text', document.getElementById('own')!, false], ['input rule', document.querySelector('#hero .own')!, true]] as const) {
          const cs = getComputedStyle(el), text = ratio(cs.color, under(el)), rule = ratio(cs.borderBottomColor, under(el.parentElement));
          if (text < 4.5) out.push(`[${t}] ${name} text ${text.toFixed(2)}:1`);
          if (edge && (cs.borderBottomStyle === 'none' || rule < 3)) out.push(`[${t}] ${name} border ${cs.borderBottomStyle} ${rule.toFixed(2)}:1`);
        }
        const input = document.getElementById('own')!, box = input.parentElement!;
        input.focus();
        const ring = getComputedStyle(box);
        if (ring.outlineStyle === 'none' || ratio(ring.outlineColor, under(box.parentElement)) < 3) out.push(`[${t}] input focus ring ${ring.outlineStyle}`);
        input.blur();
        return out;
      }, theme)));
    }
    expect(found, found.join('\n')).toEqual([]);
  });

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
            const rings = [el, el.parentElement, el.nextElementSibling, box].filter(Boolean).map((e) => getComputedStyle(e as Element));
            const ring = rings.some((cs) => cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2);
            const line = box.getClientRects()[0] || r;
            const top = document.elementFromPoint(line.left + line.width / 2, Math.min(Math.max(line.top + line.height / 2, 0), innerHeight - 1));
            const lip = Math.max(0, ...rings.filter((cs) => cs.outlineStyle !== 'none').map((cs) => parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth)));
            const fits = r.height > innerHeight - 100 ? r.bottom > 0 && r.top < innerHeight : r.top >= 0 && r.bottom + lip <= innerHeight + 1;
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
        expect(stops).toBeGreaterThan(15);
        expect(left, 'Tab reaches the end of the page').toBe(true);
      });
    }
  }

  for (const url of PAGES) {
    test(`keyboard: ${url} skip link goes to the content`, async ({ page }) => {
      await page.goto(url);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement!.closest('main') || !document.querySelector('main a, main button'))).toBe(true);
    });
  }

  for (const url of ['/', '/es/', '/hi/']) {
    test(`keyboard: ${url} shortcuts work and every overlay gives focus back on Escape`, async ({ page }) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', { get: () => true }));
      await page.route('**/resume.pdf*', (r) => r.fulfill({ contentType: 'text/html', body: '' }));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'networkidle' });

      const resume = page.locator('.bar [data-resume]');
      await resume.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#resume-preview')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(resume).toBeFocused();

      await page.keyboard.press('Shift+P');
      await expect(page.locator('.perf')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('.perf')).toHaveCount(0);

      await page.keyboard.press('ArrowRight');
      await expect(page.locator('#work')).toBeInViewport();

      const keys = page.locator('[data-dialog="shortcuts"]');
      await keys.focus();
      await page.keyboard.press('?');
      await expect(page.locator('#shortcuts')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(keys).toBeFocused();
    });
  }
});
