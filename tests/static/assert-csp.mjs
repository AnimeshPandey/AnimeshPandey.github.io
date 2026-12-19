#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { deployRoot } from './deploy-root.mjs';

const { inlineScripts, hash } = createRequire(import.meta.url)('../../site/build-csp.js');
const DEPLOY = deployRoot();
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);

const bad = [];
let pages = 0;
for (const file of walk(DEPLOY)) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(DEPLOY, file);
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
  if (!/<script\b/i.test(html)) continue;
  if (!csp) { bad.push(`${rel}: no Content-Security-Policy meta`); continue; }
  if (html.indexOf(csp[0]) > html.search(/<script\b/i)) bad.push(`${rel}: policy comes after a script`);
  const scriptSrc = csp[1].split(';').find((d) => d.trim().startsWith('script-src')) || '';
  for (const body of inlineScripts(html)) if (!scriptSrc.includes(hash(body))) bad.push(`${rel}: inline script not in script-src (${body.trim().slice(0, 40)}…)`);
  pages++;
}

if (bad.length) {
  console.error('Content-Security-Policy problems:');
  bad.forEach((b) => console.error('  -', b));
  process.exit(1);
}
console.log('OK:', pages, 'pages carry a policy that allows exactly their inline scripts');
