#!/usr/bin/env node
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const DEPLOY =
  process.env.DEPLOY_DIR ||
  path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '_deploy');
const PORT = Number(process.env.TEST_PORT || 8765);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
};

function safeJoin(root, reqPath) {
  const decoded = decodeURIComponent(reqPath.split('?')[0]);
  let rel = decoded;
  if (rel.endsWith('/')) rel += 'index.html';
  if (rel === '' || rel === '/') rel = '/index.html';
  const abs = path.normalize(path.join(root, rel.replace(/^\//, '')));
  if (!abs.startsWith(root)) return null;
  return abs;
}

// Local runs stay out of the site's analytics.
const page = (f) => fs.readFileSync(f, 'utf8').replace(/<script[^>]*static\.cloudflareinsights\.com[^>]*><\/script>/g, '');

const server = http.createServer((req, res) => {
  const file = safeJoin(DEPLOY, req.url || '/');
  if (!file) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  let target = file;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    if (!req.url.split('?')[0].endsWith('/')) {
      res.writeHead(301, { Location: req.url.replace(/(\?|$)/, '/$1') });
      res.end();
      return;
    }
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target)) {
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    res.end(page(path.join(DEPLOY, '404.html')));
    return;
  }
  const ext = path.extname(target);
  if (ext === '.html') {
    res.writeHead(200, { 'Content-Type': MIME[ext] });
    res.end(page(target));
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving ${DEPLOY} at http://127.0.0.1:${PORT}/`);
});
