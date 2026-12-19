const BOOK = 'https://frontendcasebook.com/book/';
const TRACK = { react: 'React', javascript: 'JavaScript', accessibility: 'Accessibility', 'performance-cwv': 'Performance', 'state-architecture': 'State architecture', security: 'Security', 'ai-frontend-integration': 'AI frontend integration', 'agent-architecture': 'Agent architecture' };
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

// ponytail: build-time read; offline builds drop the receipt counts and keep the stored case count.
module.exports = async () => {
  try {
    const { items } = await (await fetch('https://frontendcasebook.com/feed.json', { signal: AbortSignal.timeout(8000) })).json();
    const receipts = {};
    for (const [slug, chapter] of Object.entries(CHAPTER)) {
      const track = items.find((i) => i.url.endsWith(`/${slug}/`))?.tags[0];
      if (!track) continue;
      receipts[`https://frontendcasebook.com/${slug}/`] = {
        more: items.filter((i) => i.tags.includes(track)).length - 1,
        track: `https://frontendcasebook.com/cases/?track=${track}`,
        trackName: TRACK[track] || track,
        chapter: `${BOOK}${chapter}/`,
        num: chapter.slice(0, chapter.indexOf('-')),
      };
    }
    return { receipts, count: items.length };
  } catch {
    return { receipts: {} };
  }
};
