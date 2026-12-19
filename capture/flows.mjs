import { DASHBOARD_URL, MOCK_API, OUT_DIR, launchArgs } from './config.mjs';
// Records real interactions with a moving mouse, so hover and open states are the dashboard's own.
// Each capture is stored with `vt`, the video frame it belongs to, and the mouse position.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { respond } from './mock.mjs';
const OUT = `${OUT_DIR}/flows`;
const browser = await chromium.launch(launchArgs);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' });
await ctx.addInitScript(() => { localStorage.setItem('rumpty_token', 'demo-token'); localStorage.setItem('theme', 'dark'); });
await ctx.route(/rumptycloud\.com/, (r) => { console.log('blocked', r.request().url()); return r.abort(); });
await ctx.route(MOCK_API + '/**', async (r) => { const res = respond(r.request().method(), r.request().url()); await r.fulfill({ status: res.status, contentType: 'application/json', body: JSON.stringify(res.body) }); });
const page = await ctx.newPage();
page.on('pageerror', e => console.log('pageerror', e.message.slice(0, 200)));
const CSS = '[class*="tsqd-"] { display: none !important; } .max-w-4xl { max-width: 72rem !important; }';
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const flow = async (name, route, steps) => {
  const dir = `${OUT}/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await page.goto(DASHBOARD_URL + route, { waitUntil: 'load' });
  await page.addStyleTag({ content: CSS });
  await page.waitForTimeout(3000);
  let vt = 0, n = 0, mx = 0, my = 0; const log = [];
  const snap = async (advance = 1) => { const f = `${String(n++).padStart(4, '0')}.png`; await page.screenshot({ path: `${dir}/${f}` }); log.push({ f, vt, x: mx, y: my }); vt += advance; };
  const api = {
    hold: async (frames) => { await snap(frames); },
    place: async (x, y) => { mx = x; my = y; await page.mouse.move(x, y); },
    move: async (x, y, frames) => { const [x0, y0] = [mx, my]; for (let i = 1; i <= frames; i++) { const t = ease(i / frames); mx = x0 + (x - x0) * t; my = y0 + (y - y0) * t; await page.mouse.move(mx, my); await snap(1); } },
    click: async (settle = 4) => { await page.mouse.down(); await snap(2); await page.mouse.up(); for (let i = 0; i < settle; i++) { await page.waitForTimeout(120); await snap(2); } },
    center: async (locator) => { const b = await locator.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; },
    page,
  };
  await steps(api);
  fs.writeFileSync(`${dir}/frames.json`, JSON.stringify(log));
  console.log(name, 'captures', n, 'video frames', vt);
};

// A: dashboard -> Create new -> One-click app -> catalog, then browse a few apps
await flow('create-app', '/w/northwind/dashboard?range=30d', async (a) => {
  await a.place(760, 640);
  await a.hold(40);
  const [bx, by] = await a.center(a.page.getByRole('button', { name: /Create new/ }));
  await a.move(bx, by, 34);
  await a.hold(4);
  await a.click(4);
  const [ix, iy] = await a.center(a.page.getByRole('menuitem', { name: 'One-click app' }));
  await a.move(ix, iy, 18);
  await a.hold(4);
  await a.click(6);
  await a.page.waitForTimeout(800);
  await a.hold(6);
  const cards = ['WordPress', 'Ghost', 'n8n', 'Plausible', 'Umami'];
  for (const c of cards) {
    const [cx, cy] = await a.center(a.page.getByText(c, { exact: true }).first());
    await a.move(cx, cy, 14);
    await a.hold(5);
  }
});

// B: new database, pick Redis then Postgres again
await flow('new-db', '/w/northwind/databases/new', async (a) => {
  await a.place(700, 520);
  await a.hold(12);
  const [mx2, my2] = await a.center(a.page.getByText('MySQL', { exact: true }).first());
  await a.move(mx2, my2, 20);
  await a.click(2);
  await a.hold(8);
  const [rx, ry] = await a.center(a.page.getByText('Redis', { exact: true }).first());
  await a.move(rx, ry, 18);
  await a.click(3);
  await a.hold(14);
});
await browser.close();
