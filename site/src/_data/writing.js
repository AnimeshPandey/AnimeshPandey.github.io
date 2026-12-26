const snapshot = require('./writing-snapshot.json');
const pipeline = require('./pipeline.json');

// ponytail: build-time read of the Casebook feed; offline builds use the committed snapshot.
const live = async () => {
  try {
    const r = await fetch('https://frontendcasebook.com/feed.json', { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).items.filter((i) => i.url.includes('/writing/')).map((i) => ({
      url: i.url, title: i.title, summary: i.summary || '', date: i.date_published.slice(0, 10),
      min: Math.max(1, Math.round(i.content_html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 230)),
    }));
  } catch {
    return snapshot;
  }
};

module.exports = async () => {
  const posts = await live();
  const month = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return {
    posts: posts.map((p) => ({ ...p, month: month(p.date) })),
    pipeline: pipeline.filter((d) => !posts.some((p) => p.url.endsWith(`/writing/${d.slug}/`))),
  };
};
