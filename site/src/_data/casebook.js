const BOOK = 'https://frontendcasebook.com/book/';
const DATA = 'https://frontendcasebook.com/data/';
const CHAPTER = {
  'key-prop-identity': '30-react-keys-lists-effects',
  'closure-stale-state': '02-event-loop',
  'focus-visible-not-outline-none': '21-accessible-patterns',
  'hydration-two-trees': '26-ssr-hydration',
  'lcp-not-hero-image': '20-web-vitals',
  'url-as-source-of-truth': '48-url-state-and-deep-linking',
  'secrets-in-client-bundle': '22-xss-safe-html',
  'streaming-tokens-ui-buffer': '87-streaming-llm-output',
  'mcp-host-client-server': '93-agent-protocol-landscape',
};

// ponytail: build-time read of the Casebook's public data (docs/contracts there); offline builds drop the receipts.
const get = async (file) => {
  const r = await fetch(DATA + file, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${file}: ${r.status}`);
  return r.json();
};

module.exports = async () => {
  try {
    const [{ cases }, { tracks }] = await Promise.all([get('cases.json'), get('tracks.json')]);
    const receipts = {};
    for (const [slug, chapter] of Object.entries(CHAPTER)) {
      const c = cases.find((x) => x.slug === slug);
      const t = c && tracks.find((x) => x.id === c.track);
      if (!t) continue;
      receipts[c.url] = {
        more: t.liveCases - 1,
        track: t.url,
        trackName: t.label,
        chapter: `${BOOK}${chapter}/`,
        num: chapter.slice(0, chapter.indexOf('-')),
      };
    }
    return { receipts, count: cases.length };
  } catch {
    return { receipts: {} };
  }
};
