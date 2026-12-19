import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import createApp from "../public/flows/create-app/frames.json";
import newDb from "../public/flows/new-db/frames.json";
import playground from "../public/flows/playground/frames.json";
import { BG, Caption, ClickRing, Cursor, DISPLAY, Plane, SceneFade, Shot, Vignette, flowAt, track, tween } from "./kit";
import type { Camera, FlowFrame, SeqFrame } from "./kit";
import { Logomark } from "./Logo";

const fonts = `
@font-face { font-family: 'Host Grotesk'; src: url('${staticFile("fonts/host-grotesk-latin-wght-normal.woff2")}') format('woff2'); font-weight: 300 800; }
@font-face { font-family: 'Inter'; src: url('${staticFile("fonts/inter-latin-wght-normal.woff2")}') format('woff2'); font-weight: 100 900; }
`;

const CAPTION = { bottom: 96, left: 120 } as const;
const W = 1440;
const H = 900;
const cam = (fx: number, fy: number, scale: number, rx = 28, rz = -9, ry = 0): Camera => ({ fx, fy, rx, ry, rz, scale });

/** Frames where a recorded click lands, read from the recording: the pointer stops and the next capture repeats its spot. */
const clicksOf = (frames: FlowFrame[]) =>
  frames.filter((f, i) => i > 0 && frames[i - 1].x === f.x && frames[i - 1].y === f.y && f.vt - frames[i - 1].vt === 2 && (frames[i - 2]?.vt ?? -9) !== frames[i - 1].vt - 2).map((f) => ({ vt: frames[frames.indexOf(f) - 1].vt, x: f.x, y: f.y }));

const FlowScene = ({ frames, dir, camera, showCursorFrom = 0, offset = 0 }: { frames: FlowFrame[]; dir: string; camera: Camera; showCursorFrom?: number; offset?: number }) => {
  const f = useCurrentFrame() + offset;
  const at = flowAt(frames, f);
  const clicks = clicksOf(frames);
  const press = clicks.some((c) => f >= c.vt && f <= c.vt + 3) ? 1 : 0;
  return (
    <Plane cam={camera} focusRadius={480} height={H} width={W}>
      <Shot height={H} src={`${dir}/${at.f}`} width={W} />
      {clicks.map((c) => (
        <ClickRing key={c.vt} t={(f - c.vt) / 14} x={c.x} y={c.y} />
      ))}
      <Cursor opacity={tween(f - offset, [showCursorFrom, showCursorFrom + 10], [0, 1])} press={press} x={at.x - 4} y={at.y - 3} />
    </Plane>
  );
};

// 1. Overview: the whole dashboard, slow.
const Overview = () => {
  const f = useCurrentFrame();
  const camera = track(f, [
    [0, cam(400, 125, 1.92, 33, -12)],
    [75, cam(740, 135, 1.84, 31, -11)],
    [135, cam(880, 470, 1.5, 28, -9)],
  ]);
  return (
    <AbsoluteFill>
      <Plane cam={camera} height={1480} width={W}>
        <Shot height={1480} src="shots/dashboard-tall.png" width={W} />
      </Plane>
      <Vignette />
      <Caption start={22} style={CAPTION} text="Your whole workspace, at a glance." />
    </AbsoluteFill>
  );
};

// 2. Create new -> One-click app. The recording starts with the pointer on its way.
const CREATE_FROM = 32;
const CreateNew = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FlowScene camera={track(f, [[0, cam(1090, 175, 1.8, 28, -9)], [82, cam(1150, 160, 1.82, 28, -9)]])} dir="flows/create-app" frames={createApp as FlowFrame[]} offset={CREATE_FROM} />
      <Vignette />
    </AbsoluteFill>
  );
};

// 3. The catalog, from the left: the pointer comes in to WordPress and moves along.
const CATALOG_FROM = 110;
const Catalog = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FlowScene camera={track(f, [[0, cam(420, 190, 1.78, 29, -10)], [95, cam(760, 250, 1.66, 29, -10)]])} dir="flows/create-app" frames={createApp as FlowFrame[]} offset={CATALOG_FROM} />
      <Vignette />
    </AbsoluteFill>
  );
};

// 2. New database: pick an engine.
const NewDatabase = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FlowScene camera={track(f, [[0, cam(640, 230, 1.85, 28, -8)], [90, cam(820, 260, 1.75, 28, -8)]])} dir="flows/new-db" frames={newDb as FlowFrame[]} />
      <Vignette />
    </AbsoluteFill>
  );
};

// 3. Load balancer traffic flow.
const LoadBalancer = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Plane cam={track(f, [[0, cam(700, 270, 1.7, 30, -10)], [76, cam(970, 300, 1.63, 30, -10)]])} focusRadius={520} height={H} width={W}>
        <Shot height={H} src="shots/load-balancer.png" width={W} />
      </Plane>
      <Vignette />
    </AbsoluteFill>
  );
};

// 4. Machines.
const Machines = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Plane cam={track(f, [[0, cam(420, 190, 2.1, 30, -12, 4)], [66, cam(590, 350, 1.92, 30, -12, 4)]])} height={H} width={W}>
        <Shot height={H} src="shots/vms.png" width={W} />
      </Plane>
      <Vignette />
    </AbsoluteFill>
  );
};

// 5. Metrics.
const Metrics = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Plane cam={track(f, [[0, cam(470, 330, 2.05, 26, -8, -6)], [75, cam(900, 360, 1.9, 26, -8, -6)]])} height={H} width={W}>
        <Shot height={H} src="shots/vm-metrics.png" width={W} />
      </Plane>
      <Vignette />
      <Caption start={8} style={CAPTION} text="Live metrics for every machine." />
    </AbsoluteFill>
  );
};

