#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { deployRoot } from './deploy-root.mjs';

const ROOT = deployRoot();
const KEYS = new Set(['telephone', 'email']);
const pages = fs.readdirSync(ROOT, { recursive: true }).filter((f) => f.endsWith('.html'));

const hits = [];
const walk = (v, at, file) => {
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`, file));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    if (KEYS.has(k)) hits.push(`${file}: ${at}.${k}`);
    walk(x, `${at}.${k}`, file);
  }
  else if (typeof v === 'string' && /[\w.+-]+@[\w-]+\.[\w.]+|mailto:|tel:/.test(v)) hits.push(`${file}: ${at}`);
};
for (const file of pages) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) walk(JSON.parse(json), '$', file);
}

if (hits.length) {
  console.error('Structured data must not publish a phone number or email address:');
  hits.forEach((h) => console.error('  ', h));
  process.exit(1);
}
console.log('OK: no phone number or email in the structured data of', pages.length, 'pages');
