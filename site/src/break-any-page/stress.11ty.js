module.exports = class {
  data() { return { permalink: '/break-any-page/stress.js', eleventyExcludeFromCollections: true }; }
  render({ stress }) { return stress.code; }
};
