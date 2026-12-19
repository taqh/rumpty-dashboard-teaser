# Rumpty dashboard teaser

A launch teaser (take 3 is 29.1 seconds) for the new Rumpty Cloud dashboard, made with Remotion from real captures of `moonlight-ng/rumpty-dashboard`. Every number, name and workspace in it is dummy data ("Northwind Labs"); no real API or account was touched.

## Render

```bash
npm install
npm run studio        # preview and scrub in the browser
npm run render        # writes out/rumpty-dashboard-teaser.mp4 (1920x1080, 30 fps)
```

## Scenes (src/Teaser.tsx), take 3

1. Fades in from black on the whole dashboard, slow, with "Your whole workspace, at a glance."
2. The cursor opens Create new and picks One-click app (real recording, `public/flows/create-app`).
3. The catalog, framed from the left as the cursor moves to WordPress and along.
4. New database: the cursor picks MySQL, then Redis. The page is shown wider than the live one (CSS added only during capture).
5. Load balancer traffic flow.
6. Virtual machines list.
7. VM metrics.
8. Inference playground: a question is typed, the thinking orb shows, then a text answer streams in.
9. Board of cards and pages.
10. The logomark and RumptyCloud wordmark.

`src/kit.tsx` holds the camera (`Plane`, `track`: each move eases in and out between keys), the cursor, captions and fades. A recorded flow stores the video frame each capture belongs to and the mouse position, so the drawn cursor matches the real hover states.

## Recapturing (capture/)

The captures in `public/` came from the dashboard's production build, pointed at a fake API host and served dummy JSON by Playwright. Nothing talks to the real Rumpty API: any request to rumptycloud.com is blocked during capture.

1. Clone `moonlight-ng/rumpty-dashboard` next to this repo. In it, create `.env.production.local` with `VITE_API_URL=https://mock-api.rumpty.test`, then run `pnpm build && pnpm preview --port 4173`.
2. `npm run capture:fakes` rebuilds `capture/fakes.json` (a fake reply for every GET route) from the dashboard's `src/api/schema.d.ts`.
3. `capture/mock.mjs` serves those fakes plus hand-tuned overrides: the Northwind Labs workspace, dashboard trends, VMs, deployments, databases, catalog, load balancer, activity and metrics.
4. `npm run capture:stills`, `npm run capture:flows` and `npm run capture:playground` write stills, the Create new and new database recordings, and the playground recording to `capture/output/`. Copy what you want into `public/`.

Settings, all optional, as environment variables (see `capture/config.mjs`):

- `CHROME_PATH`: a Chrome or Chromium binary. Unset uses Playwright's own (`npx playwright install chromium`).
- `DASHBOARD_URL`: where the dashboard build is served. Default `http://localhost:4173`.
- `OUT_DIR`: where captures go. Default `capture/output`.
- `DASHBOARD_DIR`: the dashboard clone, for `capture:fakes`. Default `../rumpty-dashboard`.

The create-database page is captured wider than the live one (`batch.mjs` and `flows.mjs` add a CSS rule). The live dashboard is unchanged.
