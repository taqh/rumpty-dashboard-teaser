import { Composition, Still } from "remotion";

import { Teaser, TEASER_FRAMES } from "./Teaser";
import type { TeaserProps } from "./Teaser";
import { FLAT_H, FLAT_W, TilesFlat, TilesTilted } from "./TileStills";

/** The four cuts. `npm run render` renders each to out/rumpty-dashboard-teaser-<id>.mp4. */
const CUTS: ({ id: string } & TeaserProps)[] = [
  { captions: true, id: "text", sound: false },
  { captions: true, id: "text-sound", sound: true },
  { captions: false, id: "plain", sound: false },
  { captions: false, id: "plain-sound", sound: true },
];

export const Root = () => (
  <>
    {CUTS.map(({ id, ...props }) => (
      <Composition component={Teaser} defaultProps={props} durationInFrames={TEASER_FRAMES} fps={30} height={1080} id={id} key={id} width={1920} />
    ))}
    <Still component={TilesFlat} height={FLAT_H} id="TilesFlat" width={FLAT_W} />
    <Still
      component={TilesTilted}
      defaultProps={{ cam: { fx: 760, fy: 470, rx: 38, ry: 0, rz: -16, scale: 1.15 } }}
      height={1080}
      id="TilesTilted"
      width={1920}
    />
  </>
);
