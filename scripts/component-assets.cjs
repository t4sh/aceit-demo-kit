const { Parser } = require('htmlparser2');

// Match rendered elements, including nested includes. Examples in code blocks and
// script strings must not cause downloads. Each dependency appears at most once.
function componentAssets(html) {
  const assets = new Set();
  let templates = 0;
  const parser = new Parser({
    onclosetag(tag) {
      if (tag === 'template') templates--;
    },
    onopentag(tag, attrs) {
      if (tag === 'template') templates++;
      if (templates) return;
      const classes = (attrs.class || '').split(/\s+/);
      if (classes.includes('nav-04-inner')) assets.add('nav-04');
      if (classes.includes('reveal')) assets.add('observer');
      if (classes.includes('countup')) assets.add('countup');
      if (classes.includes('torchlight-reveal')) assets.add('torchlight');
      if (classes.includes('live-feed')) assets.add('live-feed');
      if (classes.includes('dash-lb-score')) assets.add('leaderboard-flip');
      if (attrs.id === 'hero-flip-strip') assets.add('flip-display');
      if (attrs.id === 'module-filters') assets.add('module-filter');
      if (attrs.id === 'agent-listings') assets.add('agent-filters');
      if (attrs.id === 'job-listings') assets.add('job-board-filters');
    },
  });
  parser.end(String(html));
  return [...assets];
}
module.exports = { componentAssets };
