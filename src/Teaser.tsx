import type { ComponentType } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import catalogHover from "../public/flows/catalog-hover/frames.json";
import createApp from "../public/flows/create-app/frames.json";
import newDb from "../public/flows/new-db/frames.json";
import playground from "../public/flows/playground/frames.json";
import { BG, Caption, FONTS, ClickRing, Cursor, DISPLAY, Plane, SceneFade, Shot, Vignette, flowAt, track, tween } from "./kit";
import type { Camera, FlowFrame, SeqFrame } from "./kit";
import { Logomark } from "./Logo";
import { Soundtrack } from "./Sound";
import type { Cue } from "./Sound";
import { SERVICES, Tile, WALL_H, WALL_W, tileAt } from "./Tiles";

const CAPTION = { bottom: 96, left: 120 } as const;
const W = 1440;
const H = 900;
const cam = (fx: number, fy: number, scale: number, rx = 28, rz = -9, ry = 0): Camera => ({ fx, fy, rx, ry, rz, scale });

/** Frames where a recorded click lands, read from the recording: the pointer stops and the next capture repeats its spot. */
const clicksOf = (frames: FlowFrame[]) =>
  frames.filter((f, i) => i > 0 && frames[i - 1].x === f.x && frames[i - 1].y === f.y && f.vt - frames[i - 1].vt === 2 && (frames[i - 2]?.vt ?? -9) !== frames[i - 1].vt - 2).map((f) => ({ vt: frames[frames.indexOf(f) - 1].vt, x: f.x, y: f.y }));

/** A recorded flow's pointer at recording frame `frame`, with a ring where each click lands. */
const FlowPointer = ({ frames, frame, opacity }: { frames: FlowFrame[]; frame: number; opacity: number }) => {
  const at = flowAt(frames, frame);
  const clicks = clicksOf(frames);
  const press = clicks.some((c) => frame >= c.vt && frame <= c.vt + 3) ? 1 : 0;
  return (
    <>
      {clicks.map((c) => (
        <ClickRing key={c.vt} t={(frame - c.vt) / 14} x={c.x} y={c.y} />
      ))}
      <Cursor opacity={opacity} press={press} x={at.x - 4} y={at.y - 3} />
    </>
  );
};

const FlowScene = ({ frames, dir, camera, showCursorFrom = 0, offset = 0 }: { frames: FlowFrame[]; dir: string; camera: Camera; showCursorFrom?: number; offset?: number }) => {
  const scene = useCurrentFrame();
  const f = scene + offset;
  return (
    <Plane cam={camera} focusRadius={480} height={H} width={W}>
      <Shot height={H} src={`${dir}/${flowAt(frames, f).f}`} width={W} />
      <FlowPointer frame={f} frames={frames} opacity={tween(scene, [showCursorFrom, showCursorFrom + 10], [0, 1])} />
    </Plane>
  );
};

// 1. Overview, then Create new -> One-click app, on one camera: it pans the whole
// dashboard, pulls back, then pushes in on Create new. The tall still covers the
// page; the Create new recording lies over its top, where the two are the same
// pixels, so the switch can't be seen and the push-in needs no cut.
const OVERVIEW_FRAMES = 218;
const PUSH_FROM = 141;
const PUSH_TO = 183;
/** Recording frame = scene frame - REC_LEAD, so the pointer (recording 40 to 74) reaches Create new as the push-in settles. */
const REC_LEAD = 104;
/** The recording shows only above this band; its hover tooltips stay above y 534, its sticky sidebar footer below. */
const TOP_OF_PAGE = "linear-gradient(to bottom, #000 560px, transparent 660px)";
/** Captures where the pointer's pass over the Network chart pops its tooltip for 3 frames: on video that's a flicker, so the page holds the capture before. */
const PASSING_TOOLTIP = new Set(["0014.png", "0015.png", "0016.png"]);
const createAppPage = (createApp as FlowFrame[]).filter((x) => !PASSING_TOOLTIP.has(x.f));
const Overview = () => {
  const f = useCurrentFrame();
  const camera = track(f, [
    [0, cam(400, 125, 1.92, 33, -12)],
    [75, cam(740, 135, 1.84, 31, -11)],
    [135, cam(880, 470, 1.5, 28, -9)],
    [PUSH_FROM, cam(880, 470, 1.5, 28, -9)],
    [PUSH_TO, cam(1090, 175, 1.8, 28, -9)],
    [OVERVIEW_FRAMES, cam(1116, 169, 1.81, 28, -9)],
  ]);
  const rec = f - REC_LEAD;
  return (
    <AbsoluteFill>
      <Plane cam={camera} height={1480} width={W}>
        <Shot height={1480} src="shots/dashboard-tall.png" width={W} />
        <div style={{ height: H, left: 0, maskImage: TOP_OF_PAGE, position: "absolute", top: 0, WebkitMaskImage: TOP_OF_PAGE, width: W }}>
          <Shot height={H} src={`flows/create-app/${flowAt(createAppPage, rec).f}`} width={W} />
        </div>
        <FlowPointer frame={rec} frames={createApp as FlowFrame[]} opacity={tween(f, [PUSH_FROM + 3, PUSH_FROM + 13], [0, 1])} />
      </Plane>
      <Vignette />
    </AbsoluteFill>
  );
};

