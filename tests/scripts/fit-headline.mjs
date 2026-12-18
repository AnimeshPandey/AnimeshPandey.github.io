// Solves the headline for three shapes and writes it into the locale files, so the first paint needs no script.
// Usage: node scripts/fit-headline.mjs   (again after a headline, font or fit.js change)
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(root + p, 'utf8');
const font = (f) => `url(data:font/woff2;base64,${readFileSync(root + 'assets/fonts/' + f + '.woff2').toString('base64')})`;
const css = read('assets/theme.css').replace(/url\('\/assets\/fonts\/([\w-]+)\.woff2'\)/g, (_, f) => font(f)) + read('assets/site.css');
const SHAPES = [['n', 72], ['m', 36], ['l', 24]];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<style>${css}</style><body><h1 id="h">x</h1></body>`);
await page.addScriptTag({ content: read('assets/fit.js') });

const solve = async (lang, text, short) => {
  await page.evaluate(async ([l, t]) => { document.documentElement.lang = l; window.fit.reset(); await document.fonts.load('640 100px Anek', t); await document.fonts.load('640 100px "Anek Hindi"', t); await document.fonts.ready; }, [lang, text]);
  const shapes = await page.evaluate(([t, hs]) => hs.map((h) => window.fit(t, 1000, h * 10, document.getElementById('h'))), [text, short ? [24, 24, 24] : SHAPES.map((s) => s[1])]);
  // The width axis isn't quite linear, so measure each line once more and correct it.
  await page.evaluate((all) => {
    const box = document.createElement('div');
    box.className = 'big';
    document.body.append(box);
    const got = all.map((lines) => lines.map((l) => {
      box.innerHTML = '<span class="line"></span>';
      box.firstChild.textContent = l.t;
      box.firstChild.style.cssText = `font-size:${l.size}px;font-stretch:${l.st}%`;
      return box.firstChild.getBoundingClientRect().width;
    }));
    box.remove();
    return got;
  }, shapes).then((got) => shapes.forEach((lines, i) => lines.forEach((l, j) => { if (l.cap > 0.99) l.size *= 994 / got[i][j]; })));
  const words = text.trim().split(/\s+/);
  const cuts = [...new Set(shapes.flatMap((s) => s.map((l) => l.to)))].sort((a, b) => a - b);
  let from = 0;
  return cuts.map((to) => {
    const vars = shapes.map((s, i) => { const l = s.find((x) => x.from <= from && x.to >= to); const k = SHAPES[i][0]; return `--${k}:${+(l.size / 10).toFixed(3)};--${k}w:${+l.st.toFixed(1)}`; }).join(';');
    const lh = shapes[0][0].lh === 0.84 ? '' : `;--lh:${shapes[0][0].lh}`;
    const br = shapes.map((s, i) => (to < words.length && s.some((l) => l.to === to) ? 'b' + SHAPES[i][0] : '')).filter(Boolean).join(' ');
    const html = `<span style="${vars}${lh}">${words.slice(from, to).join(' ')}${to < words.length ? ' ' : ''}</span>${br ? `<br class="${br}">` : ''}`;
    from = to;
    return html;
  }).join('');
};

for (const lang of ['en', 'es', 'hi']) {
  const file = `assets/i18n/locales/${lang}.json`, d = JSON.parse(read(file));
  d.hero.title = await solve(lang, d.hero.pattern.replace('{x}', d.hero.real));
  d.contact.big = await solve(lang, d.sections.contact.title, true);
  writeFileSync(root + file, JSON.stringify(d, null, 2) + '\n');
  console.log(lang, d.hero.title.replace(/<br class="([^"]+)">/g, ' /$1/ ').replace(/<[^>]+>/g, ''), '|', d.contact.big.replace(/<[^>]+>/g, ''));
}
await browser.close();
