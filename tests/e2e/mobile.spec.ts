import { test, expect, type Page } from '@playwright/test';

const PAGES = ['/', '/how-well-do-you-know-this/', '/fundamentals-of-functional-javascript/', '/streaming-agent-ui-without-chatbot-clipart/', '/contrast-audit/', '/404.html'];

async function phoneProblems(page: Page) {
  // isMobile widens the layout viewport to fit overflow, so compare with the configured width.
  return page.evaluate((screenW) => {
    const shown = (el: Element) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const out: string[] = [];
    const docW = document.documentElement.scrollWidth;
    if (docW > screenW) out.push(`page is ${docW}px wide on a ${screenW}px screen`);
    for (const el of document.querySelectorAll('input:not([type=hidden],[type=checkbox],[type=radio],[type=range]),select,textarea')) {
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (shown(el) && fs < 16) out.push(`${el.tagName.toLowerCase()}#${el.id} is ${fs}px (iOS zooms under 16px)`);
    }
    for (const el of document.querySelectorAll('body *')) {
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (text && fs + 0.01 < 11 && shown(el)) out.push(`${el.tagName.toLowerCase()}.${el.className} text is ${fs}px`);
    }
    return out.slice(0, 10);
  }, page.viewportSize()!.width);
}

test.describe('Phone layout at 320px', () => {
  test.use({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });

  for (const path of PAGES) {
    test(`${path} fits, no input zoom, no text under 11px`, async ({ page }) => {
      await page.goto(path);
      expect(await phoneProblems(page)).toEqual([]);
    });
  }

  test('brief sheet opened from the menu closes the menu', async ({ page }) => {
    await page.goto('/');
    await page.tap('#hamburger');
    await page.tap('#header-rm-toggle-mobile');
    await expect(page.locator('#mobile-nav')).not.toHaveClass(/open/);
    expect(await phoneProblems(page)).toEqual([]);
  });
});

test.describe('Phone keyboard', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test('closed career snapshot is out of the tab order; tapping the badge opens it', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const card = page.locator('[aria-label="Career snapshot"]');
    await expect(card.getByRole('button', { name: 'Close career snapshot' })).toBeHidden();
    await page.locator('[aria-label$="tap for career snapshot"]').tap();
    await expect(card.getByRole('button', { name: 'Close career snapshot' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(card.getByRole('button', { name: 'Close career snapshot' })).toBeHidden();
  });

  test('career snapshot stays open while it is being read', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.locator('[aria-label$="tap for career snapshot"]').tap();
    const close = page.locator('[aria-label="Career snapshot"]').getByRole('button', { name: 'Close career snapshot' });
    await expect(close).toBeFocused();
    await page.clock.runFor(20_000);
    await expect(close).toBeVisible();
    await expect(close).toBeFocused();
    await close.tap();
    await expect(close).toBeHidden();
    await expect(page.locator('[aria-label$="tap for career snapshot"]')).toBeFocused();
  });
});

