import { Composition } from "remotion";
import { Main, defaultProps, totalFrames, FPS } from "./Main";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Main"
    component={Main}
    durationInFrames={totalFrames(defaultProps)}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={defaultProps}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props) })}
  />
);
