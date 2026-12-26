const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

module.exports = function (eleventyConfig) {
  /* Real word-count + reading-time readout for the article byline — computed
     from the actual prose HTML passed in, not hand-typed. ~200wpm, rounded
     up so a 90-second read doesn't show "0 min". */
  eleventyConfig.addFilter('wordStats', (html) => {
    const text = String(html || '').replace(/<[^>]*>/g, ' ');
    const words = (text.match(/\S+/g) || []).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return { words: words, minutes: minutes };
  });

  /* Page text comes from the English locale file, so the markup and the translations cannot drift apart. */
  const text = (key) => {
    const en = JSON.parse(fs.readFileSync(path.join(root, 'assets/i18n/locales/en.json'), 'utf8'));
    const v = key.split('.').reduce((o, k) => o && o[k], en);
    if (typeof v !== 'string') throw new Error(`No English text for "${key}"`);
    return v;
  };
  eleventyConfig.addFilter('enText', text);
  eleventyConfig.addShortcode('t', (tag, key, attrs) => `<${tag}${attrs ? ' ' + attrs : ''} data-i18n${/[<&]/.test(text(key)) ? '-html' : ''}="${key}">${text(key)}</${tag}>`);
  eleventyConfig.addShortcode('ta', (attr, key) => `data-i18n-attr="${attr}" data-i18n="${key}" ${attr}="${text(key).replace(/"/g, '&quot;')}"`);

  // Inline, so the first paint waits on no second request.
  eleventyConfig.addShortcode('css', (f) => fs.readFileSync(path.join(root, 'assets', f), 'utf8'));
  eleventyConfig.addFilter('isoDate', (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter('longDate', (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
  eleventyConfig.addFilter('rfc822', (d) => new Date(d).toUTCString());
  eleventyConfig.addCollection('articles', (api) =>
    api.getAll().filter((p) => p.data.publishedAt && !p.data.noindex)
      .sort((a, b) => new Date(b.data.publishedAt) - new Date(a.data.publishedAt)));

  eleventyConfig.on('eleventy.after', ({ dir }) => { require('./build-locales')(dir.output); require('./build-markdown')(dir.output); require('./build-csp')(dir.output); });

  eleventyConfig.addPassthroughCopy({ '../assets': 'assets' });
  eleventyConfig.addPassthroughCopy({ '../favicon.svg': 'favicon.svg' });
  eleventyConfig.addPassthroughCopy({ '../favicon.ico': 'favicon.ico' });
  eleventyConfig.addPassthroughCopy({ '../apple-touch-icon.png': 'apple-touch-icon.png' });
  eleventyConfig.addPassthroughCopy({ '../resume.pdf': 'resume.pdf' });
  eleventyConfig.addPassthroughCopy({ '../site.webmanifest': 'site.webmanifest' });
  eleventyConfig.addPassthroughCopy({ '../sitemap.xml': 'sitemap.xml' });
  eleventyConfig.addPassthroughCopy({ '../robots.txt': 'robots.txt' });
  eleventyConfig.addPassthroughCopy({ '../1f59019b8442a437558b7b02ec8632c6.txt': '1f59019b8442a437558b7b02ec8632c6.txt' });

  return {
    dir: {
      input: 'src',
      // Local-dev escape hatch: on machines where the repo lives under a
      // synced folder (e.g. iCloud Drive's ~/Documents), rapid rebuilds of
      // the default in-tree `_site` can race the sync daemon and leave
      // "conflict copy" junk files behind. Set ELEVENTY_OUTPUT_DIR to an
      // unsynced path (e.g. /tmp/...) to build there instead. Unset in CI
      // and for anyone else cloning the repo, so the default `_site` output
      // (what the deploy workflow expects) is unchanged.
      output: process.env.ELEVENTY_OUTPUT_DIR || '_site',
      includes: '_includes',
      data: '_data',
    },
    pathPrefix: '/',
    htmlTemplateEngine: 'njk',
    dataTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
  };
};
