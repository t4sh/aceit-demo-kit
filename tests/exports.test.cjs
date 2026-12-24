const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const test = require('node:test');
const { unescapeAll } = require('markdown-it')().utils;
const jobs = require('../src/_data/jobs.json');
const { checkLinks } = require('../scripts/check-links.cjs');

test('internal links and anchors resolve and pages are reachable in both exports', () => {
  assert.deepEqual(checkLinks('out'), []);
  assert.deepEqual(checkLinks('out-standalone', { portable: true }), []);
});

test('offline pages keep Tailwind styles without a CDN', () => {
  const flat = readFileSync('out-standalone/index.html', 'utf8');
  assert.ok(flat.includes('src="assets/js/tailwind-browser.js"'));
  const runtime = readFileSync('out-standalone/assets/js/tailwind-browser.js', 'utf8');
  const spa = readFileSync('out-spa/app.html', 'utf8');
  assert.ok(runtime.length && spa.includes(runtime));
  assert.ok(spa.includes('Copyright (c) Tailwind Labs'));
});

test('search links resolve in the static, standalone and SPA exports', () => {
  const pages = require('../out/assets/js/search-index.json');
  assert.ok(
    pages.some((entry) => entry.url === '/'),
    'Search must include the homepage'
  );
  const flat = require('../out-standalone/assets/js/search-index.json');
  const home = readFileSync('out-standalone/index.html', 'utf8');
  const script = home.match(/window\.__SEARCH_INDEX = (\[.*?\]);<\/script>/s);
  assert.ok(script, 'Flat export is missing its embedded search index');
  assert.deepEqual(JSON.parse(script[1]), flat);
  const spa = readFileSync('out-spa/app.html', 'utf8');
  const embedded = spa.match(/window\.__SEARCH_INDEX\s*=\s*\[([\s\S]*?)\]\s*;?\s*<\/script>/);
  assert.ok(embedded, 'SPA is missing the search index');
  assert.equal(flat.length, pages.length);

  for (const [index, entry] of pages.entries()) {
    assert.ok(statSync(`out${entry.url}index.html`).isFile(), entry.url);
    assert.equal(flat[index].title, entry.title);
    assert.ok(statSync(`out-standalone/${flat[index].url}`).isFile(), flat[index].url);
    assert.ok(embedded[1].includes(JSON.stringify('#' + entry.url)), entry.url);
  }
});

test('job titles agree across source data, search and exported detail pages', () => {
  const pages = require('../out/assets/js/search-index.json');
  const flat = require('../out-standalone/assets/js/search-index.json');
  assert.deepEqual(
    pages
      .filter((entry) => entry.type === 'job')
      .map((entry) => entry.url)
      .sort(),
    jobs.map((job) => `/job/${job.id}/`).sort()
  );
  for (const { id, title } of jobs) {
    const route = `/job/${id}/`;
    const index = pages.findIndex((entry) => entry.url === route);
    assert.equal(pages[index]?.title, title, route);
    assert.equal(flat[index].url, `job-${id}.html`);
    for (const file of [`out${route}index.html`, `out-standalone/${flat[index].url}`]) {
      const heading = readFileSync(file, 'utf8').match(/<h1\b[^>]*>(.*?)<\/h1>/s);
      assert.ok(heading, file);
      assert.equal(unescapeAll(heading[1].trim()), title, file);
    }
  }
});
