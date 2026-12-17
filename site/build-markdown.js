const fs = require('fs');
const path = require('path');
const { parseHTML } = require('linkedom');

const ORIGIN = 'https://anmshpndy.com/';
const SKIP = 'script, style, form, button, svg, img, iframe, label, .dock, .tc, .marks, .marks-cap, .tests, #live, [aria-hidden="true"], [hidden]';
const url = (href) => new URL(href, ORIGIN).href.replace(ORIGIN + '#top', ORIGIN);
const tidy = (s) => s.replace(/\s+/g, ' ').trim();

function inline(node) {
  if (node.nodeType === 3) return node.textContent.replace(/\s+/g, ' ');
  if (node.nodeType !== 1 || node.matches(SKIP)) return '';
  const inner = [...node.childNodes].map(inline).join('');
  switch (node.tagName) {
    case 'A': return inner.trim() ? `[${inner.trim()}](${url(node.getAttribute('href'))})` : '';
    case 'CODE': return '`' + node.textContent + '`';
    case 'B': case 'STRONG': return inner.trim() ? `**${inner.trim()}**` : '';
    case 'BR': return ' ';
    default: return inner;
  }
}

function block(node, out) {
  if (node.nodeType !== 1 || node.matches(SKIP)) return;
  const tag = node.tagName, put = (s) => { if (tidy(s)) out.push(s); };
  if (/^H[1-6]$/.test(tag)) return put('#'.repeat(+tag[1]) + ' ' + tidy(inline(node)));
  if (tag === 'PRE') return put('```\n' + node.textContent.replace(/^\n|\s+$/g, '') + '\n```');
  if (tag === 'UL' || tag === 'OL') return put([...node.children].map((li, i) => (tag === 'OL' ? `${i + 1}. ` : '- ') + tidy(inline(li))).join('\n'));
  if (tag === 'DL') return put([...node.children].map((d) => `- ${tidy(inline(d.children[0]))}: ${tidy(inline(d.children[1]))}`).join('\n'));
  if (tag === 'TABLE') {
    const rows = [...node.querySelectorAll('tr')].map((r) => '| ' + [...r.children].map((c) => tidy(inline(c))).join(' | ') + ' |');
    rows.splice(1, 0, '|' + ' --- |'.repeat(node.querySelector('tr').children.length));
    return put(rows.join('\n'));
  }
  if (node.classList.contains('bars')) return put(`Before: ${tidy(node.querySelector('.was .v').textContent)}. After: ${tidy(node.querySelector('.now .v').textContent)}.`);
  if (node.classList.contains('more')) return;
  if (node.classList.contains('num')) { node.nextElementSibling.prepend(node.textContent + ' '); return; }
  if (/^(P|SPAN|FIGCAPTION|SMALL|TIME|B|A|CODE)$/.test(tag)) return put(tidy(inline(node)));
  [...node.childNodes].forEach((c) => (c.nodeType === 3 ? put(tidy(c.textContent)) : block(c, out)));
}

module.exports = function buildMarkdown(outDir) {
  const pages = fs.readdirSync(outDir).filter((d) => !/^(es|hi|cases|assets)$/.test(d) && fs.existsSync(path.join(outDir, d, 'index.html'))).map((d) => d + '/');
  for (const p of ['', ...pages]) {
    const file = path.join(outDir, p, 'index.html');
    const { document } = parseHTML(fs.readFileSync(file, 'utf8'));
    if (!document.querySelector('link[type="text/markdown"][rel="alternate"]')) continue;
    const out = [`> ${document.querySelector('meta[name="description"]').getAttribute('content')}\n> Source: ${ORIGIN}${p}`];
    block(document.querySelector('main'), out);
    const brief = document.querySelector('#brief-text');
    if (brief) { out.push('## Summary'); block(brief, out); }
    fs.writeFileSync(path.join(outDir, p, 'index.md'), out.join('\n\n') + '\n');
  }
};
