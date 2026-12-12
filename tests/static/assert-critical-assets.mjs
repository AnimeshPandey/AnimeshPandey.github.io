#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { deployRoot } from './deploy-root.mjs';

const DEPLOY = deployRoot();
const PORTFOLIO = [
  'assets/theme.js',
  'assets/nav.js',
  'assets/site.css',
  'assets/stress.js',
  'assets/i18n/i18n.js',
];

const missing = [];
for (const rel of PORTFOLIO) {
  if (!fs.existsSync(path.join(DEPLOY, rel))) missing.push(rel);
}

if (missing.length) {
  console.error('Missing critical assets:');
  missing.forEach((m) => console.error('  -', m));
  process.exit(1);
}

console.log('OK:', PORTFOLIO.length, 'critical assets present');
