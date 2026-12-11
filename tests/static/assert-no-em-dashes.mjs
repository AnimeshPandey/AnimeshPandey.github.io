#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
// Article prose under site/src is the author's own and is edited only with their OK.
const FILES = ['index.html', '404.html', 'llms.txt', 'assets/recruiter-data.js',
  'assets/i18n/locales/en.json', 'assets/i18n/locales/es.json', 'assets/i18n/locales/hi.json'];

const hits = [];
for (const rel of FILES) {
  let text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  text = text.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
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
