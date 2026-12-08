// 毛毛蟲吃蘋果：復古扁平風（紙紋、粗描邊、暗角）
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";

export const WORM_FRAMES = 12 * 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#2E2620";
const OUT = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };

// ===== 時間軸（格）=====
const T = {
  crawlEnd: 92, // 爬到蘋果旁
  shock: 95, // 嚇一跳
  dive: 132, // 鑽進蘋果
  eatStart: 150,
  eatEnd: 295,
  exitEnd: 322, // 爬出來
};
// ======================

const APPLE = { x: 700, y: 492 };
const GROUND = 768;
const APPLE_PATH =
  "M0 -200 C120 -285 305 -230 305 -40 C305 165 185 282 60 272 C30 270 -30 270 -60 272 C-185 282 -305 165 -305 -40 C-305 -230 -120 -285 0 -200 Z";

const Worm: React.FC<{ f: number; moving: number; mood: "happy" | "shock" | "full"; fat?: number }> = ({ f, moving, mood, fat = 1 }) => {
  const segs = [0, 1, 2, 3, 4, 5];
  const eyeR = mood === "shock" ? 20 : 15;
  return (
    <g>
      {segs
        .slice(1)
        .reverse()
        .map((i) => {
          const bob = -Math.abs(Math.sin(f / 5 - i * 0.7)) * 18 * moving;
          const r = (36 - i * 2.5) * (i > 1 && i < 5 ? fat : 1);
          return (
            <g key={i}>
              <circle cx={30 + i * 40} cy={-r + bob} r={r} fill={i % 2 ? "#8DB255" : "#7FA548"} {...OUT} />
              <path d={`M${30 + i * 40 - r * 0.5} ${-r * 1.4 + bob} q ${r * 0.5} ${r * 0.5} 0 ${r * 1.2}`} stroke="#6A8C3A" strokeWidth={4} fill="none" />
            </g>
          );
        })}
      <g transform={`translate(0 ${-Math.abs(Math.sin(f / 5)) * 10 * moving})`}>
        <line x1={-4} y1={-88} x2={-18} y2={-128} stroke={INK} strokeWidth={5} />
        <line x1={20} y1={-88} x2={26} y2={-130} stroke={INK} strokeWidth={5} />
        <circle cx={-18} cy={-130} r={8} fill="#8DB255" {...OUT} strokeWidth={4} />
        <circle cx={26} cy={-132} r={8} fill="#8DB255" {...OUT} strokeWidth={4} />
        <circle cx={0} cy={-46} r={46} fill="#9CC060" {...OUT} />
        {mood === "full" ? (
          <>
            <path d="M-30 -62 q10 -12 20 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M0 -64 q10 -12 20 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          </>
        ) : (
          [-20, 10].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-62} r={eyeR} fill="white" stroke={INK} strokeWidth={4} />
              <circle cx={x - (mood === "shock" ? 0 : 5)} cy={-62} r={mood === "shock" ? 5 : 8} fill={INK} />
              <circle cx={x - 7} cy={-66} r={3} fill="white" />
            </g>
          ))
        )}
        {mood === "shock" ? (
          <ellipse cx={-14} cy={-24} rx={9} ry={12} fill="#7A2E2E" stroke={INK} strokeWidth={4} />
        ) : (
          <path d="M-32 -30 Q-12 -6 10 -28" stroke={INK} strokeWidth={5} fill={mood === "full" ? "#C55" : "none"} strokeLinecap="round" />
        )}
        <circle cx={-34} cy={-38} r={7} fill="#E88" opacity={0.6} />
      </g>
    </g>
  );
};

const Star4: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill={INK} />
);

