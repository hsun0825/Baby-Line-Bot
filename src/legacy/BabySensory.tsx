// 給 3 個月大嬰兒的 1 分鐘感官影片
// 設計原則：黑白紅高對比、動作緩慢、無閃爍、無快速切換、柔和音樂
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const BABY_FPS = 30;
const SCENE = 325; // 每段約 10.8 秒
const FADE = 30; // 段落間 1 秒淡入淡出
export const BABY_FRAMES = SCENE * 6 - FADE * 5; // 1800 格 = 60 秒

const RED = "#E8312F";
const W = "#FFFFFF";
const B = "#000000";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="-960 -540 1920 1080">
    {children}
  </svg>
);

// 慢慢眨眼（約 0.5 秒）
const blinkAt = (f: number, at: number[]) =>
  at.reduce((s, a) => Math.min(s, interpolate(f, [a, a + 7, a + 15], [1, 0.08, 1], clamp)), 1);

// 1. 同心圓靶心：慢慢呼吸
const Bullseye: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1 + 0.08 * Math.sin(f / 40);
  const rings = [
    [400, W],
    [320, B],
    [240, W],
    [160, B],
    [80, RED],
  ] as const;
  return (
    <Stage>
      <g transform={`scale(${s})`}>
        {rings.map(([r, c]) => (
          <circle key={r} r={r} fill={c} />
        ))}
      </g>
    </Stage>
  );
};

// 2. 笑臉：嬰兒最愛看臉
const Face: React.FC = () => {
  const f = useCurrentFrame();
  const tilt = Math.sin(f / 60) * 5;
  const blink = blinkAt(f, [120, 250]);
  const smile = interpolate(f, [30, 90], [0, 1], clamp);
  return (
    <Stage>
      <g transform={`rotate(${tilt})`}>
        <circle r={340} fill={W} />
        {[-125, 125].map((x) => (
          <g key={x} transform={`translate(${x} -70) scale(1 ${blink})`}>
            <circle r={55} fill={B} />
            <circle cx={16} cy={-16} r={14} fill={W} />
          </g>
        ))}
        <circle cx={-200} cy={60} r={42} fill={RED} opacity={0.85} />
        <circle cx={200} cy={60} r={42} fill={RED} opacity={0.85} />
        <path
          d={`M -130 90 Q 0 ${90 + 110 * smile} 130 90`}
          stroke={B}
          strokeWidth={26}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </Stage>
  );
};

// 3. 紅球慢慢左右移動：練習視覺追蹤
const TrackingBall: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.sin((f / 200) * Math.PI * 2 - Math.PI / 2) * -560;
  const y = Math.sin((f / 100) * Math.PI * 2) * 30;
  return (
    <Stage>
      <ellipse cx={x} cy={260} rx={120} ry={18} fill="#333" />
      <g transform={`translate(${x} ${y})`}>
        <circle r={140} fill={RED} />
        <circle cx={-45} cy={-50} r={32} fill={W} opacity={0.9} />
      </g>
    </Stage>
  );
};

// 4. 形狀一個一個慢慢出現
const Shapes: React.FC = () => {
  const f = useCurrentFrame();
  const shapes = [
    { x: -600, y: -150, el: <circle r={110} fill={W} /> },
    { x: -300, y: 170, el: <rect x={-95} y={-95} width={190} height={190} fill={RED} /> },
    { x: 0, y: -150, el: <polygon points="0,-125 115,95 -115,95" fill={W} /> },
    {
      x: 300,
      y: 170,
      el: (
        <path
          d="M0 90 C -150 -10 -90 -130 0 -60 C 90 -130 150 -10 0 90 Z"
          fill={RED}
          transform="scale(1.2)"
        />
      ),
    },
    {
      x: 600,
      y: -150,
      el: (
        <polygon
          points={Array.from({ length: 10 }, (_, i) => {
            const r = i % 2 ? 50 : 125;
            const a = (i * Math.PI) / 5 - Math.PI / 2;
            return `${r * Math.cos(a)},${r * Math.sin(a)}`;
          }).join(" ")}
          fill={W}
        />
      ),
    },
  ];
  return (
    <Stage>
      {shapes.map((s, i) => {
        const p = spring({ frame: f - 20 - i * 45, fps: BABY_FPS, config: { damping: 200 }, durationInFrames: 40 });
        const wobble = Math.sin(f / 50 + i) * 6;
        return (
          <g key={i} transform={`translate(${s.x} ${s.y}) scale(${p}) rotate(${wobble})`} opacity={p}>
            {s.el}
          </g>
        );
      })}
    </Stage>
  );
};

