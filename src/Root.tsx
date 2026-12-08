import { Composition } from "remotion";
import stories from "./generated/stories.json";
import { StoryPlayer } from "./retro/StoryPlayer";
import type { Story } from "./retro/types";
import { LegacyCompositions } from "./legacy/LegacyRoot";

// 每個 stories/*.yaml 會自動變成一個 Composition（id = 檔名）
export const RemotionRoot: React.FC = () => (
  <>
    {(stories as Story[]).map((s) => (
      <Composition key={s.id} id={s.id} component={StoryPlayer} defaultProps={{ story: s }} durationInFrames={s.frames} fps={s.fps} width={1920} height={1080} />
    ))}
    <LegacyCompositions />
  </>
);
