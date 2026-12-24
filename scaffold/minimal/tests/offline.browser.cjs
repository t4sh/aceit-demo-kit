const assert = require('node:assert/strict');
const test = require('node:test');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const pages = require('../out/assets/js/search-index.json');

test('search finds the homepage offline in both exports', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  const home = pages.find((item) => item.url === '/');
  for (const [file, href] of [
    ['out-standalone/index.html', 'index.html'],
    ['out-spa/app.html', '#/'],
  ]) {
    await page.goto(pathToFileURL(file).href);
    await page.locator('.search-trigger').click();
    await page.getByRole('combobox').fill(home.title);
    await page.locator('a.cmd-item[href="' + href + '"]').click();
    await page.waitForURL(new URL(href, pathToFileURL(file)).href);
    await page.locator('main h1').waitFor();
    assert.equal(await page.title(), home.title);
  }
});
