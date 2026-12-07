import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";

// ===== 可調整參數 =====
const WALK_CYCLE = 24; // 走一步（左右腳各一次）的格數
const GROUND_SPEED = 6; // 地面每格移動像素；其他圖層依此做視差
const TILE = 2520; // 背景循環寬度
// =====================

const wrap = (x: number) => (((x % TILE) + TILE) % TILE) - 300;

const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.95}>
    <ellipse cx={0} cy={20} rx={110} ry={40} fill="white" />
    <circle cx={-40} cy={0} r={45} fill="white" />
    <circle cx={25} cy={-15} r={60} fill="white" />
    <circle cx={75} cy={10} r={40} fill="white" />
  </g>
);

const Tree: React.FC<{ x: number; y: number; s: number; kind: number; dark: boolean }> = ({
  x,
  y,
  s,
  kind,
  dark,
}) => {
  const leaf = dark ? ["#3E7A4E", "#4A8C5B", "#56996A"] : ["#2E7D46", "#3B9454", "#4CAF63"];
  const trunk = dark ? "#5C4330" : "#7A5230";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-18} y={-120} width={36} height={130} rx={8} fill={trunk} />
      {kind < 0.5 ? (
        // 松樹
        <>
          <polygon points="0,-420 -110,-230 110,-230" fill={leaf[2]} />
          <polygon points="0,-340 -140,-140 140,-140" fill={leaf[1]} />
          <polygon points="0,-250 -170,-60 170,-60" fill={leaf[0]} />
        </>
      ) : (
        // 圓樹
        <>
          <circle cx={-60} cy={-170} r={90} fill={leaf[0]} />
          <circle cx={60} cy={-180} r={95} fill={leaf[1]} />
          <circle cx={0} cy={-270} r={110} fill={leaf[2]} />
        </>
      )}
    </g>
  );
};

const Bear: React.FC<{ frame: number }> = ({ frame }) => {
  const p = (frame / WALK_CYCLE) * Math.PI * 2;
  const swing = Math.sin(p) * 28;
  const bob = -Math.abs(Math.sin(p)) * 10;
  const headTilt = Math.sin(p * 2) * 2.5;
  // 每 ~3 秒眨眼一次
  const t = frame % 90;
  const blink = t > 80 && t < 86 ? 0.1 : 1;

  const fur = "#8B5A2B";
  const furDark = "#6B4220";
  const light = "#D9A066";

  const Leg: React.FC<{ x: number; angle: number; color: string }> = ({ x, angle, color }) => (
    <g transform={`rotate(${angle} ${x} 200)`}>
      <rect x={x - 26} y={185} width={52} height={110} rx={26} fill={color} />
      <ellipse cx={x + 6} cy={290} rx={30} ry={14} fill={furDark} />
    </g>
  );

  return (
    <svg width={460} height={340} viewBox="0 0 460 340" style={{ overflow: "visible" }}>
      {/* 影子 */}
      <ellipse cx={200} cy={305} rx={170 + bob} ry={18} fill="rgba(0,0,0,0.18)" />
      <g transform={`translate(0 ${bob})`}>
        {/* 遠側的腳 */}
        <Leg x={120} angle={-swing} color={furDark} />
        <Leg x={270} angle={swing} color={furDark} />
        {/* 尾巴 */}
        <circle cx={62} cy={158} r={20} fill={fur} />
        {/* 身體 */}
        <ellipse cx={180} cy={180} rx={125} ry={82} fill={fur} />
        <ellipse cx={195} cy={212} rx={75} ry={38} fill={light} opacity={0.6} />
        {/* 近側的腳 */}
        <Leg x={100} angle={swing} color={fur} />
        <Leg x={250} angle={-swing} color={fur} />
        {/* 頭 */}
        <g transform={`rotate(${headTilt} 310 130)`}>
          <circle cx={282} cy={62} r={24} fill={fur} />
          <circle cx={282} cy={62} r={12} fill={light} />
          <circle cx={338} cy={58} r={24} fill={fur} />
          <circle cx={338} cy={58} r={12} fill={light} />
          <circle cx={312} cy={120} r={68} fill={fur} />
          <ellipse cx={366} cy={140} rx={34} ry={26} fill={light} />
          <ellipse cx={394} cy={130} rx={12} ry={9} fill="#2B1A10" />
          <path d="M372 152 Q382 162 394 152" stroke="#2B1A10" strokeWidth={4} fill="none" strokeLinecap="round" />
          <g transform={`translate(332 106) scale(1 ${blink})`}>
            <circle r={9} fill="#2B1A10" />
            <circle cx={3} cy={-3} r={3} fill="white" />
          </g>
          <circle cx={318} cy={150} r={12} fill="#FF8A8A" opacity={0.45} />
        </g>
      </g>
    </svg>
  );
};

