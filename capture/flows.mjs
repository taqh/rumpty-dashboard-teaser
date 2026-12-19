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
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// Run only the flows named on the command line, or all of them: `node capture/flows.mjs catalog-hover`.
const ONLY = process.argv.slice(2);

/** Dense points along a straight run from `a` to `b`, then a quadratic bend past `c` to `d`. */
const runThenBend = (a, b, c, d, n = 200) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * b[0] + 2 * u * t * c[0] + t * t * d[0], u * u * b[1] + 2 * u * t * c[1] + t * t * d[1]]); }
  return pts;
};

/**
 * `clock`: CSS transitions and animations follow the video clock (vt) instead of
 * the wall clock, so a 150ms hover plays over its 4–5 frames instead of landing
 * whole between two slow screenshots.
 */
const flow = async (name, route, steps, { clock = false } = {}) => {
  if (ONLY.length && !ONLY.includes(name)) return;
  const dir = `${OUT}/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await page.goto(DASHBOARD_URL + route, { waitUntil: 'load' });
  await page.addStyleTag({ content: CSS });
  await page.waitForTimeout(3000);
  let vt = 0, n = 0, mx = 0, my = 0; const log = [];
  const sync = () => page.evaluate((ms) => { for (const a of document.getAnimations()) { a.__t0 ??= ms - (a.currentTime ?? 0); a.pause(); a.currentTime = ms - a.__t0; } }, (vt * 1000) / 30);
  const snap = async (advance = 1) => { if (clock) await sync(); const f = `${String(n++).padStart(4, '0')}.png`; await page.screenshot({ path: `${dir}/${f}` }); log.push({ f, vt, x: mx, y: my }); vt += advance; };
  const api = {
    hold: async (frames) => { await snap(frames); },
    place: async (x, y) => { mx = x; my = y; await page.mouse.move(x, y); },
    move: async (x, y, frames) => { const [x0, y0] = [mx, my]; for (let i = 1; i <= frames; i++) { const t = ease(i / frames); mx = x0 + (x - x0) * t; my = y0 + (y - y0) * t; await page.mouse.move(mx, my); await snap(1); } },
    /** Moves along `pts` over `frames`, eased by distance travelled. */
    trace: async (pts, frames, easing = easeOut) => {
      const len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      for (let k = 1; k <= frames; k++) {
        const want = easing(k / frames) * len.at(-1);
        const i = Math.max(1, len.findIndex((l) => l >= want));
        const t = (want - len[i - 1]) / (len[i] - len[i - 1] || 1);
        mx = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t; my = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
        await page.mouse.move(mx, my); await snap(1);
      }
    },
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

// C: the catalog with one deliberate hover. The pointer waits out of shot in the
// gap below the grid, rises up the gutter between the first two columns so it
// touches no other card, and turns into Plausible's lower right corner, away
// from the chevrons, so their expand reads.
await flow('catalog-hover', '/w/northwind/apps/new', async (a) => {
  const card = await a.page.getByRole('button', { name: 'Deploy Plausible' }).boundingBox();
  const right = card.x + card.width, bottom = card.y + card.height;
  const gutter = right + 6;
  await a.place(gutter, 760);
  await a.hold(36);
  await a.trace(runThenBend([gutter, 760], [gutter, bottom + 28], [gutter, bottom - 22], [right - 46, bottom - 44]), 32);
  for (let i = 0; i < 6; i++) await a.hold(1);
  await a.hold(30);
}, { clock: true });
await browser.close();
