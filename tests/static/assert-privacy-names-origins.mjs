#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { deployRoot } from './deploy-root.mjs';

const POLICY = createRequire(import.meta.url)('../../site/build-csp.js').POLICY;
const page = fs.readFileSync(path.join(deployRoot(), 'privacy/index.html'), 'utf8');
const origins = [...new Set(POLICY.join(' ').match(/https:\/\/[^\s;]+/g))];
const missing = origins.filter((o) => !page.includes(new URL(o).hostname.split('.').slice(-2).join('.')));

if (missing.length) {
  console.error('The privacy page must name every outside origin the CSP allows. Missing:');
  missing.forEach((o) => console.error('  ', o));
  process.exit(1);
}
console.log('OK: /privacy/ names all', origins.length, 'outside origins in the CSP');