test.describe('Hero', () => {
  for (const vp of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    test(`brief CTA opens the brief from the keyboard and gets focus back at ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto('/');
      await expect(page.locator('.hero-title')).toHaveText('I build frontends for the data nobody planned for.');
      await expect(page.locator('.hero-card')).toBeVisible();
      const cta = page.locator('#hero-brief-btn');
      await cta.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#rm-panel')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#rm-panel')).toBeHidden();
      await expect(cta).toBeFocused();
    });
  }
});

test.describe('Header', () => {
  test('one bar on desktop: section links sit in the header and mark the current section', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'desktop layout; the phone projects cover the menu');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const rail = page.locator('.site-header nav[aria-label="Page sections"]');
    await expect(rail).toBeVisible();
    await expect(rail.getByRole('link')).toHaveCount(5);
    await rail.getByRole('link', { name: 'About', exact: true }).click();
    await expect(rail.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'location');
    const top = await page.locator('#about').evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(56);
  });

  test('phone keeps the menu button and hides the inline links', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator('.site-header nav[aria-label="Page sections"]')).toBeHidden();
    await expect(page.locator('#hamburger')).toBeVisible();
  });
});

test.describe('Hero instrument', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test('How? shows the layers, steps through the three vitals, fills INP from the reader\'s taps, and hands back focus', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hc-vital-lcp')).toHaveText(/\d\.\d\ds/);
    const how = page.locator('#hc-how-btn');
    const panel = page.locator('#hc-how-panel');
    const beat = panel.locator('.hc-how-beats > li:not([hidden])');
    const next = panel.locator('.hc-how-next');
    await how.tap();
    await expect(how).toHaveAttribute('aria-expanded', 'true');
    await expect(beat).toContainText('layer by layer');
    await expect(beat.locator('.xp-labels li')).toHaveCount(5);
    await expect(page.locator('.hc-vital.is-lit')).toHaveCount(0);
    await next.tap();
    await expect(beat).toContainText('LCP');
    await expect(page.locator('.hc-vital.is-lit')).toHaveAttribute('data-vital', 'lcp');
    await next.tap();
    await expect(page.locator('.hc-vital.is-lit')).toHaveAttribute('data-vital', 'cls');
    await next.tap();
    await expect(page.locator('.hc-vital.is-lit')).toHaveAttribute('data-vital', 'inp');
    await expect(page.locator('#hc-vital-inp')).toHaveText(/^\d+ms$/);
    await next.tap();
    await expect(page.locator('.hc-vital.is-lit')).toHaveCount(0);
    await expect(beat.getByRole('link', { name: 'The Frontend Casebook' })).toHaveAttribute('href', /frontendcasebook\.com/);
    await expect(next).toHaveAccessibleName('Close');
    await next.tap();
    await expect(panel).toBeHidden();
    await expect(how).toBeFocused();
    await expect(how).toHaveAttribute('aria-expanded', 'false');
  });

  test('Escape closes the steps from the keyboard', async ({ page }) => {
    await page.goto('/');
    const how = page.locator('#hc-how-btn');
    await page.waitForLoadState('networkidle');
    await how.press('Enter');
    await expect(page.locator('#hc-how-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#hc-how-panel')).toBeHidden();
    await expect(how).toBeFocused();
  });
});

test.describe('Menu drawer swipe', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  async function swipe(page: import('@playwright/test').Page, from: number, to: number) {
    const cdp = await page.context().newCDPSession(page);
    const y = 400;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from + ((to - from) * i) / 8, y }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('a swipe toward the right edge closes the drawer; short or leftward swipes do not', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'raw touch sequences need CDP');
    await page.goto('/');
    const nav = page.locator('#mobile-nav');
    await page.tap('#hamburger');
    await expect(nav).toHaveClass(/open/);
    await page.waitForTimeout(350);
    await swipe(page, 120, 80);
    await expect(nav).toHaveClass(/open/);
    await swipe(page, 120, 160);
    await expect(nav).toHaveClass(/open/);
    expect(await nav.evaluate((el) => el.style.transform)).toBe('');
    await swipe(page, 120, 260);
    await expect(nav).not.toHaveClass(/open/);
    await expect(page.locator('#hamburger')).toHaveAttribute('aria-expanded', 'false');
  });

  test('the closed drawer is out of the tab order; a brief opened from it returns focus to the menu button', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('#mobile-nav');
    await expect.poll(() => nav.evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    await page.tap('#hamburger');
    await expect(nav).toHaveClass(/open/);
    expect(await nav.evaluate((el) => (el as HTMLElement).inert)).toBe(false);
    await page.tap('#header-rm-toggle-mobile');
    await expect(page.locator('#rm-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#rm-panel')).toBeHidden();
    await expect(page.locator('#hamburger')).toBeFocused();
  });
});

test.describe('Language switch', () => {
  test('the pressed language control stays put while the copy reflows', async ({ page }) => {
    await page.goto('/');
    const group = page.locator('.site-footer [data-lang-control]');
    const fold = page.locator('[data-fold="foot-prefs"]');
    if (await fold.isVisible()) await fold.click();
    for (const lang of ['hi', 'es', 'en']) {
      await group.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const before = (await group.boundingBox())!.y;
      await group.locator(`label:has(input[value=${lang}])`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.waitForTimeout(500);
      expect(Math.abs((await group.boundingBox())!.y - before)).toBeLessThanOrEqual(2);
    }
  });

  test('/es/ and /hi/ ship translated HTML with their own canonical and hreflang links', async ({ request }) => {
    for (const [loc, h1] of [['es', 'Construyo frontends'], ['hi', 'फ्रंटएंड बनाता']]) {
      const html = await (await request.get(`/${loc}/`)).text();
      expect(html).toMatch(new RegExp(`<html[^>]*lang="${loc}"`));
      expect(html).toContain(h1);
      expect(html).toContain(`rel="canonical" href="https://anmshpndy.com/${loc}/"`);
      expect(html).toContain('hreflang="x-default" href="https://anmshpndy.com/"');
      expect(html).toMatch(new RegExp(`<input checked[^>]*value="${loc}"`));
    }
  });

  test('a saved language opens its own page with no layout shift', async ({ page }) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem('locale')) localStorage.setItem('locale', 'hi');
      (window as any).__cls = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/');
    await expect(page).toHaveURL(/\/hi\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => (window as any).__cls)).toBeLessThan(0.01);
  });

  test('switching language on the home page moves the address to that language', async ({ page }) => {
    await page.goto('/');
    const group = page.locator('.site-footer [data-lang-control]');
    const fold = page.locator('[data-fold="foot-prefs"]');
    if (await fold.isVisible()) await fold.click();
    await group.scrollIntoViewIfNeeded();
    await group.locator('label:has(input[value=es])').click();
    await expect(page).toHaveURL(/\/es\/$/);
    await group.locator('label:has(input[value=en])').click();
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  });
});

test.describe('Phone bar', () => {
  test('tucks away scrolling down, returns scrolling up, and on keyboard focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const bar = page.locator('.site-header');
    const to = (y: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await to(1200);
    await expect(bar).toHaveClass(/is-tucked/);
    await expect(bar.locator('.brand-name')).toBeHidden();
    await to(900);
    await expect(bar).not.toHaveClass(/is-tucked/);
    await to(1500);
    await expect(bar).toHaveClass(/is-tucked/);
    await page.locator('#hamburger').focus();
    await expect(bar).not.toHaveClass(/is-tucked/);
  });
});

test.describe('Floating pair', () => {
  test('side by side, back 600 ms after scrolling stops, gone at the footer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const top = page.locator('#back-top'), fab = page.locator('#contactFab');
    await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }));
    await expect(top).toHaveClass(/is-off/);
    await expect(top).not.toHaveClass(/is-off/, { timeout: 2000 });
    await expect(fab).not.toHaveClass(/is-off/);
    await page.waitForTimeout(400);
    const [a, b] = [await fab.boundingBox(), await top.boundingBox()];
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(1);
    expect(b!.x).toBeGreaterThan(a!.x);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(800);
    await expect(top).toHaveClass(/is-off/);
  });
});

test.describe('Phone folds', () => {
  test('Skills and projects past the third fold on phones, open on tap, and a linked card still shows', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const cards = page.locator('#projects .pc:visible');
    await expect(cards).toHaveCount(3);
    const more = page.locator('[data-fold="projects"]');
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(cards).toHaveCount(6);
    await page.locator('#projects label:has([value="all"])').click();
    await expect(cards).toHaveCount(15);
    await more.click();
    await expect(cards).toHaveCount(3);
    await expect(page.locator('#skills .sv-grid')).toBeHidden();
    await page.locator('[data-fold="skills"]').click();
    await expect(page.locator('#skills .sv-grid')).toBeVisible();
    await page.goto('/#proj-microfrontend');
    await expect(page.locator('#proj-microfrontend')).toBeVisible();
  });

  test('article summaries and the footer theme and language controls fold, open and fold again', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    for (const [fold, inside, n] of [['writing', '#writing .article-excerpt', 4], ['foot-prefs', '#foot-prefs fieldset', 2]] as const) {
      const btn = page.locator(`[data-fold="${fold}"]`);
      const shown = page.locator(`${inside}:visible`);
      await expect(btn).toHaveAttribute('aria-expanded', 'false');
      await expect(shown).toHaveCount(0);
      await btn.click();
      await expect(btn).toHaveAttribute('aria-expanded', 'true');
      await expect(shown).toHaveCount(n);
      await btn.click();
      await expect(shown).toHaveCount(0);
    }
  });

  test('the home page stays under 9,000 px at 375 px wide', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(9000);
  });

  test('desktop shows everything with no fold buttons', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/');
    await expect(page.locator('#projects .pc:visible')).toHaveCount(6);
    await expect(page.locator('#skills .sv-grid')).toBeVisible();
    await expect(page.locator('#writing .article-excerpt:visible')).toHaveCount(4);
    await expect(page.locator('#foot-prefs')).toBeVisible();
    await expect(page.locator('.fold-btn:visible')).toHaveCount(0);
  });
});

