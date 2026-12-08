// 毛毛蟲大胃王：1940 年代美式手繪卡通風（15 秒）
// 水彩背景、會「抖動」的手繪描邊、底片顆粒、擠壓伸展、圓形收場
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";

export const FEAST_FRAMES = 15 * 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

// ===== 時間軸（格）=====
const T = {
  walkEnd: 60, take: 62, lick: 84, wind: 102, dash: 128, eatS: 140, eatE: 262,
  pop: 266, inflate: 272, wobble: 302, roll: 330, land: 350, rub: 374, burp: 390, iris: 420,
};
// ======================

const INK = "#1E1712";
const G = "#9CBF4C";
const GD = "#7A9E37";
const GL = "#DCE59A";
const RED = "#C8402A";
const CREAM = "#F3E2AE";
const OL = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const GROUND = 800;
const APPLE = { x: 620, y: GROUND - 272 };
const coreHalf = (y: number) => 64 - 34 * Math.sin((Math.PI * (y + 205)) / 445);
const coreEdge = (side: number) =>
  Array.from({ length: 19 }, (_, k) => {
    const y = -205 + k * 24.7;
    return `${side * (coreHalf(y) - (k % 2) * 14)},${y}`;
  }).join(" ");
const CORE_PATH = `M${coreEdge(-1).split(" ").join(" L")} L${coreEdge(1).split(" ").reverse().join(" L")} Z`;
const APPLE_PATH =
  "M0 -200 C120 -285 305 -230 305 -40 C305 165 185 282 60 272 C30 270 -30 270 -60 272 C-185 282 -305 165 -305 -40 C-305 -230 -120 -285 0 -200 Z";

type Eyes = "normal" | "pop" | "squint" | "closed" | "worried";
type Mouth = "smile" | "tongue" | "grin" | "o" | "bliss";

