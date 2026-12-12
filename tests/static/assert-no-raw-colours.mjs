#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
// Tokens live in theme.css and styles/foundation.css; eggs.css is the theme easter egg.
const FILES = ['assets/site.css', 'assets/recruiter.css'];
const RAW = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(/i;

const hits = [];
for (const rel of FILES) {
  const text = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of text.matchAll(/[^;{}]+/g)) {
    const d = m[0];
    if (/^\s*--/.test(d)) continue;
    const line = text.slice(0, m.index + d.search(/\S/)).split('\n').length;
    if (RAW.test(d)) hits.push(`${rel}:${line}: raw colour, use a token`);
    if (/z-index:\s*-?(?:[2-9]|\d{2,})/.test(d)) hits.push(`${rel}:${line}: raw z-index, use a --z-* token`);
  }
}

if (hits.length) {
  console.error('Raw values outside the token files:');
  hits.forEach((h) => console.error('  ', h));
  process.exit(1);
}
console.log('OK: no raw colours or z-index in', FILES.length, 'stylesheets');
