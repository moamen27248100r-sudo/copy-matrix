import React from "react";
import { Composition, Still } from "remotion";
import { Main } from "./Main";
import { Thumbnail1, Thumbnail2 } from "./Thumbnails";
import { FPS, HEIGHT, VO_SECONDS, WIDTH } from "./lib/theme";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Approved video (unchanged). */}
    <Composition id="Main" component={Main} durationInFrames={Math.ceil(VO_SECONDS * FPS)} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Same video + fixed channel badge. */}
    <Composition
      id="MainBranded"
      component={Main}
      defaultProps={{ branded: true }}
      durationInFrames={Math.ceil(VO_SECONDS * FPS)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Still id="Thumbnail1" component={Thumbnail1} width={WIDTH} height={HEIGHT} />
    <Still id="Thumbnail2" component={Thumbnail2} width={WIDTH} height={HEIGHT} />
  </>
);
