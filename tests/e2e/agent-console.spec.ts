import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'fs';
import { layoutAudit } from '../lib/layout-audit.js';

const FIRST = 'Sorry your 18:40 was cancelled. I will find your booking first, then check what sails next.';

async function open(page: Page, ...faults: string[]) {
  await page.clock.install();
  await page.goto('/agent-console/');
  for (const f of faults) await page.locator(`[name="fault"][value="${f}"]`).check();
}
const go = (page: Page) => page.locator('#ac-go');
const entries = (page: Page, who: string) => page.locator('#ac-talk > li').filter({ has: page.locator('.who', { hasText: new RegExp(`^${who}$`) }) });
const run = (page: Page, ms: number) => page.clock.runFor(ms);

test('a clean run streams, asks before acting, and gives a receipt from the tool reply', async ({ page }) => {
  await open(page);
  await go(page).click();
  await expect(go(page)).toHaveText('Stop');
  await run(page, 12_000);
  const ask = page.getByRole('group', { name: 'Move booking FX-2140 to the 20:15?' });
  await expect(ask).toContainText('£0.00');
  await expect(page.locator('#ac-status')).toContainText('needs your OK');
  await ask.getByRole('button', { name: 'Approve' }).click();
  await expect(ask).toContainText('You approved at');
  await run(page, 6_000);
  const receipt = entries(page, 'Receipt');
  await expect(receipt).toContainText('K7Q2-0915');
  await expect(receipt).toContainText('Approved by');
  await expect(go(page)).toHaveText('Run again');
  await expect(entries(page, 'Caught')).toHaveCount(0);
});

test('a dropped line reconnects and skips what it already showed', async ({ page }) => {
  await open(page, 'drop');
  await go(page).click();
  await run(page, 1_000);
  await expect(entries(page, 'Caught')).toContainText('The line dropped after event 9');
  await run(page, 1_500);
  await expect(entries(page, 'Recovered').first()).toContainText('4 events it had already shown');
  await expect(entries(page, 'Agent').first().locator('p')).toHaveText(FIRST);
  await expect(page.locator('#ac-ev .dup')).toHaveCount(4);
});

test('a slow tool says so, and Stop is honest about what changed', async ({ page }) => {
  await open(page, 'slow');
  await go(page).click();
  await run(page, 6_000);
  await expect(entries(page, 'Waiting')).toContainText('list_sailings has taken 3 seconds');
  await go(page).click();
  await expect(entries(page, 'Stopped')).toHaveText(/You stopped this run. Nothing was changed./);
  const count = await page.locator('#ac-talk > li').count();
  await run(page, 10_000);
  await expect(page.locator('#ac-talk > li')).toHaveCount(count);
});

test('a junk reply is shown as text, never used, and the agent asks again', async ({ page }) => {
  await open(page, 'junk');
  await go(page).click();
  await run(page, 14_000);
  await expect(page.locator('#ac-talk .raw')).toContainText('<h1>502 Bad Gateway</h1>');
  await expect(page.locator('#ac-talk h1, #ac-talk center')).toHaveCount(0);
  await expect(entries(page, 'Caught')).toContainText('an HTML error page');
  await expect(page.getByRole('group', { name: 'Move booking FX-2140 to the 20:15?' })).toBeVisible();
});

test('pressing twice starts one run and decides once', async ({ page }) => {
  await open(page, 'double');
  await go(page).click();
  await run(page, 200);
  await expect(go(page)).toHaveText('Stop');
  await expect(entries(page, 'You')).toHaveCount(1);
  await expect(entries(page, 'Caught')).toContainText('would have stopped the run it just started');
  await run(page, 12_000);
  await page.getByRole('button', { name: 'Approve' }).click();
  await run(page, 200);
  await expect(entries(page, 'Caught').last()).toContainText('decided once');
  await run(page, 6_000);
  await expect(entries(page, 'Receipt')).toHaveCount(1);
});

test('declining changes nothing, and the receipt says so', async ({ page }) => {
  await open(page);
  await go(page).click();
  await run(page, 12_000);
  await page.getByRole('button', { name: 'Decline' }).click();
  await run(page, 6_000);
  await expect(entries(page, 'Receipt')).toContainText('Declined by');
  await expect(entries(page, 'Receipt')).toContainText('Nothing was changed.');
  await expect(entries(page, 'Receipt')).not.toContainText('K7Q2-0915');
});

test('without JavaScript the page explains every fault', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/agent-console/');
  await expect(page.locator('#console')).toBeHidden();
  await expect(page.locator('.faults-how dt')).toHaveText(['Drop the line', 'Slow tool', 'Junk reply', 'Press twice', 'Decline']);
  await context.close();
});

