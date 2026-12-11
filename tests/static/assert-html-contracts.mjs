#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
import { deployRoot } from './deploy-root.mjs';

const DEPLOY = deployRoot();

const errors = [];

function assertContains(file, patterns, label) {
  const html = fs.readFileSync(file, 'utf8');
  for (const p of patterns) {
    if (typeof p === 'string') {
      if (!html.includes(p)) errors.push(`${label}: missing "${p}" in ${path.relative(DEPLOY, file)}`);
    } else if (!p.test(html)) {
      errors.push(`${label}: pattern ${p} failed in ${path.relative(DEPLOY, file)}`);
    }
  }
}

// Portfolio home
assertContains(
  path.join(DEPLOY, 'index.html'),
  ['<main', 'platform-header', 'https://frontendcasebook.com/', 'sw-migrate.js', 'id="hero"'],
  'portfolio-home'
);

// Casebook hub
if (errors.length) {
  console.error('HTML contract failures:');
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
}
console.log('OK: HTML contracts for the portfolio home');