// 5. 熊貓：天生黑白高對比，慢慢探出頭
const Panda: React.FC = () => {
  const f = useCurrentFrame();
  const rise = spring({ frame: f - 10, fps: BABY_FPS, config: { damping: 200 }, durationInFrames: 70 });
  const y = interpolate(rise, [0, 1], [700, 40]);
  const blink = blinkAt(f, [140, 260]);
  const tilt = Math.sin(f / 55) * 6;
  return (
    <Stage>
      <g transform={`translate(0 ${y}) rotate(${tilt})`}>
        <circle cx={-230} cy={-230} r={105} fill={W} />
        <circle cx={230} cy={-230} r={105} fill={W} />
        <circle cx={-230} cy={-230} r={60} fill={RED} />
        <circle cx={230} cy={-230} r={60} fill={RED} />
        <ellipse rx={340} ry={310} fill={W} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 125} cy={-40} rx={80} ry={100} fill={B} transform={`rotate(${d * -25} ${d * 125} -40)`} />
            <g transform={`translate(${d * 120} -50) scale(1 ${blink})`}>
              <circle r={32} fill={W} />
              <circle r={16} fill={B} />
            </g>
          </g>
        ))}
        <ellipse cy={70} rx={50} ry={34} fill={B} />
        <path d="M -60 140 Q -30 175 0 140 Q 30 175 60 140" stroke={B} strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
    </Stage>
  );
};

// 6. 晚安：月亮與星星慢慢閃爍（週期 > 2 秒，不閃屏）
const GoodNight: React.FC = () => {
  const f = useCurrentFrame();
  const moonIn = interpolate(f, [0, 60], [0, 1], clamp);
  const stars = [
    [-650, -300], [-420, 180], [-150, -380], [150, 330], [420, -260], [700, 120], [-750, 300], [650, -400], [0, 400],
  ];
  return (
    <Stage>
      <g opacity={moonIn} transform={`translate(0 ${Math.sin(f / 70) * 15})`}>
        <circle r={220} fill={W} />
        <circle cx={90} cy={-60} r={190} fill={B} />
      </g>
      {stars.map(([x, y], i) => {
        const o = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / 30 + i * 1.7));
        const pts = Array.from({ length: 10 }, (_, k) => {
          const r = k % 2 ? 16 : 40;
          const a = (k * Math.PI) / 5 - Math.PI / 2;
          return `${r * Math.cos(a)},${r * Math.sin(a)}`;
        }).join(" ");
        return <polygon key={i} points={pts} fill={i % 3 === 0 ? RED : W} opacity={o * moonIn} transform={`translate(${x} ${y})`} />;
      })}
    </Stage>
  );
};

const Fade: React.FC<{ children: React.ReactNode; last?: boolean }> = ({ children, last }) => {
  const f = useCurrentFrame();
  const out = last ? 60 : FADE;
  const opacity = interpolate(f, [0, FADE, SCENE - out, SCENE], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const BabySensory: React.FC = () => {
  const scenes = [<Bullseye />, <Face />, <TrackingBall />, <Shapes />, <Panda />, <GoodNight />];
  return (
    <AbsoluteFill style={{ background: B }}>
      <Audio src={staticFile("lullaby.wav")} volume={0.8} />
      {scenes.map((s, i) => (
        <Sequence key={i} from={i * (SCENE - FADE)} durationInFrames={SCENE}>
          <Fade last={i === scenes.length - 1}>{s}</Fade>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