// 6. Inference playground: type, the thinking orb, then the reply streams in.
const TYPE_START = 8;
const PER_CHAR = 1.05;
const THINK_FRAMES = 32;
const REPLY_MS_PER_FRAME = 215;
const Playground = () => {
  const f = useCurrentFrame();
  const frames = playground as SeqFrame[];
  const typed = frames.filter((x) => x.tag === "type");
  const streamed = frames.filter((x) => x.tag === "stream");
  const send = Math.round(TYPE_START + typed.length * PER_CHAR + 6);
  const sentAt = streamed[0].t;
  const firstToken = sentAt + 3200;
  let ms = 0;
  if (f >= send) ms = f < send + THINK_FRAMES ? sentAt + ((f - send) / THINK_FRAMES) * (firstToken - sentAt) : firstToken + (f - send - THINK_FRAMES) * REPLY_MS_PER_FRAME;
  let pick: SeqFrame = frames[0];
  if (f >= TYPE_START && f < send) pick = typed[Math.min(typed.length - 1, Math.floor((f - TYPE_START) / PER_CHAR))];
  if (f >= send) for (const s of streamed) if (s.t <= ms) pick = s;
  const camera = track(f, [
    [0, cam(640, 440, 2.15, 24, -8)],
    [send, cam(660, 440, 2.15, 24, -8)],
    [send + 30, cam(560, 250, 2.0, 26, -9)],
    [165, cam(720, 330, 1.85, 27, -9)],
  ]);
  return (
    <AbsoluteFill>
      <Plane cam={camera} focusRadius={500} height={H} width={W}>
        <Shot height={H} src={`flows/playground/${pick.f}`} width={W} />
      </Plane>
      <Vignette />
      <Caption start={send + 8} style={CAPTION} text="Chat with your models, right in the dashboard." />
    </AbsoluteFill>
  );
};

// 7. Everything on one board.
const TILES: { src: string; x: number; y: number; w: number; h: number }[] = [
  { src: "shots/card-0.png", x: 0, y: 0, w: 276, h: 85 },
  { src: "shots/card-1.png", x: 292, y: 0, w: 276, h: 85 },
  { src: "shots/card-2.png", x: 584, y: 0, w: 276, h: 85 },
  { src: "shots/card-3.png", x: 876, y: 0, w: 276, h: 85 },
  { src: "shots/card-5.png", x: 1168, y: 0, w: 276, h: 121 },
  { src: "shots/catalog.png", x: 1460, y: 0, w: 576, h: 360 },
  { src: "shots/card-6.png", x: 0, y: 109, w: 568, h: 300 },
  { src: "shots/card-10.png", x: 592, y: 145, w: 852, h: 176 },
  { src: "shots/deployments.png", x: 0, y: 433, w: 576, h: 360 },
  { src: "shots/card-7.png", x: 592, y: 345, w: 568, h: 300 },
  { src: "shots/card-8.png", x: 1184, y: 384, w: 568, h: 300 },
  { src: "shots/new-database.png", x: 1776, y: 384, w: 576, h: 360 },
  { src: "shots/load-balancer.png", x: 592, y: 669, w: 576, h: 360 },
  { src: "shots/card-9.png", x: 1192, y: 708, w: 568, h: 300 },
  { src: "shots/databases.png", x: 0, y: 817, w: 576, h: 360 },
  { src: "shots/vm-metrics.png", x: 1784, y: 768, w: 576, h: 360 },
];
const Board = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Plane blur={6} cam={track(f, [[0, cam(650, 300, 1.2, 38, -16)], [84, cam(1260, 620, 1.06, 38, -15)]])} focusRadius={640} height={1200} width={2400}>
        {TILES.map((t, i) => {
          const p = tween(f, [i * 1.5, i * 1.5 + 18], [0, 1]);
          return (
            <div key={t.src + i} style={{ left: t.x, opacity: p, position: "absolute", top: t.y + (1 - p) * 40 }}>
              <Shot height={t.h} src={t.src} style={{ border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }} width={t.w} />
            </div>
          );
        })}
      </Plane>
      <Vignette />
    </AbsoluteFill>
  );
};

// End card: the mark and the wordmark.
const End = () => {
  const f = useCurrentFrame();
  const word = tween(f, [10, 28], [0, 1]);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ alignItems: "center", display: "flex", gap: 28 }}>
        <Logomark size={110} start={0} />
        <div style={{ color: "#f4f4f4", filter: `blur(${(1 - word) * 12}px)`, fontFamily: DISPLAY, fontSize: 92, fontWeight: 600, letterSpacing: "-0.03em", opacity: word, transform: `translateX(${(1 - word) * -20}px)` }}>
          RumptyCloud
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES = [
  { c: Overview, d: 135 },
  { c: CreateNew, d: 82 },
  { c: Catalog, d: 95 },
  { c: NewDatabase, d: 90 },
  { c: LoadBalancer, d: 76 },
  { c: Machines, d: 66 },
  { c: Metrics, d: 75 },
  { c: Playground, d: 165 },
  { c: Board, d: 84 },
  { c: End, d: 78 },
];
const OVERLAP = 8;
const starts = SCENES.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].d - OVERLAP], []);
export const TEASER_FRAMES = starts.at(-1)! + SCENES.at(-1)!.d;

export const Teaser = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <style>{fonts}</style>
    {SCENES.map(({ c: Scene, d }, i) => (
      <Sequence durationInFrames={d} from={starts[i]} key={i}>
        <SceneFade duration={d} inFrames={i === 0 ? 24 : OVERLAP + 2} outFrames={i === SCENES.length - 1 ? 16 : OVERLAP + 2}>
          <Scene />
        </SceneFade>
      </Sequence>
    ))}
  </AbsoluteFill>
);
