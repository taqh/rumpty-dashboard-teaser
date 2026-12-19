import { AbsoluteFill } from "remotion";

import { BG, FONTS, Plane, Vignette } from "./kit";
import type { Camera } from "./kit";
import { SERVICES, Tile, WALL_H, WALL_W, tileAt } from "./Tiles";

const MARGIN = 64;
export const FLAT_W = WALL_W + MARGIN * 2;
export const FLAT_H = WALL_H + MARGIN * 2;

/** Every tile, straight on, for review. */
export const TilesFlat = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <style>{FONTS}</style>
    {SERVICES.map((s, i) => {
      const { x, y } = tileAt(i);
      return <Tile key={s.id} service={s} style={{ left: MARGIN + x, position: "absolute", top: MARGIN + y }} />;
    })}
  </AbsoluteFill>
);

/** The wall as the camera sees it in the video. */
export const TilesTilted = ({ cam }: { cam: Camera }) => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <style>{FONTS}</style>
    <Plane blur={6} cam={cam} focusRadius={640} height={WALL_H} width={WALL_W}>
      {SERVICES.map((s, i) => {
        const { x, y } = tileAt(i);
        return <Tile key={s.id} service={s} style={{ left: x, position: "absolute", top: y }} />;
      })}
    </Plane>
    <Vignette />
  </AbsoluteFill>
);
