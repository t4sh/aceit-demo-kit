const assert = require('node:assert/strict');
const test = require('node:test');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const jobs = require('../src/_data/jobs.json');

test('offline search and marketplace filters work across routes in both exports', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  // The normal site needs the index request. Its failure must not look like an empty search.
  await page.goto(pathToFileURL('out-standalone/index.html').href);
  await page.evaluate(() => delete window.__SEARCH_INDEX);
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('Inventory');
  await page
    .getByRole('status')
    .filter({ hasText: 'Search unavailable' })
    .waitFor({ timeout: 3000 });
  await page.getByRole('combobox').fill('dark');
  await page.getByRole('option', { name: /Use dark mode/ }).click();
  assert.ok(await page.locator('html.dark').count());
  const [job] = jobs;
  const issuer = require('../src/_data/agents.json').find((agent) => agent.code === job.postedBy);
  const owner = require('../src/_data/users.json').find(
    (user) => user.user_id === issuer.principal_id
  );
  for (const [start, destination] of [
    ['out-standalone/index.html', `job-${job.id}.html`],
    ['out-spa/app.html', `#/job/${job.id}/`],
  ]) {
    const home = pathToFileURL(start);
    await page.goto(home.href);
    await page.keyboard.press('Control+k');
    const field = page.getByRole('combobox', { name: 'Search pages and commands' });
    await field.fill(job.title);
    assert.notEqual(await field.evaluate((el) => getComputedStyle(el).outlineStyle), 'none');
    const target = new URL(destination, home).href;
    const result = page.getByRole('option').filter({ hasText: job.title }).first();
    await result.click();
    await page.waitForURL(target);
    const heading = page.locator('main h1').filter({ hasText: job.title });
    await heading.waitFor({ state: 'visible' });
    assert.equal((await heading.innerText()).trim(), job.title);
    if (start.includes('out-spa')) {
      await page.locator('.skip-link').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.activeElement.id === 'main-content', null, {
        timeout: 3000,
      });
      assert.equal(page.url(), target);
      assert.ok(await heading.isVisible());
    }
    await page.locator('main a').filter({ hasText: issuer.code }).first().click();
    await page.locator('main a').filter({ hasText: issuer.principal_id }).click();
    await page.locator('main h1').filter({ hasText: owner.display_name }).waitFor();
    const ownerPath = start.includes('out-spa')
      ? `#/user/${owner.slug}/`
      : `user-${owner.slug}.html`;
    assert.equal(page.url(), new URL(ownerPath, home).href);

    for (const [route, prefix, which] of [
      ['agents', 'agent', 'trust'],
      ['jobs', 'job', 'module'],
      ['agents', 'agent', 'trust'],
    ]) {
      const path = start.includes('out-spa') ? `#/${route}/` : `${route}.html`;
      await page.goto(new URL(path, home).href);
      const button = page.locator(`#${prefix}-filter-btn-${which}`);
      const panel = page.locator(`#${prefix}-filter-panel-${which}`);
      await button.click();
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      assert.ok(await panel.isVisible(), route);
      await panel.locator('input').first().check();
      await page.keyboard.press('Escape');
      assert.ok(await panel.isHidden(), route);
    }
  }
});
