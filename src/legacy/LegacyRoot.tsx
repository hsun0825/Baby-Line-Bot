import { Composition } from "remotion";
import { Main, defaultProps, totalFrames, FPS } from "./Main";
import { BearWalk } from "./BearWalk";
import { WormApple, WORM_FRAMES } from "./WormApple";
import { WormFeast, FEAST_FRAMES } from "./WormFeast";
import { BabySensory, BABY_FRAMES, BABY_FPS } from "./BabySensory";
import { ForestSchool, STORY_FRAMES, STORY_FPS, TitleCard } from "./story/ForestSchool";

export const LegacyCompositions: React.FC = () => (
  <>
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
  <Composition id="BearWalk" component={BearWalk} durationInFrames={10 * FPS} fps={FPS} width={1920} height={1080} />
  <Composition id="BabySensory" component={BabySensory} durationInFrames={BABY_FRAMES} fps={BABY_FPS} width={1920} height={1080} />
  <Composition id="ForestSchool" component={ForestSchool} durationInFrames={STORY_FRAMES} fps={STORY_FPS} width={1920} height={1080} />
  <Composition id="SchoolThumbnail" component={TitleCard} defaultProps={{ zoom: false }} durationInFrames={1} fps={STORY_FPS} width={1280} height={720} />
  <Composition id="WormApple" component={WormApple} durationInFrames={WORM_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="WormFeast" component={WormFeast} durationInFrames={FEAST_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
