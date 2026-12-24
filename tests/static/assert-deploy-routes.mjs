#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { deployRoot } from './deploy-root.mjs';

const DEPLOY = deployRoot();
const REQUIRED = ['index.html', 'es/index.html', 'hi/index.html', '404.html', 'assets/sw-migrate.js', 'sw.js', 'contrast-audit/index.html', 'redesign-2026/index.html', 'review-desk/index.html', 'agent-console/index.html', 'break-any-page/index.html', 'privacy/index.html', 'break-any-page/stress.js', 'cases/index.html'];
const errors = REQUIRED.filter((rel) => !fs.existsSync(path.join(DEPLOY, rel))).map((rel) => `missing ${rel}`);

const redirects = JSON.parse(fs.readFileSync(new URL('../../site/src/_data/casesRedirects.json', import.meta.url), 'utf8'));
for (const target of redirects) {
  const file = path.join(DEPLOY, 'cases', target, 'index.html');
  const want = `<link rel="canonical" href="https://frontendcasebook.com/${target}">`;
  if (!fs.existsSync(file)) errors.push(`missing redirect cases/${target}`);
  else if (!fs.readFileSync(file, 'utf8').includes(want)) errors.push(`cases/${target} does not point at frontendcasebook.com/${target}`);
}

const pages = fs.readdirSync(path.join(DEPLOY, 'cases'), { recursive: true })
  .filter((rel) => path.basename(rel) === 'index.html')
  .map((rel) => `https://anmshpndy.com/cases/${rel.slice(0, -'index.html'.length)}`);
const sitemap = path.join(DEPLOY, 'cases/sitemap.xml');
const listed = fs.existsSync(sitemap) ? [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]) : [];
if (listed.length !== pages.length) errors.push(`cases/sitemap.xml lists ${listed.length} addresses, the build has ${pages.length} redirect pages`);
pages.filter((url) => !listed.includes(url)).forEach((url) => errors.push(`cases/sitemap.xml is missing ${url}`));

if (errors.length) {
  console.error('Deploy route failures:');
  errors.slice(0, 20).forEach((e) => console.error('  -', e));
  process.exit(1);
}
console.log('OK:', REQUIRED.length, 'routes and', redirects.length, '/cases/ redirects to frontendcasebook.com, all in cases/sitemap.xml');
