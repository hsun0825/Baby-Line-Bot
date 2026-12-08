// 毛毛蟲角色（原點與姿勢說明見各元件）
import { INK, G, GD, GL, OL } from "./palette";

export type Eyes = "normal" | "pop" | "squint" | "closed" | "worried";
export type Mouth = "smile" | "tongue" | "grin" | "o" | "bliss";

// ---------- 角色零件 ----------
export const Head: React.FC<{ r: number; eyes: Eyes; mouth: Mouth; f: number; lick?: number }> = ({ r, eyes, mouth, f, lick = 0 }) => {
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

export const Foot: React.FC<{ x: number; y: number; step: number; lift: number; len?: number }> = ({ x, y, step, lift, len = 16 }) => (
  <g>
    <path d={`M${x} ${y - len} Q${x + step * 0.4} ${y - len * 0.3 - lift} ${x + step} ${y - lift}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx={x + step - 5} cy={y - lift - 2} rx={12} ry={7} fill={INK} />
  </g>
);

export const Segment: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={G} {...OL} />
    <ellipse cx={x} cy={y + r * 0.38} rx={r * 0.68} ry={r * 0.38} fill={GL} opacity={0.75} />
    <circle cx={x - r * 0.15} cy={y - r * 0.45} r={r * 0.13} fill={GD} />
  </g>
);

// 一般姿勢：面向左，原點在頭的正下方地面
export const Worm: React.FC<{ f: number; walk: number; eyes: Eyes; mouth: Mouth; wheels?: number; headDY?: number; sx?: number; sy?: number; lick?: number }> = ({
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
export const Bloated: React.FC<{ R: number; f: number; eyes: Eyes; mouth: Mouth; sq: number }> = ({ R, f, eyes, mouth, sq }) => (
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
export const OnBack: React.FC<{ R: number; f: number; land: number; rub: number; mouth: Mouth }> = ({ R, f, land, rub, mouth }) => {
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

