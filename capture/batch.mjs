import { DASHBOARD_URL, MOCK_API, OUT_DIR, launchArgs } from './config.mjs';
import { chromium } from 'playwright-core';
import { respond, missing } from './mock.mjs';
// usage: node batch.mjs out_dir w h route1 route2 ...
const [,, outDir, w, h, ...routes] = process.argv;
const browser = await chromium.launch(launchArgs);
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, colorScheme: 'dark' });
await ctx.addInitScript(() => { localStorage.setItem('rumpty_token', 'demo-token'); localStorage.setItem('theme', 'dark'); });
await ctx.route(MOCK_API + '/**', async (r) => {
  const res = respond(r.request().method(), r.request().url());
  await r.fulfill({ status: res.status, contentType: 'application/json', body: JSON.stringify(res.body) });
});
await ctx.route(/rumptycloud\.com/, (r) => { console.log('blocked real API call', r.request().url()); return r.abort(); });
const page = await ctx.newPage();
page.on('pageerror', e => console.log('pageerror', e.message.slice(0, 200)));
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource') && !m.text().includes('same key')) console.log('console:', m.text().slice(0, 300)); });
for (const route of routes) {
  missing.clear();
  await page.goto(DASHBOARD_URL + route, { waitUntil: 'load', timeout: 60000 });
  await page.addStyleTag({ content: '[class*="tsqd-"], .tsqd-open-btn-container { display: none !important; }' + (process.env.WIDE_DB && route.includes('databases/new') ? ' .max-w-4xl { max-width: 72rem !important; }' : '') });
  await page.waitForTimeout(3500);
  const name = route.replace(/^\/w\/northwind\//, '').replace(/[^a-z0-9]+/gi, '_').replace(/_+$/, '') || 'root';
  await page.screenshot({ path: `${outDir}/${name}.png` });
  console.log(name, missing.size ? 'missing: ' + [...missing].join(', ') : '');
}
await browser.close();
