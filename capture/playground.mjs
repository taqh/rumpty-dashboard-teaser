import { DASHBOARD_URL, MOCK_API, OUT_DIR, launchArgs } from './config.mjs';
// Records the real playground: types a prompt, then a reply streams in. One PNG per step, with timestamps.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { respond } from './mock.mjs';
const out = process.argv[2] ?? `${OUT_DIR}/flows/playground`;
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(launchArgs);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' });
await ctx.addInitScript(() => {
  localStorage.setItem('rumpty_token', 'demo-token'); localStorage.setItem('theme', 'dark');
  const REPLY = "Connection pooling keeps a set of open database connections ready, so each request borrows one instead of opening its own.\n\n- **Faster requests.** No handshake or login on every query.\n- **Steady load.** The pool caps how many connections hit the database at once.\n- **Fewer errors.** Spikes wait in line instead of failing with too many connections.\n\nFor Postgres on Rumpty, start with a pool of about 10 per app instance and tune from there.";
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('/chat') && (init?.method === 'POST' || input.method === 'POST')) {
      const enc = new TextEncoder();
      const parts = REPLY.match(/[\s\S]{1,6}/g);
      const stream = new ReadableStream({
        async start(c) {
          c.enqueue(enc.encode('event: ready\ndata: {}\n\n'));
          await new Promise((r) => setTimeout(r, 3200));
          for (const p of parts) { c.enqueue(enc.encode(`event: token\ndata: ${JSON.stringify({ delta: p })}\n\n`)); await new Promise((r) => setTimeout(r, 230)); }
          c.enqueue(enc.encode(`event: done\ndata: ${JSON.stringify({ prompt_tokens: 18, completion_tokens: 142 })}\n\n`)); c.close();
        },
      });
      return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    }
    return realFetch(input, init);
  };
});
await ctx.route(/rumptycloud\.com/, (r) => { console.log('blocked', r.request().url()); return r.abort(); });
await ctx.route(MOCK_API + '/**', async (r) => {
  const res = respond(r.request().method(), r.request().url());
  await r.fulfill({ status: res.status, contentType: 'application/json', body: JSON.stringify(res.body) });
});
const page = await ctx.newPage();
page.on('pageerror', e => console.log('pageerror', e.message.slice(0, 200)));
await page.goto(DASHBOARD_URL + '/w/northwind/inference/inf_0/playground', { waitUntil: 'load' });
await page.waitForTimeout(3000);
const t0 = Date.now(); let n = 0; const log = [];
const snap = async (tag) => { const f = `${String(n++).padStart(4, '0')}.png`; await page.screenshot({ path: `${out}/${f}` }); log.push({ f, t: Date.now() - t0, tag }); };
await snap('empty');
const box = page.getByPlaceholder(/prompt/i);
await box.click();
for (const ch of 'How does connection pooling work?') { await page.keyboard.type(ch); await snap('type'); }
await page.keyboard.press('Enter');
const end = Date.now() + 24000;
while (Date.now() < end) await snap('stream');
fs.writeFileSync(`${out}/frames.json`, JSON.stringify(log));
console.log('frames', n, 'ms', Date.now() - t0);
await browser.close();
