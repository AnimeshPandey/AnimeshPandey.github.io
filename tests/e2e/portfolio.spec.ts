import { test, expect } from '@playwright/test';

test.describe('Portfolio home', () => {
  test('loads with main landmarks and title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Animesh Pandey/i);
    await expect(page.locator('main, #hero').first()).toBeVisible();
    await expect(page.locator('.platform-header, header').first()).toBeVisible();
  });

  test('links to Casebook', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: /casebook|explore the casebook/i }).first();
    await expect(link).toHaveAttribute('href', 'https://frontendcasebook.com/');
  });

  test('old /cases/ URLs redirect to frontendcasebook.com', async ({ page }) => {
    await page.route('https://frontendcasebook.com/**', (route) => route.fulfill({ body: 'moved' }));
    await page.goto('/cases/key-prop-identity/?track=react#takeaway');
    await expect(page).toHaveURL('https://frontendcasebook.com/key-prop-identity/?track=react#takeaway');
  });

  test('header toggle flips light and dark; footer radios pick any theme and persist', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.locator('#theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.site-footer [data-theme-control] label', { hasText: 'High contrast' }).click();
    await expect(html).toHaveAttribute('data-theme', 'high-contrast');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'high-contrast');
    await page.locator('.site-footer [data-theme-control] label', { hasText: 'Auto' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  });

  test('stress chips break the table and say what happened', async ({ page }) => {
    await page.goto('/');
    const status = page.locator('#st-status');
    await page.locator('[data-break=rows]').click();
    await expect(page.locator('[data-break=rows]')).toHaveAttribute('aria-pressed', 'true');
    await expect(status).toContainText('10,000 rows');
    expect(await page.locator('#st-body tr').count()).toBeLessThan(40);
    await page.locator('[data-break=missing]').click();
    await expect(status).toContainText('dash');
    await page.locator('[data-break=empty]').click();
    await expect(page.locator('.st-empty')).toBeVisible();
    await expect(page.locator('#st-case a')).toHaveAttribute('href', 'https://frontendcasebook.com/empty-state-action/');
    await expect(page.locator('#st-case a')).toHaveAttribute('title', 'Empty States With One Clear Action');
  });

  test('stress card holds its height and keeps names readable at 320', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const card = page.locator('#stress');
    const h0 = (await card.boundingBox())!.height;
    await page.evaluate(() => {
      document.getElementById('hc-vital-lcp')!.textContent = '12.34s';
      document.getElementById('hc-vital-inp')!.textContent = '1040ms';
    });
    expect(Math.abs((await card.boundingBox())!.height - h0)).toBeLessThanOrEqual(1);
    for (const k of ['long', 'rtl', 'huge', 'missing', 'slow', 'empty']) {
      await page.locator(`[data-break=${k}]`).click();
      expect(Math.abs((await card.boundingBox())!.height - h0)).toBeLessThanOrEqual(1);
    }
    await page.locator('[data-break=empty]').click();
    await page.waitForTimeout(1300);
    expect((await page.locator('#st-body th[scope=row]').first().boundingBox())!.width).toBeGreaterThan(60);
    await expect(page.locator('#st-frame thead .st-ar').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('sw-migrate script is present', async ({ page }) => {
    await page.goto('/');
    const res = await page.request.get('/assets/sw-migrate.js');
    expect(res.ok()).toBeTruthy();
  });

  test('404 page loads', async ({ page }) => {
    const res = await page.goto('/this-route-does-not-exist-xyz');
    expect(res?.status()).toBe(404);
  });
});

test.describe('At work', () => {
  test('the filter shows highlights first and every group on demand', async ({ page }) => {
    await page.goto('/');
    const visible = page.locator('#projects .pc:visible');
    await expect(visible).toHaveCount(6);
    await page.locator('.pf-opt', { hasText: 'Speed' }).click();
    await expect(visible).toHaveCount(4);
    await page.locator('.pf-opt', { hasText: 'All' }).click();
    await expect(visible).toHaveCount(15);
  });
});

test.describe('Skills', () => {
  test('every skill chip links to its proof', async ({ page }) => {
    await page.goto('/');
    const chips = page.locator('#skills a.sv-chip');
    await expect(chips).toHaveCount(15);
    for (const chip of await chips.all()) {
      const href = (await chip.getAttribute('href'))!;
      if (href.startsWith('#')) await expect(page.locator(`.pc${href}`)).toHaveCount(1);
      else if (href.startsWith('/')) expect((await page.request.get(href)).ok()).toBe(true);
      else expect(href).toMatch(/^https:\/\/(frontendcasebook\.com\/[a-z0-9-]+\/|github\.com\/AnimeshPandey\/AnimeshPandey\.github\.io\/tree\/main\/)/);
    }
  });

  test('a project chip scrolls to its card', async ({ page }) => {
    await page.goto('/');
    await page.locator('#skills a.sv-chip', { hasText: 'Design systems' }).click();
    await expect(page.locator('#proj-components')).toBeInViewport();
  });
});