// ---------- 角色零件 ----------
const Head: React.FC<{ r: number; eyes: Eyes; mouth: Mouth; f: number; lick?: number }> = ({ r, eyes, mouth, f, lick = 0 }) => {
  const wig = Math.sin(f / 4) * 6;
  const pop = eyes === "pop";
  const eye = (x: number, y: number) => {
    if (eyes === "closed")
      return <path d={`M${x - r * 0.2} ${y + 4} Q${x} ${y - r * 0.22} ${x + r * 0.2} ${y + 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (eyes === "squint")
      return (
        <g>
          <ellipse cx={x} cy={y} rx={r * 0.22} ry={r * 0.16} fill="white" {...OL} strokeWidth={4} />
          <ellipse cx={x - r * 0.06} cy={y} rx={r * 0.1} ry={r * 0.1} fill={INK} />
          <line x1={x - r * 0.28} y1={y - r * 0.2} x2={x + r * 0.22} y2={y - r * 0.1} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    const rx = r * (pop ? 0.34 : 0.25);
    const ry = r * (pop ? 0.58 : 0.36);
    const yy = y - (pop ? r * 0.22 : 0);
    const pr = eyes === "worried" || pop ? 0.6 : 1;
    return (
      <g>
        <ellipse cx={x} cy={yy} rx={rx} ry={ry} fill="white" {...OL} strokeWidth={4} />
        {/* 派切眼（pie-cut eyes）*/}
        <ellipse cx={x - r * 0.07} cy={yy + r * 0.04} rx={r * 0.12 * pr} ry={r * 0.2 * pr} fill={INK} />
        <polygon points={`${x - r * 0.07},${yy + r * 0.02} ${x - r * 0.01},${yy - r * 0.16 * pr} ${x + r * 0.05},${yy - r * 0.08 * pr}`} fill="white" />
        {(pop || eyes === "worried") && (
          <path d={`M${x - rx} ${yy - ry - 10} Q${x} ${yy - ry - (eyes === "worried" ? 8 : 26)} ${x + rx} ${yy - ry - 14}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
      </g>
    );
  };
  const mouth_ = () => {
    const mx = -r * 0.4;
    const my = r * 0.42;
    switch (mouth) {
      case "o":
        return <ellipse cx={mx} cy={my + 4} rx={r * 0.12} ry={r * 0.16} fill="#5A1E1A" {...OL} strokeWidth={4} />;
      case "grin":
        return (
          <g>
            <path d={`M${mx - r * 0.4} ${my - 6} Q${mx} ${my + r * 0.45} ${mx + r * 0.42} ${my - 8} Z`} fill="#5A1E1A" {...OL} strokeWidth={5} />
            <path d={`M${mx - r * 0.34} ${my - 3} L${mx + r * 0.36} ${my - 5}`} stroke="white" strokeWidth={8} />
          </g>
        );
      case "bliss":
        return (
          <g>
            <path d={`M${mx - r * 0.42} ${my - 8} Q${mx} ${my + r * 0.5} ${mx + r * 0.44} ${my - 10} Z`} fill="#5A1E1A" {...OL} strokeWidth={5} />
            <ellipse cx={mx} cy={my + r * 0.16} rx={r * 0.18} ry={r * 0.08} fill="#E77A7A" />
          </g>
        );
      default:
        return (
          <g>
            <path d={`M${mx - r * 0.38} ${my - 4} Q${mx} ${my + r * 0.32} ${mx + r * 0.4} ${my - 6}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            {mouth === "tongue" && (
              <path d={`M${mx - r * 0.2 + lick * r * 0.3} ${my + r * 0.08} q ${r * 0.12} ${r * 0.34} ${r * 0.26} 0`} fill="#E77A7A" {...OL} strokeWidth={4} />
            )}
          </g>
        );
    }
  };
  return (
    <g>
      <path d={`M${-r * 0.2} ${-r * 0.85} Q${-r * 0.4 + wig} ${-r * 1.5} ${-r * 0.65 + wig} ${-r * 1.62}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M${r * 0.3} ${-r * 0.85} Q${r * 0.35 - wig} ${-r * 1.55} ${r * 0.48 - wig} ${-r * 1.66}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={-r * 0.65 + wig} cy={-r * 1.62} r={r * 0.15} fill={G} {...OL} strokeWidth={4} />
      <circle cx={r * 0.48 - wig} cy={-r * 1.66} r={r * 0.15} fill={G} {...OL} strokeWidth={4} />
      <circle r={r} fill={G} {...OL} />
      <ellipse cx={r * 0.25} cy={r * 0.4} rx={r * 0.55} ry={r * 0.35} fill={GL} opacity={0.55} />
      {eye(-r * 0.48, -r * 0.3)}
      {eye(r * 0.05, -r * 0.36)}
      <ellipse cx={-r * 0.92} cy={r * 0.08} rx={r * 0.24} ry={r * 0.19} fill={GD} {...OL} strokeWidth={4} />
      <ellipse cx={-r * 0.0} cy={r * 0.3} rx={r * 0.15} ry={r * 0.09} fill="#E98A7A" opacity={0.7} />
      {mouth_()}
    </g>
  );
};

const Foot: React.FC<{ x: number; y: number; step: number; lift: number; len?: number }> = ({ x, y, step, lift, len = 16 }) => (
  <g>
    <path d={`M${x} ${y - len} Q${x + step * 0.4} ${y - len * 0.3 - lift} ${x + step} ${y - lift}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx={x + step - 5} cy={y - lift - 2} rx={12} ry={7} fill={INK} />
  </g>
);

const Segment: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={G} {...OL} />
    <ellipse cx={x} cy={y + r * 0.38} rx={r * 0.68} ry={r * 0.38} fill={GL} opacity={0.75} />
    <circle cx={x - r * 0.15} cy={y - r * 0.45} r={r * 0.13} fill={GD} />
  </g>
);

// 一般姿勢：面向左，原點在頭的正下方地面
const Worm: React.FC<{ f: number; walk: number; eyes: Eyes; mouth: Mouth; wheels?: number; headDY?: number; sx?: number; sy?: number; lick?: number }> = ({
  f, walk, eyes, mouth, wheels = 0, headDY = 0, sx = 1, sy = 1, lick = 0,
}) => {
  const segs = [5, 4, 3, 2, 1].map((i) => {
    const r = 40 - i * 3.6;
    const bob = -Math.abs(Math.sin(f * 0.35 - i * 0.9)) * 12 * walk;
    return { i, x: 40 + i * 44, y: -r - 16 + bob, r };
  });
  return (
    <g transform={`translate(110 0) scale(${sx} ${sy}) translate(-110 0)`}>
      {[1, 2, 3, 4].map((i) => {
        const ph = f * 0.45 + i * Math.PI * 0.5;
        const x = 40 + i * 44;
        return wheels > 0.5 ? (
          <g key={i}>
            <circle cx={x} cy={-16} r={17} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="9 7" strokeDashoffset={f * 14} />
            <ellipse cx={x} cy={-16} rx={17} ry={6} fill={INK} opacity={0.25} />
          </g>
        ) : (
          <Foot key={i} x={x} y={0} step={Math.sin(ph) * 12 * walk} lift={Math.max(0, -Math.cos(ph)) * 8 * walk} />
        );
      })}
      {segs.map((s) => (
        <Segment key={s.i} {...s} />
      ))}
      <g transform={`translate(0 ${-74 + headDY})`}>
        <Head r={54} eyes={eyes} mouth={mouth} f={f} lick={lick} />
      </g>
    </g>
  );
};

// 吃撐了：原點在肚子圓心，地面在 y = R
const Bloated: React.FC<{ R: number; f: number; eyes: Eyes; mouth: Mouth; sq: number }> = ({ R, f, eyes, mouth, sq }) => (
  <g>
    <Segment x={R + 52} y={R - 22} r={22} />
    <Segment x={R + 16} y={R - 30} r={30} />
    {[-0.5, -0.17, 0.17, 0.5].map((k, i) => {
      const x = k * R;
      const top = Math.sqrt(1 - k * k) * R;
      return <Foot key={i} x={x} y={R} step={Math.sin(f / 3 + i) * 4} lift={0} len={Math.max(10, R - top + 8)} />;
    })}
    <g transform={`translate(0 ${R}) scale(${1 + sq} ${1 - sq}) translate(0 ${-R})`}>
      <circle r={R} fill={G} {...OL} />
      <ellipse cx={0} cy={R * 0.25} rx={R * 0.78} ry={R * 0.62} fill={GL} opacity={0.6} />
      {[-0.45, 0, 0.45].map((k) => (
        <path key={k} d={`M${-R * 0.88} ${k * R} Q0 ${k * R + R * 0.28} ${R * 0.88} ${k * R}`} stroke={GD} strokeWidth={4} fill="none" opacity={0.55} />
      ))}
      <path d={`M${-R * 0.62} ${-R * 0.5} Q${-R * 0.5} ${-R * 0.75} ${-R * 0.18} ${-R * 0.82}`} stroke="white" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d={`M-6 ${R * 0.2} q6 -10 12 0 q-6 8 -10 2`} stroke={GD} strokeWidth={4} fill="none" />
    </g>
    <g transform={`translate(${-R * 0.85 - 52} ${R - 72})`}>
      <Head r={62} eyes={eyes} mouth={mouth} f={f} />
    </g>
  </g>
);

// 四腳朝天：原點在地面、肚子正下方
const OnBack: React.FC<{ R: number; f: number; land: number; rub: number; mouth: Mouth }> = ({ R, f, land, rub, mouth }) => {
  const breath = Math.sin(f / 10) * 0.035;
  const bounce = Math.exp(-land / 7) * Math.cos(land * 0.55) * 0.2;
  const sy = 1 - bounce + breath;
  const sx = 1 + bounce * 0.8 - breath * 0.5;
  const cy = -R * 0.82 * sy;
  const legs = [-140, -112, -68, -40];
  return (
    <g>
      <Segment x={-R * 1.14 - 62} y={-22} r={22} />
      <Segment x={-R * 1.14 - 20} y={-30} r={30} />
      <g transform={`translate(0 ${cy}) scale(${sx * 1.14} ${sy * 0.82})`}>
        <circle r={R} fill={G} {...OL} />
        <ellipse cx={0} cy={-R * 0.2} rx={R * 0.78} ry={R * 0.62} fill={GL} opacity={0.6} />
        {[-0.45, 0, 0.45].map((k) => (
          <path key={k} d={`M${k * R} ${-R * 0.88} Q${k * R + R * 0.18} 0 ${k * R} ${R * 0.88}`} stroke={GD} strokeWidth={4} fill="none" opacity={0.5} />
        ))}
        <path d={`M${-R * 0.6} ${-R * 0.52} Q${-R * 0.45} ${-R * 0.78} ${-R * 0.12} ${-R * 0.84}`} stroke="white" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d={`M-6 ${-R * 0.25} q6 -10 12 0 q-6 8 -10 2`} stroke={GD} strokeWidth={4} fill="none" />
      </g>
      {legs.map((a, i) => {
        const isFront = i >= 2;
        if (isFront && rub > 0) {
          // 前腳揉肚子
          const a1 = ((-62 + Math.sin(f / 5 + i * 1.5) * 18) * Math.PI) / 180;
          const a0 = ((a + 10) * Math.PI) / 180;
          const p0 = { x: Math.cos(a0) * R * 1.12 * sx, y: cy + Math.sin(a0) * R * 0.82 * sy };
          const p1 = { x: Math.cos(a1) * R * 0.95 * sx, y: cy + Math.sin(a1) * R * 0.72 * sy };
          return (
            <g key={i}>
              <path d={`M${p0.x} ${p0.y} Q${(p0.x + p1.x) / 2 + 30} ${(p0.y + p1.y) / 2 - 45} ${p1.x} ${p1.y}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
              <ellipse cx={p1.x} cy={p1.y} rx={16} ry={10} fill={INK} transform={`rotate(${(a1 * 180) / Math.PI + 90} ${p1.x} ${p1.y})`} />
            </g>
          );
        }
        const ang = ((a + Math.sin(f / 4 + i * 1.3) * 7) * Math.PI) / 180;
        const bx = Math.cos(ang) * R * 1.02 * sx;
        const by = cy + Math.sin(ang) * R * 0.72 * sy;
        const ex = bx + Math.cos(ang) * 78;
        const ey = by + Math.sin(ang) * 78;
        return (
          <g key={i}>
            <line x1={bx} y1={by} x2={ex} y2={ey} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <ellipse cx={ex} cy={ey} rx={16} ry={9} fill={INK} transform={`rotate(${(ang * 180) / Math.PI + 90} ${ex} ${ey})`} />
          </g>
        );
      })}
      <g transform={`translate(${R * 1.14 + 44} -66) rotate(-14) scale(-1 1)`}>
        <Head r={66} eyes="closed" mouth={mouth} f={f} />
      </g>
    </g>
  );
};

