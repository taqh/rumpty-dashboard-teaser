import { Composition } from "remotion";
import { Teaser, TEASER_FRAMES } from "./Teaser";

export const Root = () => (
  <Composition
    component={Teaser}
    durationInFrames={TEASER_FRAMES}
    fps={30}
    height={1080}
    id="Teaser"
    width={1920}
  />
);