test.describe('About and Contact', () => {
  test('career legend names each role with years; FAQ lives in Contact without duplicate schema', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#about .career-key')).toHaveText([/Vassar Labs\s*2019–21/, /Tekion\s*2021–25/, /Lifesight\s*2025–now/]);
    await expect(page.locator('#contact .faq-item')).toHaveCount(3);
    await expect(page.locator('#about .faq-item')).toHaveCount(0);
    await expect(page.locator('[itemtype*="FAQPage"]')).toHaveCount(0);
    expect(await page.locator('script[type="application/ld+json"]').allTextContents()).toContainEqual(expect.stringContaining('"FAQPage"'));
  });
});

test.describe('Folded detail', () => {
  test('project and role write-ups open on demand and on a skill link', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#proj-ci');
    await expect(card.locator('.pc-metric')).toBeVisible();
    await expect(card.locator('.pc-desc')).toBeHidden();
    await card.locator('summary').click();
    await expect(card.locator('.pc-desc')).toBeVisible();
    await expect(page.locator('#experience .t-outcome').first()).toBeVisible();
    await expect(page.locator('#experience .t-desc').first()).toBeHidden();
    await page.goto('/#proj-bundle');
    await expect(page.locator('#proj-bundle details.fold')).toHaveAttribute('open', '');
  });
});

test.describe('Proof shelf', () => {
  test('one bar per Casebook case, and the book turns to its contents', async ({ page }) => {
    const item = (t: string, c: string) => `<item><title>${t}</title><link>https://frontendcasebook.com/${c}/</link><category>${c}</category></item>`;
    await page.route('https://frontendcasebook.com/feed.xml', (r) =>
      r.fulfill({ contentType: 'application/xml', body: `<rss><channel>${item('A', 'Accessibility')}${item('B', 'Performance CWV')}${item('C', 'React')}</channel></rss>` }));
    await page.goto('/');
    await expect(page.locator('#cb-spines .spine')).toHaveCount(3);
    await expect(page.locator('#cb-spines .spine').first()).toHaveClass(/spine--b/);
    const btn = page.locator('.flip-btn');
    await expect(page.locator('.flip-back')).toHaveAttribute('inert', '');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.flip-front')).toHaveAttribute('inert', '');
    await expect(page.locator('.flip-all')).toBeVisible();
  });

  test('covers load lazily, keep their reserved size and describe themselves', async ({ page }) => {
    await page.goto('/');
    const covers = page.locator('.shelf .cover');
    await expect(covers).toHaveCount(2);
    for (const img of await covers.all()) {
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(img).toHaveAttribute('alt', /\S/);
      const before = await img.boundingBox();
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(288);
      const after = await img.boundingBox();
      expect([after!.width, Math.round(after!.height)]).toEqual([before!.width, Math.round(before!.height)]);
    }
  });
});

test.describe('Typical vs mine', () => {
  test('a chip reveals the split; the typical half shows the bugs and the slider moves by key', async ({ page }) => {
    await page.goto('/');
    const split = page.locator('#st-split');
    await expect(split).toBeHidden();
    await page.click('.chip[data-break="missing"]');
    await expect(split).toBeVisible();
    const naive = page.locator('#st-naive-body');
    await expect(naive).toContainText('NaN');
    await expect(naive).toContainText('$0');
    await expect(page.locator('#st-body')).not.toContainText('NaN');
    await split.focus();
    await page.keyboard.press('Home');
    await expect(split).toHaveAttribute('aria-valuenow', '0');
    await page.keyboard.press('ArrowRight');
    await expect(split).toHaveAttribute('aria-valuenow', '5');
    await page.click('.chip[data-break="missing"]');
    await expect(split).toBeHidden();
  });
});

test.describe('Contact form feedback', () => {
  test('an empty submit shakes the first field; a sent message draws a check', async ({ page }) => {
    await page.route('https://api.web3forms.com/submit', (r) => r.fulfill({ json: { success: true }, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } }));
    await page.goto('/');
    await page.evaluate(() => document.querySelector('meta[name="web3forms-access-key"]').setAttribute('content', 'test-key'));
    const name = page.locator('#contactForm [name="name"]');
    await page.locator('#contactForm [type="submit"]').click();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toBeFocused();
    await name.fill('Jo');
    await page.locator('#contactForm [name="email"]').fill('jo@example.com');
    await page.locator('#contactForm [name="message"]').fill('Hello');
    await page.locator('#contactForm [type="submit"]').click();
    const done = page.locator('#formSuccess');
    await expect(done).toHaveClass(/is-success/);
    await expect(done.locator('.drawn-check')).toHaveCount(1);
    await expect(done).toContainText('Message sent');
  });

  test('a draft restores all three fields after a reload', async ({ page }) => {
    await page.goto('/');
    await page.fill('#fname', 'Jo');
    await page.fill('#femail', 'jo@example.com');
    await page.fill('#fmsg', 'Hello');
    await page.waitForTimeout(600);
    await page.reload();
    await expect(page.locator('#fname')).toHaveValue('Jo');
    await expect(page.locator('#femail')).toHaveValue('jo@example.com');
    await expect(page.locator('#fmsg')).toHaveValue('Hello');
  });
});