// ---------- 粒子（果皮、果屑）----------
type P = { x: number; y: number; rot: number; kind: number; size: number; col: string };
const simulate = (f: number, i: number, birth: number, halfW: number, peel: boolean): P | null => {
  if (f < birth) return null;
  const side = random(`sd${i}`) > 0.5 ? 1 : -1;
  let x = APPLE.x + side * (halfW + 10);
  let y = APPLE.y - 210 + random(`py${i}`) * 420;
  let vx = side * (5 + random(`vx${i}`) * 11);
  let vy = -(4 + random(`vy${i}`) * 13);
  const size = peel ? 1 : 0.5 + random(`sz${i}`) * 0.7;
  const floor = GROUND + 2 + random(`fl${i}`) * 26;
  let rot = random(`r${i}`) * 360;
  let resting = false;
  for (let t = birth; t < f; t++) {
    if (resting) break;
    vy += 0.9;
    x += vx;
    y += vy;
    rot += vx * 3;
    if (y >= floor) {
      y = floor;
      vy = -vy * 0.45;
      vx *= 0.68;
      if (Math.abs(vy) < 2) resting = true;
    }
  }
  const col = peel ? RED : [CREAM, "#E9C863", CREAM, "#F6EED0"][i % 4];
  return { x, y, rot, kind: peel ? 1 : 0, size, col };
};

