const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const POLICY = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://api.web3forms.com https://api.github.com https://frontendcasebook.com https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
];

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);

const inlineScripts = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attrs]) => !/\bsrc=/i.test(attrs) && (!/\btype=/i.test(attrs) || /type="(text\/javascript|module)"/i.test(attrs)))
  .map(([, , body]) => body);

const hash = (body) => `'sha256-${crypto.createHash('sha256').update(body, 'utf8').digest('base64')}'`;

// Runs last, after the locale pages are written, so every inline script is hashed as served.
module.exports = (out) => {
  for (const file of walk(out)) {
    const html = fs.readFileSync(file, 'utf8');
    const charset = html.match(/<meta charset="[^"]*"\s*\/?>/i);
    if (!charset || html.includes('http-equiv="Content-Security-Policy"')) continue;
    const hashes = [...new Set(inlineScripts(html).map(hash))].join(' ');
    const policy = POLICY.map((d) => (d.startsWith('script-src') && hashes ? `${d} ${hashes}` : d)).join('; ');
    const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
    fs.writeFileSync(file, html.replace(charset[0], `${charset[0]}\n  ${meta}`));
  }
};

module.exports.inlineScripts = inlineScripts;
module.exports.hash = hash;
module.exports.POLICY = POLICY;