// 2. The catalog, from the left. The pointer stays out of shot until it rises
// into Plausible's corner, alone, so the chevrons' expand reads.
const Catalog = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FlowScene camera={track(f, [[0, cam(420, 190, 1.78, 29, -10)], [95, cam(760, 250, 1.66, 29, -10)]])} dir="flows/catalog-hover" frames={catalogHover as FlowFrame[]} showCursorFrom={36} />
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
    </AbsoluteFill>
  );
};

// 6. Inference playground: type, the thinking orb, then the reply streams in.
const TYPE_START = 8;
const PER_CHAR = 1.05;
const THINK_FRAMES = 32;
const REPLY_MS_PER_FRAME = 215;
const playFrames = playground as SeqFrame[];
const typed = playFrames.filter((x) => x.tag === "type");
const streamed = playFrames.filter((x) => x.tag === "stream");
const send = Math.round(TYPE_START + typed.length * PER_CHAR + 6);
const Playground = () => {
  const f = useCurrentFrame();
  const sentAt = streamed[0].t;
  const firstToken = sentAt + 3200;
  let ms = 0;
  if (f >= send) ms = f < send + THINK_FRAMES ? sentAt + ((f - send) / THINK_FRAMES) * (firstToken - sentAt) : firstToken + (f - send - THINK_FRAMES) * REPLY_MS_PER_FRAME;
  let pick: SeqFrame = playFrames[0];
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
    </AbsoluteFill>
  );
};

// 7. Everything on one board.
// Closing wall: one tile per service, as an ad for the whole product.
const BOARD_FRAMES = 92;
const Board = () => {
  const f = useCurrentFrame();
  const camera = track(f, [
    [0, cam(620, 380, 1.15, 38, -16)],
    [BOARD_FRAMES, cam(1300, 760, 1.02, 38, -15)],
  ]);
  return (
    <AbsoluteFill>
      <Plane blur={6} cam={camera} focusRadius={640} height={WALL_H} width={WALL_W}>
        {SERVICES.map((s, i) => {
          const p = tween(f, [i * 1.5, i * 1.5 + 18], [0, 1]);
          const { x, y } = tileAt(i);
          return <Tile key={s.id} service={s} style={{ left: x, opacity: p, position: "absolute", top: y + (1 - p) * 40 }} />;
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

const OVERLAP = 8;
/** The end card's frame where the mark's first piece springs in: the swell stops and the reveal sounds. */
const REVEAL = 3;
/** Each scene, with its caption and its sounds on frames counted from the scene's start. */
const SCENES: { c: ComponentType; d: number; caption?: { text: string; start: number; end?: number }; cues?: Cue[] }[] = [
  { c: Overview, caption: { end: PUSH_FROM - 4, start: 22, text: "Your whole workspace, at a glance." }, d: OVERVIEW_FRAMES },
  { c: Catalog, d: 95 },
  { c: NewDatabase, d: 90 },
  { c: LoadBalancer, d: 76 },
  { c: Machines, d: 66 },
  { c: Metrics, caption: { start: 8, text: "Live metrics for every machine." }, d: 75 },
  { c: Playground, caption: { start: send + 8, text: "Chat with your models, right in the dashboard." }, cues: [{ at: send + 2, sound: "think" }], d: 165 },
  { c: Board, cues: [{ at: 3, sound: "cascade" }], d: BOARD_FRAMES },
  { c: End, cues: [{ at: REVEAL, sound: "swell" }, { at: REVEAL, sound: "bloom" }], d: 78 },
];
const starts = SCENES.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].d - OVERLAP], []);
export const TEASER_FRAMES = starts.at(-1)! + SCENES.at(-1)!.d;
const CUES = SCENES.flatMap(({ cues = [] }, i) => cues.map((c) => ({ ...c, at: starts[i] + c.at })));

/** One cut of the teaser: with or without the captions, with or without sound. A type, not an interface, so Remotion's props accept it. */
export type TeaserProps = { captions: boolean; sound: boolean };

export const Teaser = ({ captions, sound }: TeaserProps) => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <style>{FONTS}</style>
    {SCENES.map(({ c: Scene, caption, d }, i) => (
      <Sequence durationInFrames={d} from={starts[i]} key={i}>
        <SceneFade duration={d} inFrames={i === 0 ? 24 : OVERLAP + 2} outFrames={i === SCENES.length - 1 ? 16 : OVERLAP + 2}>
          <Scene />
          {captions && caption ? <Caption {...caption} style={CAPTION} /> : null}
        </SceneFade>
      </Sequence>
    ))}
    {sound ? <Soundtrack cues={CUES} reveal={starts.at(-1)! + REVEAL} total={TEASER_FRAMES} /> : null}
  </AbsoluteFill>
);