const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const LONG = 'Maria Fernanda de los Ángeles Castellanos Villanueva Hernández-Oyelaran Krishnamurthy';
const TOKEN = 'FX' + '7'.repeat(38) + 'Q'.repeat(40);
const WORDS = `${LONG} 🚢⛴️ عبّارة الساعة السادسة ताज़ा जानकारी ${TOKEN}`;

// Worst-case data on the same tape format; served in place of the real tape.
const stressTape = (rows: number, v: string | null) => `import { say, call, reply } from './player.js?v=${v}';
const sailings = { sailings: Array.from({ length: ${rows} }, (_, i) => ({ time: i % 2 ? '23:59' : '${LONG}', seats: [0, 1, -3, 123456789012][i % 4] })) };
export default {
  input: ${JSON.stringify(('My 18:40 ferry was cancelled. ' + WORDS + ' ').repeat(3))},
  runs: {
    start: [
      [0, { type: 'RUN_STARTED', threadId: 't1', runId: 'r1' }],
      ...say('m1', ${JSON.stringify(WORDS + ' ' + WORDS)}, 5),
      ...call('c1', 'find_booking', { ref: '${TOKEN}' }, 5),
      ...reply('c1', 50, { ref: '${TOKEN}', sailing: '${LONG}', status: 'cancelled', passengers: 123456789012 }),
      ...call('c2', 'list_sailings', { date: 'today', after: '${LONG}' }, 5),
      ...reply('c2', 50, sailings),
      ...call('c3', 'rebook', { ref: '${TOKEN}', from: '${LONG}', to: '${TOKEN}', fareChange: -123456789012 }, 5),
      [5, { type: 'RUN_FINISHED', threadId: 't1', runId: 'r1', outcome: { type: 'interrupt', interrupts: [{ id: 'i1', reason: 'tool_call', toolCallId: 'c3' }] } }],
    ],
    'i1:yes': [
      [0, { type: 'RUN_STARTED', threadId: 't1', runId: 'r2' }],
      ...reply('c3', 50, { ref: '${TOKEN}', sailing: '${TOKEN}', fareChange: 123456789012, confirmation: '${TOKEN}' }),
      ...say('m4', ${JSON.stringify(WORDS)}, 5),
      [5, { type: 'RUN_FINISHED', threadId: 't1', runId: 'r2', outcome: { type: 'success' } }],
    ],
  },
  faults: { drop: { after: 9, replay: 4 }, slow: { toolCallId: 'c2', by: 7000 }, junk: { toolCallId: 'c2', steps: reply('c2', 50, '<h1>' + '${TOKEN}'.repeat(40) + '</h1>') } },
};`;

async function finishEverything(page: Page) {
  for (const f of ['drop', 'slow', 'junk', 'double']) await page.locator(`[name="fault"][value="${f}"]`).check();
  await go(page).click();
  await run(page, 30_000);
  await page.getByRole('button', { name: 'Approve' }).click();
  await run(page, 10_000);
  await expect(entries(page, 'Receipt')).toHaveCount(1);
}

test.describe('every fault at once', () => {
  test.use({ bypassCSP: true });
  test('a finished run has no axe violations in any theme', async ({ page }) => {
  test.setTimeout(120_000);
  await open(page);
  await finishEverything(page);
  await page.locator('#ac-events').evaluate((d: HTMLDetailsElement) => { d.open = true; });
  await page.addScriptTag({ content: axeSource });
  const found: string[] = [];
  for (const theme of ['light', 'dark', 'pocket', 'blueprint', 'thermal', 'high-contrast']) {
    await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    const { violations } = await page.evaluate(() => (window as any).axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
    for (const v of violations) for (const n of v.nodes.slice(0, 3)) found.push(`[${theme}] ${v.id}: ${n.target.join(' ')}`);
  }
  expect(found, found.join('\n')).toEqual([]);
  });
});

for (const rows of [0, 1, 45]) {
  test(`worst-case data with ${rows} sailings fits at every size`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.route('**/assets/agent/tape.js*', (r) => r.fulfill({ contentType: 'application/javascript', body: stressTape(rows, new URL(r.request().url()).searchParams.get('v')) }));
    await open(page);
    await finishEverything(page);
    await page.locator('#ac-events').evaluate((d: HTMLDetailsElement) => { d.open = true; });
    await expect(page.locator('#ac-talk .raw')).toHaveCount(1);
    const found: string[] = [];
    for (const [width, height] of [[320, 568], [375, 812], [768, 1024], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      for (const p of await page.evaluate(layoutAudit, { width, touch: width < 1024 })) found.push(`${width}: ${p}`);
    }
    expect(found, found.join('\n')).toEqual([]);
  });
}