export const WormFeast: React.FC = () => {
  const f = useCurrentFrame();
  const weave = { x: (random(`wx${Math.floor(f / 2)}`) - 0.5) * 3, y: (random(`wy${Math.floor(f / 2)}`) - 0.5) * 2 };
  const boil = Math.floor(f / 3) % 4;

  // ---- 蘋果 ----
  const e = interpolate(f, [T.eatS, T.eatE], [0, 1], { ...clamp, easing: ease });
  const sx = interpolate(e, [0, 1], [0.98, 0.2]);
  const sy = interpolate(e, [0, 1], [0.99, 0.86]);
  const halfW = 305 * sx;
  const skinO = interpolate(e, [0.01, 0.16], [1, 0], clamp);
  const shake = f > T.eatS && f < T.eatE ? (random(`sh${f}`) - 0.5) * 6 : 0;

  // ---- 龍捲風 ----
  const tor = interpolate(f, [T.dash + 8, T.eatS + 6, T.eatE - 8, T.eatE + 4], [0, 1, 1, 0], clamp);
  const spin = Math.pow(Math.max(0, f - T.dash), 1.35) * 5;
  const tW = Math.max(halfW, 50) + 70;

  // ---- 毛毛蟲（一般姿勢）----
  let wx = 1160, wsx = 1, wsy = 1, headDY = 0, walk = 0, wheels = 0, lick = 0;
  let eyes: Eyes = "normal";
  let mouth: Mouth = "smile";
  const showNormal = f < T.eatS - 2;
  if (f < T.walkEnd) {
    wx = interpolate(f, [0, T.walkEnd], [1700, 1160], { ...clamp, easing: Easing.out(Easing.quad) });
    walk = 1;
  } else if (f < T.lick) {
    const s = spring({ frame: f - T.take, fps: 30, config: { damping: 6, stiffness: 180 } });
    headDY = -60 * s * interpolate(f, [T.take, T.take + 6, T.lick - 4], [0, 1, 0.4], clamp);
    wsy = 1 + 0.15 * Math.sin(Math.min(1, (f - T.take) / 6) * Math.PI);
    eyes = f >= T.take + 2 ? "pop" : "normal";
    mouth = f >= T.take + 2 ? "o" : "smile";
  } else if (f < T.wind) {
    eyes = "normal";
    mouth = "tongue";
    lick = Math.sin((f - T.lick) / 3);
  } else if (f < T.dash) {
    const t = interpolate(f, [T.wind, T.dash], [0, 1], clamp);
    wx = 1160 + 60 * ease(t);
    wsx = 1 + 0.22 * ease(t);
    wsy = 1 - 0.2 * ease(t);
    wheels = t > 0.3 ? 1 : 0;
    eyes = "squint";
    mouth = "grin";
  } else {
    const t = interpolate(f, [T.dash, T.eatS - 2], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    wx = interpolate(t, [0, 1], [1220, APPLE.x + 260]);
    wsx = 1.6;
    wsy = 0.7;
    wheels = 1;
    eyes = "squint";
    mouth = "grin";
  }

  // ---- 吃撐了 ----
  const R = (() => {
    if (f < T.inflate) return 52;
    const s = spring({ frame: f - T.inflate, fps: 30, config: { damping: 7, stiffness: 90 } });
    return 52 + (165 - 52) * s;
  })();
  const inflSq = f >= T.inflate && f < T.inflate + 30 ? Math.sin((f - T.inflate) / 2.5) * 0.08 * Math.exp(-(f - T.inflate) / 10) : 0;
  const bx0 = 940;
  let bAngle = 0, bx = bx0, byLift = 0;
  if (f >= T.wobble && f < T.roll) {
    const t = f - T.wobble;
    bAngle = Math.sin(t / 3.2) * (4 + t * 0.4);
  } else if (f >= T.roll) {
    const t = interpolate(f, [T.roll, T.land], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    bAngle = 180 * t;
    bx = bx0 + 230 * t;
    byLift = Math.sin(t * Math.PI) * 50;
  }
  const bloatedVisible = f >= T.pop && f < T.land;
  const onBack = f >= T.land;
  const backX = bx0 + 230;

  // ---- 粒子 ----
  const peels = Array.from({ length: 34 }, (_, i) => {
    const birth = T.eatS + 2 + i * 1.3;
    const hw = 305 * interpolate(birth, [T.eatS, T.eatE], [0.98, 0.2], clamp);
    return simulate(f, i, birth, hw, true);
  });
  const crumbs = Array.from({ length: 150 }, (_, i) => {
    const birth = T.eatS + 10 + i * 0.75;
    const ee = interpolate(birth, [T.eatS, T.eatE], [0, 1], { ...clamp, easing: ease });
    return simulate(f, i + 100, birth, 305 * interpolate(ee, [0, 1], [0.98, 0.2]), false);
  });

  // ---- 打嗝泡泡 ----
  const burpT = f - T.burp;
  const mouthGlobal = { x: backX + 165 * 1.14 + 44 + 30, y: GROUND - 40 };
  const burpMouth: Mouth = burpT >= 0 && burpT < 14 ? "o" : "bliss";

  // ---- 圓形收場 ----
  const iris = interpolate(f, [T.iris, FEAST_FRAMES - 3], [1500, 0], { ...clamp, easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ background: "#F1E2C2" }}>
      <Audio src={staticFile("worm2-audio.wav")} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves={3} seed={4} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={26} />
            <feGaussianBlur stdDeviation={1.2} />
          </filter>
          <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={boil} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={4.5} />
          </filter>
          <filter id="motion">
            <feGaussianBlur stdDeviation="6 1.5" />
          </filter>
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves={4} seed={9} />
            <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.28 0" />
          </filter>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 60} />
            <feColorMatrix values="0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.5 0" />
          </filter>
          <radialGradient id="vig" cx="50%" cy="48%" r="72%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#2A1A08" stopOpacity={0.55} />
          </radialGradient>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F5E7C9" />
            <stop offset="1" stopColor="#EBD3A2" />
          </linearGradient>
          <mask id="irisMask">
            <rect width={1920} height={1080} fill="white" />
            <circle cx={backX + 120} cy={GROUND - 170} r={iris} fill="black" />
          </mask>
        </defs>

        <g transform={`translate(${weave.x} ${weave.y})`}>
          {/* ===== 水彩森林背景 ===== */}
          <rect x={-20} y={-20} width={1960} height={1120} fill="url(#sky)" />
          <g filter="url(#wc)">
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={i * 620 - 60} cy={GROUND - 40} rx={520} ry={260} fill="#C7CC9A" opacity={0.7} />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx={i * 150 + random(`ft${i}`) * 80} cy={GROUND - 200 - random(`fty${i}`) * 120} r={70 + random(`ftr${i}`) * 50} fill="#A9B784" opacity={0.45} />
            ))}
            {[130, 430, 1010, 1440, 1790].map((x, i) => (
              <polygon key={x} points={`${x - 20},40 ${x + 20},40 ${x + 32},${GROUND} ${x - 30},${GROUND}`} fill={i % 2 ? "#8E6C4A" : "#7F5F42"} opacity={0.9} />
            ))}
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={`c${i}`} cx={i * 128 - 40} cy={60 + (i % 3) * 40} r={130 + (i % 4) * 18} fill={["#8FA662", "#7D9653", "#A3B672"][i % 3]} opacity={0.72} />
            ))}
            <rect x={-20} y={GROUND - 6} width={1960} height={320} fill="#D9B87E" />
            <rect x={-20} y={GROUND - 6} width={1960} height={26} fill="#BE9A5E" opacity={0.6} />
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={`g${i}`} cx={i * 170 + random(`gx${i}`) * 60} cy={GROUND + 120 + random(`gy${i}`) * 140} rx={140} ry={30} fill="#C9A56B" opacity={0.35} />
            ))}
          </g>
          {Array.from({ length: 80 }, (_, i) => (
            <path key={i} d={`M${i * 24 + (i % 4) * 4} ${GROUND + 2} q-2 -14 -8 -18 M${i * 24 + 6} ${GROUND + 2} q2 -16 8 -20`} stroke="#6F8A43" strokeWidth={3} fill="none" opacity={0.75} />
          ))}

          {/* ===== 角色層（手繪抖動）===== */}
          <g filter="url(#boil)">
            {/* 蘋果 */}
            <ellipse cx={APPLE.x} cy={GROUND + 6} rx={Math.max(90, halfW * 0.9)} ry={16} fill="#5A3E20" opacity={0.25} />
            <g transform={`translate(${APPLE.x + shake} ${APPLE.y})`}>
              {/* 果核與上下蓋 */}
              <path d={CORE_PATH} fill={CREAM} />
              <polyline points={coreEdge(-1)} fill="none" {...OL} strokeWidth={5} />
              <polyline points={coreEdge(1)} fill="none" {...OL} strokeWidth={5} />
              {e > 0.8 && [-1, 1].map((d) => <ellipse key={d} cx={d * 13} cy={10 + d * 16} rx={8} ry={14} fill="#3B2412" opacity={interpolate(e, [0.8, 1], [0, 1])} />)}
              <path d="M-150 -212 Q0 -262 150 -212 Q110 -178 0 -182 Q-110 -178 -150 -212 Z" fill={RED} {...OL} />
              <path d="M-165 236 Q0 216 165 236 Q150 278 0 280 Q-150 278 -165 236 Z" fill={RED} {...OL} />
              {/* 果肉（由外往內吃）*/}
              {e > 0 && (
                <g transform={`scale(${sx} ${sy})`} opacity={interpolate(e, [0.82, 0.97], [1, 0], clamp)}>
                  <path d={APPLE_PATH} fill={CREAM} stroke={INK} strokeWidth={6 / Math.max(sx, 0.3)} />
                  <path d={APPLE_PATH} fill="#E9CF8C" opacity={0.35} transform="scale(0.55 0.9)" />
                </g>
              )}
              {/* 果皮 */}
              <g opacity={skinO}>
                <path d={APPLE_PATH} fill={RED} {...OL} />
                <path d="M-215 -120 Q-205 -178 -150 -198" stroke="#F09A84" strokeWidth={20} fill="none" strokeLinecap="round" />
                <path d="M-235 20 Q-230 80 -200 120" stroke="#A8301E" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
              </g>
              {/* 蒂頭與葉子 */}
              <g transform={`translate(0 ${interpolate(e, [0, 1], [-198, -228])})`}>
                <path d="M0 0 Q-6 -50 14 -86" stroke="#5C3A1E" strokeWidth={14} fill="none" strokeLinecap="round" />
                <path d="M14 -62 Q60 -110 110 -70 Q60 -38 14 -62 Z" fill="#7FA548" {...OL} strokeWidth={5} />
              </g>

              {/* 龍捲風 */}
              {tor > 0 && (
                <g opacity={tor}>
                  <g filter="url(#motion)">
                    {Array.from({ length: 11 }, (_, k) => (
                      <ellipse
                        key={k}
                        cx={0}
                        cy={-240 + k * 49}
                        rx={tW * (0.88 + 0.12 * Math.sin(k * 1.7 + f / 3))}
                        ry={24}
                        fill="none"
                        stroke={[G, "#F4EBD0", GD, RED, CREAM][k % 5]}
                        strokeWidth={14}
                        strokeDasharray="110 50"
                        strokeDashoffset={spin * (k % 2 ? 1 : -1.2)}
                        strokeLinecap="round"
                      />
                    ))}
                  </g>
                  {Array.from({ length: 4 }, (_, k) => {
                    const th = spin * 0.035 + k * 1.6;
                    if (Math.sin(th) < 0) return null;
                    const y = -200 + ((k * 130 + f * 9) % 440);
                    return (
                      <g key={k} transform={`translate(${Math.cos(th) * tW * 0.9} ${y}) scale(${Math.cos(th) > 0 ? -0.45 : 0.45} 0.45)`}>
                        <Head r={54} eyes="squint" mouth="grin" f={f} />
                      </g>
                    );
                  })}
                  {Array.from({ length: 8 }, (_, k) => {
                    const a = spin * 0.05 + k * 0.8;
                    const rr = tW + 40;
                    return (
                      <path key={`s${k}`} d={`M${Math.cos(a) * rr} ${-220 + k * 60} q ${-Math.sin(a) * 40} -6 ${-Math.sin(a) * 80} 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
                    );
                  })}
                </g>
              )}
            </g>

            {/* 果皮與果屑 */}
            {peels.map((p, i) =>
              p ? (
                <g key={`p${i}`} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
                  <path d="M-16 0 Q0 -12 16 0" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
                  <path d="M-16 0 Q0 -12 16 0" stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
                </g>
              ) : null,
            )}
            {crumbs.map((p, i) =>
              p ? <ellipse key={`c${i}`} cx={p.x} cy={p.y} rx={8 * p.size} ry={5.5 * p.size} fill={p.col} stroke={INK} strokeWidth={2} transform={`rotate(${p.rot} ${p.x} ${p.y})`} /> : null,
            )}

            {/* 毛毛蟲：一般姿勢 */}
            {showNormal && (
              <g transform={`translate(${wx} ${GROUND}) scale(1.35)`}>
                {f >= T.dash && (
                  <g opacity={0.6}>
                    {[0, 1, 2].map((k) => (
                      <line key={k} x1={180 + k * 30} y1={-40 - k * 30} x2={330 + k * 50} y2={-40 - k * 30} stroke={INK} strokeWidth={4} strokeLinecap="round" />
                    ))}
                  </g>
                )}
                {f >= T.wind + 6 && f < T.dash &&
                  [0, 1, 2].map((k) => {
                    const t = ((f - T.wind + k * 5) % 15) / 15;
                    return <circle key={k} cx={260 + t * 80} cy={-14 - t * 20} r={10 + t * 16} fill="#E8D7B0" stroke={INK} strokeWidth={3} opacity={1 - t} />;
                  })}
                <Worm f={f} walk={walk} eyes={eyes} mouth={mouth} wheels={wheels} headDY={headDY} sx={wsx} sy={wsy} lick={lick} />
                {f >= T.take + 2 && f < T.take + 16 && (
                  <g stroke={INK} strokeWidth={5} strokeLinecap="round">
                    <line x1={-70} y1={-170} x2={-95} y2={-200} />
                    <line x1={-20} y1={-200} x2={-22} y2={-238} />
                    <line x1={40} y1={-185} x2={62} y2={-215} />
                  </g>
                )}
              </g>
            )}

            {/* 毛毛蟲：吃撐 → 搖晃 → 往後滾 */}
            {bloatedVisible && (
              <g transform={`translate(${bx} ${GROUND - R - byLift}) rotate(${bAngle} 0 ${f < T.roll ? R : 0})`}>
                <Bloated R={R} f={f} eyes={f < T.wobble ? "pop" : "worried"} mouth={f < T.wobble ? "grin" : "o"} sq={inflSq} />
              </g>
            )}
            {f >= T.pop && f < T.pop + 12 &&
              [0, 1, 2, 3, 4].map((k) => {
                const t = (f - T.pop) / 12;
                const a = (k / 5) * Math.PI * 2;
                return <circle key={k} cx={bx0 + Math.cos(a) * (40 + t * 90)} cy={GROUND - 60 + Math.sin(a) * (30 + t * 60)} r={22 * (1 - t) + 6} fill="#F4E9CF" stroke={INK} strokeWidth={3} opacity={1 - t} />;
              })}

            {/* 四腳朝天 */}
            {onBack && (
              <g transform={`translate(${backX} ${GROUND})`}>
                <OnBack R={165} f={f} land={f - T.land} rub={f >= T.rub ? 1 : 0} mouth={burpMouth} />
              </g>
            )}
            {onBack && f < T.land + 16 &&
              [-1, 1].map((d) =>
                [0, 1, 2].map((k) => {
                  const t = (f - T.land) / 16;
                  return <circle key={`${d}${k}`} cx={backX + d * (170 + t * 120 + k * 30)} cy={GROUND - 12 - k * 14 - t * 20} r={16 + t * 14} fill="#E8D7B0" stroke={INK} strokeWidth={3} opacity={1 - t} />;
                }),
              )}
            {onBack && f < T.rub + 10 &&
              [0, 1, 2].map((k) => {
                const a = f / 6 + (k * Math.PI * 2) / 3;
                const sx2 = backX + 165 * 1.14 + 44 + Math.cos(a) * 70;
                const sy2 = GROUND - 200 + Math.sin(a) * 18;
                return <path key={k} transform={`translate(${sx2} ${sy2})`} d="M0 -12 L3.5 -4 L12 -4 L5 2 L8 11 L0 5 L-8 11 L-5 2 L-12 -4 L-3.5 -4 Z" fill="#F2C230" stroke={INK} strokeWidth={2.5} />;
              })}
            {/* 打嗝泡泡 */}
            {burpT >= 4 && burpT < 34 && (() => {
              const t = (burpT - 4) / 30;
              const popped = burpT > 28;
              const cx = mouthGlobal.x + t * 40;
              const cy = mouthGlobal.y - t * 150;
              return popped ? (
                <g stroke={INK} strokeWidth={4} strokeLinecap="round">
                  {[0, 1, 2, 3, 4, 5].map((k) => {
                    const a = (k / 6) * Math.PI * 2;
                    return <line key={k} x1={cx + Math.cos(a) * 14} y1={cy + Math.sin(a) * 14} x2={cx + Math.cos(a) * 28} y2={cy + Math.sin(a) * 28} />;
                  })}
                </g>
              ) : (
                <g>
                  <circle cx={cx} cy={cy} r={10 + t * 16} fill="#EAF4F7" fillOpacity={0.6} stroke={INK} strokeWidth={3} />
                  <circle cx={cx - 5} cy={cy - 6} r={3 + t * 3} fill="white" />
                </g>
              );
            })()}
          </g>
        </g>

        {/* ===== 底片效果 ===== */}
        <rect width={1920} height={1080} filter="url(#paper)" opacity={0.6} />
        <rect width={1920} height={1080} fill="#C99A55" opacity={0.1} style={{ mixBlendMode: "multiply" }} />
        <rect width={1920} height={1080} filter="url(#grain)" opacity={0.35} />
        {random(`sc${Math.floor(f / 2)}`) > 0.75 && (
          <line x1={random(`sx${Math.floor(f / 2)}`) * 1920} y1={0} x2={random(`sx${Math.floor(f / 2)}`) * 1920 + 6} y2={1080} stroke="#3A2A18" strokeWidth={1.5} opacity={0.35} />
        )}
        {Array.from({ length: 4 }, (_, k) => (
          <circle key={k} cx={random(`dx${f}-${k}`) * 1920} cy={random(`dy${f}-${k}`) * 1080} r={1 + random(`dr${f}-${k}`) * 2.5} fill="#2A1A08" opacity={0.4} />
        ))}
        <rect width={1920} height={1080} fill="black" opacity={random(`fk${f}`) * 0.04} />
        <rect width={1920} height={1080} fill="url(#vig)" />
        {f >= T.iris && <rect width={1920} height={1080} fill="black" mask="url(#irisMask)" />}
      </svg>
    </AbsoluteFill>
  );
};
