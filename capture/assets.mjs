import { DASHBOARD_URL, MOCK_API, OUT_DIR, launchArgs } from './config.mjs';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { respond } from './mock.mjs';
const out = OUT_DIR; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(launchArgs);
const mk = async (w, h) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: 'dark' });
  await ctx.addInitScript(() => { localStorage.setItem('rumpty_token', 'demo-token'); localStorage.setItem('theme', 'dark'); });
  await ctx.route(/rumptycloud\.com/, (r) => { console.log('blocked', r.request().url()); return r.abort(); });
  await ctx.route(MOCK_API + '/**', async (r) => { const res = respond(r.request().method(), r.request().url()); await r.fulfill({ status: res.status, contentType: 'application/json', body: JSON.stringify(res.body) }); });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('pageerror', e.message.slice(0, 200)));
  return page;
};
const go = async (page, route) => { await page.goto(DASHBOARD_URL + route, { waitUntil: 'load' }); await page.waitForTimeout(3500); };
// Tall dashboard, everything visible
let page = await mk(1440, 1480);
await go(page, '/w/northwind/dashboard?range=30d');
await page.screenshot({ path: `${out}/dashboard-tall.png` });
// Every card on its own
const cards = await page.locator('[data-slot="card"]').all();
console.log('cards', cards.length);
let i = 0; for (const c of cards) { await c.screenshot({ path: `${out}/card-${i++}.png` }); }
// Standard pages
page = await mk(1440, 900);
for (const [route, name] of [['/w/northwind/dashboard?range=30d','dashboard'],['/w/northwind/vms','vms'],['/w/northwind/deployments','deployments'],['/w/northwind/databases','databases'],['/w/northwind/inference','inference'],['/w/northwind/vms/vm_3/metrics','vm-metrics']]) {
  await go(page, route); await page.screenshot({ path: `${out}/${name}.png` });
}
// Range switch: 7d -> 30d, charts redraw
await go(page, '/w/northwind/dashboard?range=7d');
fs.rmSync(`${out}/range`, { recursive: true, force: true }); fs.mkdirSync(`${out}/range`);
const t0 = Date.now(); const log = []; let n = 0;
const snap = async () => { const f = `${String(n++).padStart(4,'0')}.png`; await page.screenshot({ path: `${out}/range/${f}` }); log.push({ f, t: Date.now() - t0 }); };
await snap(); await snap();
await page.getByRole('button', { name: '30d' }).first().click().catch(async () => page.getByText('30d', { exact: true }).first().click());
const end = Date.now() + 2500; while (Date.now() < end) await snap();
fs.writeFileSync(`${out}/range/frames.json`, JSON.stringify(log));
console.log('range frames', n);
await browser.close();