export const WormApple: React.FC = () => {
  const f = useCurrentFrame();
  const jx = Math.floor(f / 3) % 2 ? 1.2 : -1.2; // 復古抖動
  const eat = interpolate(f, [T.eatStart, T.eatEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const core = interpolate(eat, [0, 1], [330, 72]);

  // 毛毛蟲位置與狀態
  let wx: number, wy: number, mood: "happy" | "shock" | "full" = "happy", moving = 0, visible = true, ws = 1, fat = 1;
  if (f < T.crawlEnd) {
    wx = interpolate(f, [0, T.crawlEnd], [1500, 1085], { ...clamp, easing: Easing.out(Easing.quad) });
    wy = GROUND;
    moving = 1;
  } else if (f < T.dive) {
    wx = 1085;
    const jump = interpolate(f, [T.shock, T.shock + 8, T.shock + 18], [0, -45, 0], clamp);
    wy = GROUND + jump;
    mood = f >= T.shock ? "shock" : "happy";
  } else if (f < T.eatStart) {
    const t = interpolate(f, [T.dive, T.eatStart], [0, 1], clamp);
    wx = interpolate(t, [0, 1], [1085, 960]);
    wy = GROUND - 120 * Math.sin(t * Math.PI);
    ws = 1 - t * 0.5;
    moving = 1;
  } else if (f < T.eatEnd) {
    visible = false;
    wx = 0;
    wy = 0;
  } else {
    const t = interpolate(f, [T.eatEnd, T.exitEnd], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
    wx = interpolate(t, [0, 1], [APPLE.x, 1060]);
    wy = GROUND;
    ws = interpolate(t, [0, 1], [0.5, 1.05]);
    mood = "full";
    fat = 1.25;
    moving = f < T.exitEnd ? 1 : 0;
  }

  // 果屑
  const crumbs = Array.from({ length: 150 }, (_, i) => {
    const birth = T.eatStart + 4 + i * 0.95;
    const age = f - birth;
    if (age < 0) return null;
    const side = random(`s${i}`) > 0.5 ? 1 : -1;
    const y0 = APPLE.y - 120 + random(`y${i}`) * 280;
    const coreAt = interpolate(birth, [T.eatStart, T.eatEnd], [330, 72], clamp);
    const vx = side * (3 + random(`vx${i}`) * 7);
    const vy = -(2 + random(`vy${i}`) * 7);
    let x = APPLE.x + side * coreAt * 0.9 + vx * age;
    let y = y0 + vy * age + 0.45 * age * age;
    const restY = GROUND - 4 + random(`r${i}`) * 10;
    if (y > restY) {
      const tLand = (-vy + Math.sqrt(vy * vy + 4 * 0.45 * (restY - y0))) / (2 * 0.45);
      x = APPLE.x + side * coreAt * 0.9 + vx * tLand;
      y = restY;
    }
    const col = ["#F1DFA8", "#C0392B", "#E8C96A", "#F1DFA8"][i % 4];
    return <ellipse key={i} cx={x} cy={y} rx={5 + random(`z${i}`) * 4} ry={3 + random(`q${i}`) * 3} fill={col} />;
  });

  // 咬痕形狀
  const bite = (side: 1 | -1) => {
    const pts: string[] = [`${side * 420},-150`];
    for (let k = 0; k <= 10; k++) {
      const y = -108 + k * 26.5;
      const zig = k % 2 ? 14 : 0;
      pts.push(`${side * (core - zig)},${y}`);
    }
    pts.push(`${side * 420},215`);
    return pts.join(" ");
  };

  const rings = eat > 0 && eat < 1;
  const spin = f * 22;
  const ringO = interpolate(f, [T.eatStart, T.eatStart + 10, T.eatEnd - 10, T.eatEnd], [0, 1, 1, 0], clamp);
  const inner = (() => {
    const th = f * 0.45;
    return { x: Math.cos(th) * (core + 10), y: -110 + 250 * (0.5 + 0.5 * Math.sin(f / 9)), front: Math.sin(th) > 0, dir: -Math.sin(th) };
  })();
  const sparkle = (k: number) => 0.6 + 0.4 * Math.sin(f / 5 + k * 2);

  return (
    <AbsoluteFill style={{ background: "#E9DDC2" }}>
      <Audio src={staticFile("worm-sfx.wav")} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={3} />
            <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.35 0" />
          </filter>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#2A1E10" stopOpacity={0.45} />
          </radialGradient>
          <clipPath id="appleClip">
            <path d={APPLE_PATH} />
          </clipPath>
          <mask id="biteMask">
            <rect x={-500} y={-400} width={1000} height={800} fill="white" />
            <polygon points={bite(-1)} fill="black" />
            <polygon points={bite(1)} fill="black" />
          </mask>
        </defs>

        <g transform={`translate(${jx} 0)`}>
          {/* 背景 */}
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={i * 520 - 120} cy={700} rx={520} ry={240} fill="#B9C39B" />
          ))}
          {[160, 1040, 1420, 1820].map((x, i) => (
            <polygon key={x} points={`${x - 16},90 ${x + 16},90 ${x + 24 + (i % 2) * 6},${GROUND} ${x - 24},${GROUND}`} fill="#8C7158" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx={i * 250 - 40} cy={70} rx={175} ry={105} fill={i % 2 ? "#9DB089" : "#A7B992"} />
          ))}
          <rect x={0} y={GROUND} width={1920} height={1080 - GROUND} fill="#CDB98F" />
          <line x1={0} x2={1920} y1={GROUND} y2={GROUND} stroke="#6E5A3E" strokeWidth={5} />
          {Array.from({ length: 70 }, (_, i) => (
            <path key={i} d={`M${i * 28 + (i % 3) * 5} ${GROUND} l4 -12 l4 12`} stroke="#6E8A4A" strokeWidth={3} fill="none" />
          ))}

          {/* 蘋果 */}
          <ellipse cx={APPLE.x} cy={GROUND + 4} rx={260 - eat * 120} ry={18} fill="#000" opacity={0.15} />
          <g transform={`translate(${APPLE.x} ${APPLE.y})`}>
            <path d="M0 -200 Q-4 -250 14 -292" stroke="#5C3A1E" strokeWidth={14} fill="none" strokeLinecap="round" />
            <ellipse cx={62} cy={-262} rx={46} ry={22} fill="#7FA548" {...OUT} strokeWidth={6} transform="rotate(-22 62 -262)" />
            <g mask="url(#biteMask)">
              <path d={APPLE_PATH} fill="#C13E2C" />
              <g clipPath="url(#appleClip)">
                {eat > 0 && <rect x={-330} y={-132} width={660} height={312} fill="#F1DFA8" />}
                {eat > 0 && <rect x={-330} y={-132} width={660} height={312} fill="#E7CF8E" opacity={0.5} transform="scale(0.25 1)" />}
              </g>
              <path d={APPLE_PATH} fill="none" {...OUT} />
              {/* 咬痕描邊 */}
              {eat > 0 && <polyline points={bite(-1).split(" ").slice(1, -1).join(" ")} fill="none" {...OUT} />}
              {eat > 0 && <polyline points={bite(1).split(" ").slice(1, -1).join(" ")} fill="none" {...OUT} />}
            </g>
            <path d="M-210 -120 Q-200 -175 -150 -195" stroke="#EE8E7E" strokeWidth={18} fill="none" strokeLinecap="round" opacity={eat < 0.4 ? 1 : 0} />
            {eat > 0.85 &&
              [-1, 1].map((d) => <ellipse key={d} cx={d * 14} cy={30} rx={7} ry={12} fill={INK} opacity={interpolate(eat, [0.85, 1], [0, 1])} />)}

            {/* 龍捲風 */}
            {rings && (
              <g opacity={ringO}>
                {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                  <ellipse
                    key={k}
                    cx={0}
                    cy={-110 + k * 42}
                    rx={core + 30 + (k % 2) * 15}
                    ry={20}
                    fill="none"
                    stroke={["#F6EBC8", "#7FA548", "#C13E2C"][k % 3]}
                    strokeWidth={12}
                    strokeDasharray="120 60"
                    strokeDashoffset={spin * (k % 2 ? 1 : -1.3)}
                    strokeLinecap="round"
                  />
                ))}
                <g transform={`translate(${inner.x} ${inner.y + 40}) scale(${0.42 * (inner.dir >= 0 ? 1 : -1)} 0.42)`} opacity={inner.front ? 1 : 0.55}>
                  <Worm f={f * 2} moving={1} mood="happy" />
                </g>
              </g>
            )}
          </g>

          {crumbs}

          {/* 毛毛蟲（外面）*/}
          {visible && (
            <g transform={`translate(${wx} ${wy}) scale(${ws})`}>
              <Worm f={f} moving={moving} mood={mood} fat={fat} />
            </g>
          )}
          {mood === "shock" && f < T.dive && (
            <g stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={interpolate(f, [T.shock, T.shock + 4], [0, 1], clamp)}>
              <line x1={wx - 70} y1={wy - 120} x2={wx - 90} y2={wy - 140} />
              <line x1={wx - 30} y1={wy - 150} x2={wx - 34} y2={wy - 178} />
              <line x1={wx + 30} y1={wy - 150} x2={wx + 40} y2={wy - 176} />
              <line x1={wx - 85} y1={wy - 70} x2={wx - 112} y2={wy - 76} />
            </g>
          )}
          {f > T.exitEnd &&
            [0, 1, 2].map((k) => <Star4 key={k} x={wx - 60 + k * 50} y={wy - 190 - (k % 2) * 25} s={1.8 * sparkle(k) * interpolate(f, [T.exitEnd, T.exitEnd + 10], [0, 1], clamp)} />)}
        </g>

        <rect width={1920} height={1080} filter="url(#paper)" opacity={0.55} />
        <rect width={1920} height={1080} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};
