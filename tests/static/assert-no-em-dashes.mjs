#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SITE_SRC = fs.readdirSync(path.join(ROOT, 'site/src'), { recursive: true })
  .filter((f) => /\.(njk|md|html)$/.test(f)).map((f) => path.join('site/src', f));
const FILES = ['site/src/llms.njk', 'site.webmanifest', 'site/src/_data/home.js',
  'assets/i18n/locales/en.json', 'assets/i18n/locales/es.json', 'assets/i18n/locales/hi.json', ...SITE_SRC];

const hits = [];
for (const rel of FILES) {
  let text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  text = text.replace(/\{#[\s\S]*?#\}/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  text.split('\n').forEach((line, i) => {
    // A lone "—" is the empty-value placeholder in the vitals readout; dashes between words are the tell.
    if (/\S\s?—\s?\S/.test(line.replace(/>—</g, '><'))) hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 100)}`);
  });
}

if (hits.length) {
  console.error('Em dashes in site copy (rewrite with a colon, comma, parentheses or a new sentence):');
  hits.forEach((h) => console.error('  ', h));
  process.exit(1);
}
console.log('OK: no em dashes in', FILES.length, 'copy files');
