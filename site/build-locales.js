const fs = require('fs');
const path = require('path');
const { parseHTML } = require('linkedom');
const i18n = require('../assets/i18n/i18n.js');

const ORIGIN = 'https://anmshpndy.com';
const OG_LOCALE = { es: 'es_ES', hi: 'hi_IN' };

module.exports = function buildLocales(outDir) {
  const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
  for (const loc of Object.keys(OG_LOCALE)) {
    const dict = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/i18n/locales', loc + '.json'), 'utf8'));
    const { document } = parseHTML(html);
    i18n.applyTranslations(dict, document);
    i18n.applyLangMeta(loc, document);
    i18n.applyMeta(dict, document);
    if (loc === 'hi') document.querySelector('link[rel="preload"][as="font"]').insertAdjacentHTML('afterend', '<link rel="preload" href="/assets/fonts/anek-devanagari.woff2" as="font" type="font/woff2" crossorigin />');
    document.querySelectorAll('[data-lang-control] input').forEach((r) => (r.value === loc ? r.setAttribute('checked', '') : r.removeAttribute('checked')));
    const set = (sel, attr, val) => { const el = document.querySelector(sel); if (el && val) el.setAttribute(attr, val); };
    set('link[rel="canonical"]', 'href', ORIGIN + '/' + loc + '/');
    set('meta[property="og:url"]', 'content', ORIGIN + '/' + loc + '/');
    set('meta[property="og:locale"]', 'content', OG_LOCALE[loc]);
    for (const k of ['og:title', 'twitter:title']) set(`meta[property="${k}"], meta[name="${k}"]`, 'content', dict.meta && dict.meta.title);
    for (const k of ['og:description', 'twitter:description']) set(`meta[property="${k}"], meta[name="${k}"]`, 'content', dict.meta && dict.meta.description);
    // Structured data has to say what this page says, so its questions and address follow the language.
    const ld = document.querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(ld.textContent);
    for (const node of data['@graph']) {
      if (node['@type'] === 'ProfilePage') Object.assign(node, { '@id': `${ORIGIN}/${loc}/#webpage`, url: `${ORIGIN}/${loc}/`, inLanguage: loc, name: dict.meta.title, description: dict.meta.description });
      if (node['@type'] === 'FAQPage') Object.assign(node, { '@id': `${ORIGIN}/${loc}/#faq`, inLanguage: loc, mainEntity: dict.faq.items.filter((f) => !f.aHtml.includes('mailto:')).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.aHtml.replace(/<[^>]+>/g, '') } })) });
    }
    ld.textContent = JSON.stringify(data);
    fs.mkdirSync(path.join(outDir, loc), { recursive: true });
    fs.writeFileSync(path.join(outDir, loc, 'index.html'), document.toString());
  }
};
