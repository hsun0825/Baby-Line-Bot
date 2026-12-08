import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const FPS = 30;

const FONT =
  '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "WenQuanYi Zen Hei", sans-serif';

// ===== 改這裡就能換影片內容 =====
export type Props = {
  title: string;
  subtitle: string;
  features: { emoji: string; title: string; text: string }[];
  stats: { label: string; value: number; unit: string }[];
  outro: string;
  colors: { bg1: string; bg2: string; accent: string };
};

export const defaultProps: Props = {
  title: "寶寶生理時鐘",
  subtitle: "用 LINE 輕鬆記錄寶寶的每一天",
  features: [
    { emoji: "🍼", title: "餵奶紀錄", text: "按一下按鈕就記好，還會預測下一餐" },
    { emoji: "😴", title: "睡眠追蹤", text: "睡多久、醒多久，一目了然" },
    { emoji: "📈", title: "成長曲線", text: "身高體重、疫苗、看診全都記" },
  ],
  stats: [
    { label: "每天平均餵奶", value: 8, unit: "次" },
    { label: "每天平均睡眠", value: 15, unit: "小時" },
    { label: "本月體重增加", value: 900, unit: "公克" },
  ],
  outro: "感謝收看，記得訂閱！",
  colors: { bg1: "#FFF4E8", bg2: "#FFD9C2", accent: "#FF7A59" },
};
// ================================

// 每一段的長度（秒）
const SCENES = { intro: 4, featureEach: 3, stats: 5, outro: 4 };
const TRANSITION = 15; // 段落交疊格數

const sceneLengths = (p: Props) => [
  SCENES.intro * FPS,
  ...p.features.map(() => SCENES.featureEach * FPS),
  SCENES.stats * FPS,
  SCENES.outro * FPS,
];

export const totalFrames = (p: Props) => {
  const l = sceneLengths(p);
  return l.reduce((a, b) => a + b, 0) - TRANSITION * (l.length - 1);
};

const Fade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, TRANSITION, len - TRANSITION, len], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 14 } });
};

const Intro: React.FC<{ p: Props }> = ({ p }) => {
  const s = usePop();
  const sub = usePop(12);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontSize: 150, fontWeight: 900, color: "#3B2A20", transform: `scale(${s})` }}>
        {p.title}
      </div>
      <div
        style={{
          marginTop: 30,
          fontSize: 56,
          color: p.colors.accent,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 40}px)`,
        }}
      >
        {p.subtitle}
      </div>
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ f: Props["features"][number]; accent: string }> = ({ f, accent }) => {
  const icon = usePop();
  const text = usePop(10);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 100 }}>
      <div
        style={{
          width: 420,
          height: 420,
          borderRadius: 210,
          background: "white",
          boxShadow: "0 30px 80px rgba(0,0,0,0.12)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 220,
          transform: `scale(${icon}) rotate(${(1 - icon) * -30}deg)`,
        }}
      >
        {f.emoji}
      </div>
      <div style={{ opacity: text, transform: `translateX(${(1 - text) * 80}px)`, maxWidth: 900 }}>
        <div style={{ fontSize: 110, fontWeight: 900, color: accent }}>{f.title}</div>
        <div style={{ fontSize: 56, color: "#3B2A20", marginTop: 20, lineHeight: 1.4 }}>{f.text}</div>
      </div>
    </AbsoluteFill>
  );
};

const Stats: React.FC<{ p: Props }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 60 }}>
      {p.stats.map((s, i) => {
        const delay = i * 8;
        const count = interpolate(frame - delay, [0, 45], [0, s.value], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const pop = spring({ frame: frame - delay, fps: FPS, config: { damping: 14 } });
        return (
          <div
            key={s.label}
            style={{
              width: 500,
              padding: "60px 0",
              borderRadius: 40,
              background: "white",
              boxShadow: "0 30px 80px rgba(0,0,0,0.12)",
              textAlign: "center",
              transform: `translateY(${(1 - pop) * 120}px)`,
              opacity: pop,
            }}
          >
            <div style={{ fontSize: 130, fontWeight: 900, color: p.colors.accent }}>
              {Math.round(count)}
              <span style={{ fontSize: 50, marginLeft: 10 }}>{s.unit}</span>
            </div>
            <div style={{ fontSize: 46, color: "#3B2A20" }}>{s.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: Props }> = ({ p }) => {
  const s = usePop();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontSize: 110, fontWeight: 900, color: "#3B2A20", transform: `scale(${s})` }}>
        {p.outro}
      </div>
      <div
        style={{
          marginTop: 60,
          padding: "24px 70px",
          borderRadius: 60,
          background: "#FF0000",
          color: "white",
          fontSize: 54,
          fontWeight: 700,
          opacity: usePop(15),
        }}
      >
        ▶ 訂閱
      </div>
    </AbsoluteFill>
  );
};

export const Main: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const total = totalFrames(p);
  const angle = interpolate(frame, [0, total], [120, 200]);
  const lens = sceneLengths(p);
  const scenes = [
    <Intro p={p} />,
    ...p.features.map((f) => <Feature f={f} accent={p.colors.accent} />),
    <Stats p={p} />,
    <Outro p={p} />,
  ];
  let start = 0;
  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        background: `linear-gradient(${angle}deg, ${p.colors.bg1}, ${p.colors.bg2})`,
      }}
    >
      {scenes.map((node, i) => {
        const from = start;
        start += lens[i] - TRANSITION;
        return (
          <Sequence key={i} from={from} durationInFrames={lens[i]}>
            <Fade len={lens[i]}>{node}</Fade>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
