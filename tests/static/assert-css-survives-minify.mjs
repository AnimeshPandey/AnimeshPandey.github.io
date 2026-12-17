import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../assets');
const FILES = ['site.css', 'theme.css', 'styles/foundation.css', 'recruiter.css', 'eggs.css'];
// clean-css, run only at deploy, turns these into rules browsers throw away
const BROKEN = [/@starting-style/, /:nth-(last-)?child\([^)]*\sof\s/];

const hits = FILES.flatMap((f) => fs.readFileSync(path.join(ASSETS, f), 'utf8').split('\n')
  .flatMap((line, i) => (BROKEN.some((re) => re.test(line)) ? [`assets/${f}:${i + 1}: ${line.trim().slice(0, 120)}`] : [])));

if (hits.length) {
  console.error(`FAIL: the deploy's CSS minifier breaks this syntax:\n${hits.join('\n')}`);
  process.exit(1);
}
console.log(`OK: nothing the deploy minifier breaks in ${FILES.length} stylesheets`);