test.describe('200% text', () => {
  for (const path of ['/', '/es/', '/hi/', '/404.html', '/redesign-2026/']) {
    test(`${path} has no sideways scroll at 320 px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path);
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
});

test.describe('Motion kit', () => {
  test('pressed chips draw a check, slow network shimmers then reveals, readings settle', async ({ page }) => {
    await page.goto('/');
    const slow = page.locator('[data-break="slow"]');
    const before = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el, '::before').maskImage);
    expect(await before('[data-break="slow"]')).toBe('none');
    await slow.click();
    expect(await before('[data-break="slow"]')).toContain('svg');
    await expect(page.locator('#st-status')).toHaveClass(/is-loading/);
    await expect(page.locator('#st-m-ms')).toHaveClass(/settle/);
    await expect(page.locator('#st-status')).not.toHaveClass(/is-loading/, { timeout: 3000 });
    await expect(page.locator('#st-status')).toHaveClass(/swap/);
  });

  test('Copy email swaps the icon and label, then swaps back', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    const btn = page.locator('#copyEmailBtn');
    await btn.click();
    await expect(btn.locator('span')).toHaveText(/Copied/);
    await expect(btn.locator('svg')).toHaveClass(/swap/);
    await expect(btn.locator('use')).toHaveAttribute('href', '#i-check');
    await expect(btn.locator('use')).toHaveAttribute('href', '#i-copy', { timeout: 3500 });
  });

  test('reduced motion keeps the state changes and drops the movement', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('[data-break="slow"]').click();
    const st = page.locator('#st-status');
    await expect(st).toHaveClass(/is-loading/);
    expect(await st.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    expect(await page.locator('#st-m-ms').evaluate((el) => getComputedStyle(el).animationDuration)).toBe('0s');
    await ctx.close();
  });
});

test.describe('Chrome states', () => {
  test('desktop header: name joins the monogram past the hero, underline follows the current section', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const name = page.locator('.site-header .brand-name');
    await expect(name).toHaveCSS('opacity', '0');
    await page.evaluate(() => document.getElementById('work')!.scrollIntoView({ behavior: 'instant' }));
    await expect(name).toHaveCSS('opacity', '1');
    const work = page.locator('.nav a[href="#work"]');
    await expect(work).toHaveAttribute('aria-current', 'location');
    const [ux, uw, left, width] = await work.evaluate((a) => { const n = a.closest('.nav') as HTMLElement; return [n.style.getPropertyValue('--ux'), n.style.getPropertyValue('--uw'), (a as HTMLElement).offsetLeft, (a as HTMLElement).offsetWidth]; });
    expect(ux).toBe(left + 'px');
    expect(Number(uw)).toBe(width);
  });

  test('segmented control marks the choice with a check; theme toggle shows its tooltip on focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.locator('label:has(input[name="theme-foot"][value="dark"])').click();
    const span = page.locator('input[name="theme-foot"][value="dark"] + span');
    await expect.poll(() => span.evaluate((el) => getComputedStyle(el, '::before').width)).toBe('11px');
    await page.locator('#theme-toggle').focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect.poll(() => page.locator('#theme-toggle').evaluate((el) => getComputedStyle(el, '::after').opacity)).toBe('1');
  });
});

test.describe('Assistive settings', () => {
  test('WCAG 1.4.12 text spacing: nothing clipped, no sideways scroll at 320', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const url of ['/', '/es/', '/404.html']) {
      await page.goto(url);
      await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
      const r = await page.evaluate(() => {
        const clipped = [...document.querySelectorAll('body *')].filter((e) => {
          const cs = getComputedStyle(e), el = e as HTMLElement;
          if (!el.offsetParent || el.clientWidth <= 1 || !/hidden|clip/.test(cs.overflow) || !e.textContent!.trim() || e.closest('.visually-hidden,.st-naive-wrap')) return false;
          return el.scrollHeight > el.clientHeight + 2 || (el.scrollWidth > el.clientWidth + 2 && cs.textOverflow !== 'ellipsis');
        }).map((e) => e.id || e.className);
        return { sw: document.documentElement.scrollWidth, clipped };
      });
      expect(r.sw, url).toBeLessThanOrEqual(320);
      expect(r.clipped, url).toEqual([]);
    }
  });

  test('forced colours keep pressed chips, the chosen segment and the divider visible', async ({ browser }) => {
    const ctx = await browser.newContext({ forcedColors: 'active', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('/');
    const chip = page.locator('[data-break="long"]');
    const bg = (sel: string, ps: string | null = null) => page.locator(sel).first().evaluate((el, ps) => getComputedStyle(el, ps).backgroundColor, ps);
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await chip.click();
    expect(await bg('[data-break="long"]')).not.toBe(canvas);
    expect(await bg('[data-break="long"]', '::before')).not.toBe(await bg('[data-break="long"]'));
    expect(await bg('input[name="theme-foot"]:checked + span')).not.toBe(canvas);
    expect(await bg('.st-split', '::before')).not.toBe(canvas);
    expect(await bg('.nav', '::after')).not.toBe(canvas);
    await ctx.close();
  });
});

