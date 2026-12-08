// 蘋果：被龍捲風從外往內吃掉；附帶龍捲風與果皮果屑粒子
import { Easing, interpolate, random } from "remotion";
import { Head } from "./caterpillar";
import { CREAM, G, GD, INK, OL, RED } from "./palette";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

export const APPLE_PATH =
  "M0 -200 C120 -285 305 -230 305 -40 C305 165 185 282 60 272 C30 270 -30 270 -60 272 C-185 282 -305 165 -305 -40 C-305 -230 -120 -285 0 -200 Z";
const coreHalf = (y: number) => 64 - 34 * Math.sin((Math.PI * (y + 205)) / 445);
const coreEdge = (side: number) =>
  Array.from({ length: 19 }, (_, k) => {
    const y = -205 + k * 24.7;
    return `${side * (coreHalf(y) - (k % 2) * 14)},${y}`;
  }).join(" ");
const CORE_PATH = `M${coreEdge(-1).split(" ").join(" L")} L${coreEdge(1).split(" ").reverse().join(" L")} Z`;

export const appleWidth = (e: number) => 305 * interpolate(e, [0, 1], [0.98, 0.2]);

// 原點在蘋果底部中央
export const Apple: React.FC<{ e: number; f: number; tornado: number; spinFrames: number }> = ({ e, f, tornado, spinFrames }) => {
  const sx = interpolate(e, [0, 1], [0.98, 0.2]);
  const sy = interpolate(e, [0, 1], [0.99, 0.86]);
  const halfW = 305 * sx;
  const skinO = interpolate(e, [0.01, 0.16], [1, 0], clamp);
  const shake = e > 0 && e < 1 ? (random(`sh${f}`) - 0.5) * 6 : 0;
  const spin = Math.pow(Math.max(0, spinFrames), 1.35) * 5;
  const tW = Math.max(halfW, 50) + 70;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={Math.max(90, halfW * 0.9)} ry={16} fill="#5A3E20" opacity={0.25} />
      <g transform={`translate(${shake} -272)`}>
        <path d={CORE_PATH} fill={CREAM} />
        <polyline points={coreEdge(-1)} fill="none" {...OL} strokeWidth={5} />
        <polyline points={coreEdge(1)} fill="none" {...OL} strokeWidth={5} />
        {e > 0.8 && [-1, 1].map((d) => <ellipse key={d} cx={d * 13} cy={10 + d * 16} rx={8} ry={14} fill="#3B2412" opacity={interpolate(e, [0.8, 1], [0, 1])} />)}
        <path d="M-150 -212 Q0 -262 150 -212 Q110 -178 0 -182 Q-110 -178 -150 -212 Z" fill={RED} {...OL} />
        <path d="M-165 236 Q0 216 165 236 Q150 278 0 280 Q-150 278 -165 236 Z" fill={RED} {...OL} />
        {e > 0 && (
          <g transform={`scale(${sx} ${sy})`} opacity={interpolate(e, [0.82, 0.97], [1, 0], clamp)}>
            <path d={APPLE_PATH} fill={CREAM} stroke={INK} strokeWidth={6 / Math.max(sx, 0.3)} />
            <path d={APPLE_PATH} fill="#E9CF8C" opacity={0.35} transform="scale(0.55 0.9)" />
          </g>
        )}
        <g opacity={skinO}>
          <path d={APPLE_PATH} fill={RED} {...OL} />
          <path d="M-215 -120 Q-205 -178 -150 -198" stroke="#F09A84" strokeWidth={20} fill="none" strokeLinecap="round" />
          <path d="M-235 20 Q-230 80 -200 120" stroke="#A8301E" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
        <g transform={`translate(0 ${interpolate(e, [0, 1], [-198, -228])})`}>
          <path d="M0 0 Q-6 -50 14 -86" stroke="#5C3A1E" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M14 -62 Q60 -110 110 -70 Q60 -38 14 -62 Z" fill="#7FA548" {...OL} strokeWidth={5} />
        </g>
        {tornado > 0 && (
          <g opacity={tornado}>
            <g filter="url(#motion)">
              {Array.from({ length: 11 }, (_, k) => (
                <ellipse key={k} cx={0} cy={-240 + k * 49} rx={tW * (0.88 + 0.12 * Math.sin(k * 1.7 + f / 3))} ry={24} fill="none"
                  stroke={[G, "#F4EBD0", GD, RED, CREAM][k % 5]} strokeWidth={14} strokeDasharray="110 50"
                  strokeDashoffset={spin * (k % 2 ? 1 : -1.2)} strokeLinecap="round" />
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
              return <path key={`s${k}`} d={`M${Math.cos(a) * rr} ${-220 + k * 60} q ${-Math.sin(a) * 40} -6 ${-Math.sin(a) * 80} 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />;
            })}
          </g>
        )}
      </g>
    </g>
  );
};

// 果皮與果屑：依物理模擬（重力、落地彈跳）
export const Crumbs: React.FC<{ id: string; ax: number; ground: number; s: number; d: number; f: number }> = ({ id, ax, ground, s, d, f }) => {
  const sim = (i: number, birth: number, peel: boolean) => {
    if (f < birth) return null;
    const e = ease(Math.min(1, Math.max(0, (birth - s) / d)));
    const halfW = appleWidth(e);
    const k = `${id}${i}`;
    const side = random(`sd${k}`) > 0.5 ? 1 : -1;
    let x = ax + side * (halfW + 10);
    let y = ground - 482 + random(`py${k}`) * 420;
    let vx = side * (5 + random(`vx${k}`) * 11);
    let vy = -(4 + random(`vy${k}`) * 13);
    const floor = ground + 2 + random(`fl${k}`) * 26;
    let rot = random(`r${k}`) * 360;
    for (let t = birth; t < f; t++) {
      vy += 0.9; x += vx; y += vy; rot += vx * 3;
      if (y >= floor) {
        y = floor; vy = -vy * 0.45; vx *= 0.68;
        if (Math.abs(vy) < 2) break;
      }
    }
    const size = peel ? 1 : 0.5 + random(`sz${k}`) * 0.7;
    return peel ? (
      <g key={`p${i}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
        <path d="M-16 0 Q0 -12 16 0" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M-16 0 Q0 -12 16 0" stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    ) : (
      <ellipse key={`c${i}`} cx={x} cy={y} rx={8 * size} ry={5.5 * size} fill={[CREAM, "#E9C863", CREAM, "#F6EED0"][i % 4]} stroke={INK} strokeWidth={2} transform={`rotate(${rot} ${x} ${y})`} />
    );
  };
  const n = Math.round(d / 0.8);
  return (
    <g>
      {Array.from({ length: 34 }, (_, i) => sim(i, s + 2 + i * (d * 0.37) / 34, true))}
      {Array.from({ length: n }, (_, i) => sim(i + 100, s + 10 + i * 0.75, false))}
    </g>
  );
};

export const tornadoIntensity = (f: number, s: number, d: number) =>
  interpolate(f, [s - 4, s + 6, s + d - 8, s + d + 4], [0, 1, 1, 0], clamp);
