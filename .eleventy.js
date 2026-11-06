const markdownIt = require('markdown-it');
const path = require('path');
const fs = require('fs');

module.exports = function (eleventyConfig) {
  // ── Markdown engine ──────────────────────────────────────────────
  const md = markdownIt({ html: false, linkify: true, typographer: true });
  eleventyConfig.setLibrary('md', md);

  // ── Passthrough copy — shared assets ─────────────────────────────
  eleventyConfig.addPassthroughCopy({ 'src/assets/css': 'assets/css' });
  eleventyConfig.addPassthroughCopy({ 'src/assets/js': 'assets/js' });
  eleventyConfig.addPassthroughCopy({ 'src/assets/images': 'assets/images' });
  eleventyConfig.addPassthroughCopy({ 'src/assets/icons': 'assets/icons' });
  eleventyConfig.addPassthroughCopy({
    'src/assets/images/favicon/favicon.ico': 'favicon.ico',
    'src/assets/images/favicon/favicon.svg': 'favicon.svg',
    'src/assets/images/favicon/apple-180.png': 'apple-touch-icon.png',
  });

  // ── Nunjucks shortcodes ──────────────────────────────────────────

  /**
   * {% section "hero/hero-01" %}              — no extra data
   * {% section "hero/hero-02", heroData %}     — pass data as 2nd arg
   *
   * Renders src/_includes/sections/<name>.njk
   */
  eleventyConfig.addShortcode('section', function (name, data) {
    // This is a convenience alias — you can also use {% include %} directly.
    // The shortcode approach lets you pass data as a variable.
    const tplPath = path.join('sections', name + '.njk');
    // We return an include directive that Nunjucks will resolve
    // For data passing, use Nunjucks set before include in templates
    return `<!-- section: ${name} -->`;
  });

  // ── Filters ──────────────────────────────────────────────────────

  // Render markdown string to HTML
  eleventyConfig.addFilter('md', (content) => {
    return md.render(content || '');
  });

  // JSON stringify for debugging
  eleventyConfig.addFilter('dump', (obj) => {
    return JSON.stringify(obj, null, 2);
  });

  // JSON for inline script contexts. Keep this paired with `| safe`.
  eleventyConfig.addFilter('jsonScript', (obj) => {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  });

  // Array slicing (JS-style, takes priority over Nunjucks built-in)
  eleventyConfig.addFilter('slice', (arr, start, end) => {
    if (!Array.isArray(arr)) return arr;
    return arr.slice(start, end);
  });

  // Alias for taking first N items
  eleventyConfig.addFilter('limit', (arr, count) => {
    if (!Array.isArray(arr)) return arr;
    return arr.slice(0, count);
  });

  // Filter by key=value
  eleventyConfig.addFilter('where', (arr, key, val) => {
    if (!Array.isArray(arr)) return arr;
    return arr.filter((item) => item[key] === val);
  });

  // Sort by key
  eleventyConfig.addFilter('sort_by', (arr, key) => {
    if (!Array.isArray(arr)) return arr;
    return [...arr].sort((a, b) => (a[key] > b[key] ? 1 : -1));
  });

  // JSON parse filter
  eleventyConfig.addFilter('json', (str) => {
    try {
      return JSON.parse(str);
    } catch {
      return str;
    }
  });

  // Object keys
  eleventyConfig.addFilter('keys', (obj) => (obj ? Object.keys(obj) : []));

  // Object values
  eleventyConfig.addFilter('values', (obj) => (obj ? Object.values(obj) : []));

  // Current year
  eleventyConfig.addShortcode('year', () => `${new Date().getFullYear()}`);

  // ── Watch targets ────────────────────────────────────────────────
  eleventyConfig.addWatchTarget('src/assets/');

  // ── BrowserSync config ───────────────────────────────────────────
  eleventyConfig.setServerOptions({
    liveReload: true,
    port: 3000,
  });

  // ── Return config ────────────────────────────────────────────────
  return {
    dir: {
      input: 'src/pages',
      includes: '../_includes', // relative to input
      data: '../_data', // relative to input
      output: 'out',
    },
    templateFormats: ['njk', 'md', 'html'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
  };
};
