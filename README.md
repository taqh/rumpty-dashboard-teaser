# Rumpty dashboard teaser

A launch teaser (take 7 is 29.7 seconds, in four cuts) for the new Rumpty Cloud dashboard, made with Remotion from real captures of `moonlight-ng/rumpty-dashboard`. Every number, name and workspace in it is dummy data ("Northwind Labs"); no real API or account was touched.

## Render

```bash
npm install
npm run studio        # preview and scrub in the browser
npm run render        # writes the four cuts to out/rumpty-dashboard-teaser-<cut>.mp4 (1920x1080, 30 fps, CRF 14)
npx remotion render src/index.ts plain-sound out/plain-sound.mp4 --crf=14   # one cut
npm run sound         # rebuilds public/sound from sound/make.mjs
npx remotion still src/index.ts TilesFlat out/tiles-flat.png   # the closing tiles, straight on, for review
```

## Cuts (src/Root.tsx)

- `text`: captions bottom left walk you through it, no sound.
- `text-sound`: the captions, with sound.
- `plain`: no captions and no sound, like Autumn's teaser.
- `plain-sound`: no captions, with sound.

## Scenes (src/Teaser.tsx), take 7

1. Fades in from black on the whole dashboard, slow, captioned "Your whole workspace, at a glance." in the text cuts. Next steps shows three suggestions, filling its three columns. The camera pulls back, then pushes in on Create new in the same move, with no cut: the Create new recording (`public/flows/create-app`) lies over the top of the tall still, where the two are the same pixels. The cursor opens Create new and picks One-click app.
2. The catalog, framed from the left. The cursor stays out of shot until it rises up the gap between the first two columns and rests on Plausible, so its corner chevrons expand (`public/flows/catalog-hover`).
3. New database: the cursor picks MySQL, then Redis. The page is shown wider than the live one (CSS added only during capture).
4. Load balancer traffic flow.
5. Virtual machines list.
6. VM metrics, captioned "Live metrics for every machine."
7. Inference playground: a question is typed, the thinking orb shows, then a text answer streams in. Captioned "Chat with your models, right in the dashboard."
8. The closing wall: one tile per service, each with the product in miniature, its name and one line (`src/Tiles.tsx`). The tiles use the dashboard's dark tokens, its fonts and the real logos (`src/logos/`, copied from the dashboard).
9. The logomark and RumptyCloud wordmark.

`src/kit.tsx` holds the camera (`Plane`, `track`: each move eases in and out between keys), the cursor, captions and fades. A recorded flow stores the video frame each capture belongs to and the mouse position, so the drawn cursor matches the real hover states.

## Sound (sound/, src/Sound.tsx)

No music. `sound/make.mjs` builds every sound from scratch (seeded, so a rerun writes the same files) into `public/sound/`: a warm Fmaj9 bed, a shimmer while the model thinks, a mallet cascade as the tiles arrive, and a swell that stops on the logo as a felt-piano chord blooms. All of it is low-passed and quiet, matched to a muffled, calm reference: the mix measures about -20 LUFS with peaks under -2.5 dBTP. Take 6 also tried clicks, key taps and a whoosh through each dissolve; they were cut for the calmer track.

Each scene in `SCENES` lists its cues on scene frames. `sounds.json` gives each sound's `hit`, the second in the file that lands on the cue frame (the swell's is its end). Levels live in one table in `src/Sound.tsx`.

## Recapturing (capture/)

The captures in `public/` came from the dashboard's production build, pointed at a fake API host and served dummy JSON by Playwright. Nothing talks to the real Rumpty API: any request to rumptycloud.com is blocked during capture.

1. Clone `moonlight-ng/rumpty-dashboard` next to this repo. In it, create `.env.production.local` with `VITE_API_URL=https://mock-api.rumpty.test`, then run `pnpm build && pnpm preview --port 4173`.
2. `npm run capture:fakes` rebuilds `capture/fakes.json` (a fake reply for every GET route) from the dashboard's `src/api/schema.d.ts`.
3. `capture/mock.mjs` serves those fakes plus hand-tuned overrides: the Northwind Labs workspace, dashboard trends, VMs, deployments, databases, catalog, load balancer, activity and metrics.
4. `npm run capture:stills`, `npm run capture:flows` and `npm run capture:playground` write stills, the Create new, catalog hover and new database recordings, and the playground recording to `capture/output/`. `node capture/flows.mjs catalog-hover` records only the flows you name. The catalog hover runs CSS transitions on the video clock, so a 150ms hover plays over its frames. Copy what you want into `public/`.

Settings, all optional, as environment variables (see `capture/config.mjs`):

- `CHROME_PATH`: a Chrome or Chromium binary. Unset uses Playwright's own (`npx playwright install chromium`).
- `DASHBOARD_URL`: where the dashboard build is served. Default `http://localhost:4173`.
- `OUT_DIR`: where captures go. Default `capture/output`.
- `DASHBOARD_DIR`: the dashboard clone, for `capture:fakes`. Default `../rumpty-dashboard`.

The create-database page is captured wider than the live one (`batch.mjs` and `flows.mjs` add a CSS rule). The live dashboard is unchanged.
