const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:8084/dashboard/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const sb = await page.locator('.dash-sidebar-right');
  if (await sb.count() > 0) {
    await sb.screenshot({ path: 'ss-sidebar-outline.png' });
  }
  await browser.close();
  console.log('Done');
})();
