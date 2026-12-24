const assets = require('./scripts/component-assets.cjs');
const recipes = require('./scripts/collections.cjs');
const sections = require('./scripts/sections.cjs');
const markdownIt = require('markdown-it');

module.exports = function (eleventyConfig) {
  recipes.register(eleventyConfig);
  eleventyConfig.addFilter("componentAssets", assets.componentAssets);
  eleventyConfig.on('eleventy.before', sections.reload);
  eleventyConfig.addFilter('sectionInput', sections.validate);
  eleventyConfig.addFilter('sectionPath', sections.sectionPath);

  // ── Markdown engine ──────────────────────────────────────────────
  const md = markdownIt({ html: false, linkify: true, typographer: true });
  eleventyConfig.setLibrary('md', md);

  // ── Passthrough copy — shared assets ─────────────────────────────
  eleventyConfig.addPassthroughCopy({ 'src/assets/css': 'assets/css' });
  eleventyConfig.addPassthroughCopy({ 'src/assets/js': 'assets/js' });
  eleventyConfig.addPassthroughCopy({
    'node_modules/@tailwindcss/browser/dist/index.global.js': 'assets/js/tailwind-browser.js',
    'node_modules/@tailwindcss/browser/LICENSE': 'assets/licenses/tailwind-MIT.txt',
  });
  eleventyConfig.addPassthroughCopy({ 'src/assets/images': 'assets/images' });
  eleventyConfig.addPassthroughCopy({ 'src/assets/icons': 'assets/icons' });
  eleventyConfig.addPassthroughCopy({
    'src/assets/images/favicon/favicon.ico': 'favicon.ico',
    'src/assets/images/favicon/favicon.svg': 'favicon.svg',
    'src/assets/images/favicon/apple-180.png': 'apple-touch-icon.png',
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

  eleventyConfig.addFilter('whereIn', (items, key, values) =>
    items.filter((item) => values.includes(item[key]))
  );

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
