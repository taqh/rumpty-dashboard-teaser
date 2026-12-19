import { Composition, Still } from "remotion";

import { Teaser, TEASER_FRAMES } from "./Teaser";
import { FLAT_H, FLAT_W, TilesFlat, TilesTilted } from "./TileStills";

export const Root = () => (
  <>
    <Composition component={Teaser} durationInFrames={TEASER_FRAMES} fps={30} height={1080} id="Teaser" width={1920} />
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