export const BearWalk: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = frame * GROUND_SPEED;

  const clouds = [0, 1, 2, 3].map((i) => ({
    x: wrap(random(`c${i}`) * TILE - scroll * 0.08),
    y: 120 + random(`cy${i}`) * 180,
    s: 0.7 + random(`cs${i}`) * 0.6,
  }));
  const backTrees = Array.from({ length: 16 }, (_, i) => ({
    x: wrap((i / 16) * TILE + random(`bt${i}`) * 80 - scroll * 0.35),
    s: 0.55 + random(`bts${i}`) * 0.2,
    kind: random(`btk${i}`),
  }));
  const midTrees = Array.from({ length: 9 }, (_, i) => ({
    x: wrap((i / 9) * TILE + random(`mt${i}`) * 120 - scroll * 0.65),
    s: 0.9 + random(`mts${i}`) * 0.3,
    kind: random(`mtk${i}`),
  }));
  const pebbles = Array.from({ length: 30 }, (_, i) => ({
    x: wrap(random(`p${i}`) * TILE - scroll),
    y: 880 + random(`py${i}`) * 80,
    r: 4 + random(`pr${i}`) * 6,
  }));
  const bushes = Array.from({ length: 7 }, (_, i) => ({
    x: wrap((i / 7) * TILE + random(`b${i}`) * 150 - scroll * 1.5),
    s: 0.8 + random(`bs${i}`) * 0.5,
  }));
  const leaves = Array.from({ length: 12 }, (_, i) => {
    const speed = 1.5 + random(`ls${i}`) * 1.5;
    const y = ((random(`ly${i}`) * 1200 + frame * speed) % 1200) - 100;
    return {
      x: wrap(random(`lx${i}`) * TILE - scroll * 0.8 + Math.sin(frame / 20 + i) * 40),
      y,
      rot: frame * 4 + i * 30,
    };
  });

  const titleOpacity = interpolate(frame, [15, 40, 100, 130], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8FD3FF, #E6F7FF 70%)" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {/* 太陽 */}
        <circle cx={1620} cy={170} r={140} fill="#FFF3B0" opacity={0.5} />
        <circle cx={1620} cy={170} r={90} fill="#FFE070" />
        {clouds.map((c, i) => (
          <Cloud key={i} {...c} />
        ))}
        {/* 遠山 */}
        <g transform={`translate(${-((scroll * 0.15) % 960)} 0)`}>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={i * 960 + 300} cy={800} rx={620} ry={330} fill="#A9D8A0" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={`b${i}`} cx={i * 960 + 780} cy={820} rx={520} ry={260} fill="#95CC8E" />
          ))}
        </g>
        {backTrees.map((t, i) => (
          <Tree key={i} x={t.x} y={810} s={t.s} kind={t.kind} dark />
        ))}
        {/* 草地 */}
        <rect x={0} y={800} width={1920} height={280} fill="#7CC46A" />
        {midTrees.map((t, i) => (
          <Tree key={i} x={t.x} y={850} s={t.s} kind={t.kind} dark={false} />
        ))}
        {/* 小路 */}
        <rect x={0} y={870} width={1920} height={100} fill="#E2C095" />
        <rect x={0} y={870} width={1920} height={8} fill="#CFA978" />
        {pebbles.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 1.4} ry={p.r} fill="#B89068" />
        ))}
      </svg>

      {/* 小熊 */}
      <div style={{ position: "absolute", left: 720, top: 640 }}>
        <Bear frame={frame} />
      </div>

      {/* 前景 */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        {bushes.map((b, i) => (
          <g key={i} transform={`translate(${b.x} 1090) scale(${b.s})`}>
            <circle cx={-70} cy={-40} r={70} fill="#2F8A45" />
            <circle cx={40} cy={-60} r={90} fill="#3A9C52" />
            <circle cx={140} cy={-30} r={60} fill="#2F8A45" />
            <circle cx={20} cy={-110} r={10} fill="#FF7FA8" />
            <circle cx={90} cy={-80} r={10} fill="#FFD84D" />
          </g>
        ))}
        {leaves.map((l, i) => (
          <ellipse
            key={i}
            cx={0}
            cy={0}
            rx={14}
            ry={7}
            fill={i % 2 ? "#F0A040" : "#E07B39"}
            transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}
          />
        ))}
      </svg>

      <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, opacity: titleOpacity }}>
        <div
          style={{
            fontFamily: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "WenQuanYi Zen Hei", sans-serif',
            fontSize: 110,
            fontWeight: 900,
            color: "#6B4220",
            WebkitTextStroke: "14px white",
            paintOrder: "stroke fill",
            filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.2))",
          }}
        >
          小熊去散步
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
