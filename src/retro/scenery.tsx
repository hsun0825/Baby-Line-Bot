// 水彩背景、片頭字卡、對話框、字幕、道具
import { interpolate, random } from "remotion";
import { FONT, INK, OL } from "./palette";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Background: React.FC<{ kind: string; ground: number }> = ({ kind, ground }) => {
  const night = kind === "night";
  const sky = night ? ["#2B3550", "#4A4C6A"] : ["#F5E7C9", "#EBD3A2"];
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect x={-20} y={-20} width={1960} height={1120} fill="url(#sky)" />
      {kind !== "paper" && (
        <g filter="url(#wc)">
          {night && <circle cx={1560} cy={200} r={90} fill="#F4E6B8" />}
          {night &&
            Array.from({ length: 40 }, (_, i) => (
              <circle key={`st${i}`} cx={random(`nx${i}`) * 1920} cy={random(`ny${i}`) * 500} r={2 + random(`nr${i}`) * 3} fill="#F4E6B8" opacity={0.8} />
            ))}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={i * 620 - 60} cy={ground - 40} rx={520} ry={kind === "meadow" ? 330 : 260} fill={night ? "#3E4A52" : "#C7CC9A"} opacity={0.75} />
          ))}
          {(kind === "forest" || night) && (
            <>
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} cx={i * 150 + random(`ft${i}`) * 80} cy={ground - 200 - random(`fty${i}`) * 120} r={70 + random(`ftr${i}`) * 50} fill={night ? "#34404A" : "#A9B784"} opacity={0.45} />
              ))}
              {[130, 430, 1010, 1440, 1790].map((x, i) => (
                <polygon key={x} points={`${x - 20},40 ${x + 20},40 ${x + 32},${ground} ${x - 30},${ground}`} fill={night ? "#2E2A2A" : i % 2 ? "#8E6C4A" : "#7F5F42"} opacity={0.9} />
              ))}
              {Array.from({ length: 16 }, (_, i) => (
                <circle key={`c${i}`} cx={i * 128 - 40} cy={60 + (i % 3) * 40} r={130 + (i % 4) * 18} fill={night ? ["#263238", "#2F3D3A", "#34453F"][i % 3] : ["#8FA662", "#7D9653", "#A3B672"][i % 3]} opacity={0.72} />
              ))}
            </>
          )}
          {kind === "meadow" &&
            [220, 1650].map((x) => (
              <g key={x}>
                <polygon points={`${x - 18},${ground - 300} ${x + 18},${ground - 300} ${x + 26},${ground} ${x - 26},${ground}`} fill="#7F5F42" />
                <circle cx={x} cy={ground - 360} r={150} fill="#8FA662" opacity={0.8} />
                <circle cx={x - 90} cy={ground - 300} r={100} fill="#7D9653" opacity={0.8} />
                <circle cx={x + 90} cy={ground - 310} r={110} fill="#A3B672" opacity={0.8} />
              </g>
            ))}
          <rect x={-20} y={ground - 6} width={1960} height={320} fill={night ? "#59584F" : "#D9B87E"} />
          <rect x={-20} y={ground - 6} width={1960} height={26} fill={night ? "#46453F" : "#BE9A5E"} opacity={0.6} />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={`g${i}`} cx={i * 170 + random(`gx${i}`) * 60} cy={ground + 120 + random(`gy${i}`) * 140} rx={140} ry={30} fill={night ? "#4C4B44" : "#C9A56B"} opacity={0.35} />
          ))}
        </g>
      )}
      {kind !== "paper" &&
        Array.from({ length: 80 }, (_, i) => (
          <path key={i} d={`M${i * 24 + (i % 4) * 4} ${ground + 2} q-2 -14 -8 -18 M${i * 24 + 6} ${ground + 2} q2 -16 8 -20`} stroke={night ? "#3F5236" : "#6F8A43"} strokeWidth={3} fill="none" opacity={0.75} />
        ))}
      {kind === "paper" && <line x1={0} x2={1920} y1={ground} y2={ground} stroke={INK} strokeWidth={5} />}
    </g>
  );
};

export const FilmDefs: React.FC<{ f: number; boil: boolean }> = ({ f, boil }) => (
  <defs>
    <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves={3} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={26} />
      <feGaussianBlur stdDeviation={1.2} />
    </filter>
    <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={boil ? Math.floor(f / 3) % 4 : 0} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={boil ? 4.5 : 0} />
    </filter>
    <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={4} result="d" />
      <feFlood floodColor={INK} />
      <feComposite in2="d" operator="in" result="o" />
      <feMerge>
        <feMergeNode in="o" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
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
  </defs>
);

export const FilmOverlay: React.FC<{ f: number; grain: number; sepia: number; scratches: boolean; iris: number | null; irisAt: { x: number; y: number } }> = ({ f, grain, sepia, scratches, iris, irisAt }) => {
  const k = Math.floor(f / 2);
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
      <FilmDefs f={f} boil={false} />
      <defs>
        <mask id="irisMask">
          <rect width={1920} height={1080} fill="white" />
          <circle cx={irisAt.x} cy={irisAt.y} r={iris ?? 0} fill="black" />
        </mask>
      </defs>
      <rect width={1920} height={1080} filter="url(#paper)" opacity={0.6} />
      <rect width={1920} height={1080} fill="#C99A55" opacity={sepia} style={{ mixBlendMode: "multiply" }} />
      <rect width={1920} height={1080} filter="url(#grain)" opacity={grain} />
      {scratches && random(`sc${k}`) > 0.75 && (
        <line x1={random(`sx${k}`) * 1920} y1={0} x2={random(`sx${k}`) * 1920 + 6} y2={1080} stroke="#3A2A18" strokeWidth={1.5} opacity={0.35} />
      )}
      {scratches &&
        Array.from({ length: 4 }, (_, i) => (
          <circle key={i} cx={random(`dx${f}-${i}`) * 1920} cy={random(`dy${f}-${i}`) * 1080} r={1 + random(`dr${f}-${i}`) * 2.5} fill="#2A1A08" opacity={0.4} />
        ))}
      <rect width={1920} height={1080} fill="black" opacity={random(`fk${f}`) * 0.04} />
      <rect width={1920} height={1080} fill="url(#vig)" />
      {iris !== null && <rect width={1920} height={1080} fill="black" mask="url(#irisMask)" />}
    </svg>
  );
};

// 1940 年代風格片頭字卡
export const TitleCard: React.FC<{ f: number; len: number; title: string; subtitle: string }> = ({ f, len, title, subtitle }) => {
  const o = interpolate(f, [len - 12, len], [1, 0], clamp);
  const pop = interpolate(f, [4, 18], [0.6, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) * Math.cos(t * 6) });
  return (
    <svg width={1920} height={1080} viewBox="-960 -540 1920 1080" style={{ position: "absolute", opacity: o }}>
      <rect x={-960} y={-540} width={1920} height={1080} fill="#3A2412" />
      <g transform={`rotate(${f * 0.4})`}>
        {Array.from({ length: 24 }, (_, i) => (
          <polygon key={i} points="0,0 -90,-1300 90,-1300" fill="#5A3A1E" transform={`rotate(${i * 15})`} opacity={i % 2 ? 1 : 0} />
        ))}
      </g>
      <rect x={-760} y={-400} width={1520} height={800} rx={60} fill="none" stroke="#F3E2AE" strokeWidth={10} />
      <rect x={-735} y={-375} width={1470} height={750} rx={45} fill="none" stroke="#F3E2AE" strokeWidth={4} />
      {[-1, 1].map((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={sx * 700} cy={sy * 340} r={18} fill="#C8402A" stroke="#F3E2AE" strokeWidth={5} />))}
      <g transform={`scale(${pop})`}>
        <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={170} fontWeight={900} fill="#F3E2AE" stroke={INK} strokeWidth={16} paintOrder="stroke">
          {title}
        </text>
        {subtitle && (
          <text x={0} y={150} textAnchor="middle" fontFamily={FONT} fontSize={64} fontWeight={700} fill="#E9C863">
            {subtitle}
          </text>
        )}
      </g>
    </svg>
  );
};

export const Bubble: React.FC<{ x: number; y: number; text: string; o: number }> = ({ x, y, text, o }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.7 + 0.3 * o})`, transformOrigin: "50% 100%", opacity: o,
      background: "#FBF3DC", border: `6px solid ${INK}`, borderRadius: 40, padding: "16px 34px", fontFamily: FONT, fontSize: 48,
      fontWeight: 900, color: INK, whiteSpace: "nowrap",
    }}
  >
    {text}
    <div style={{ position: "absolute", left: "50%", bottom: -30, marginLeft: -16, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: `30px solid ${INK}` }} />
    <div style={{ position: "absolute", left: "50%", bottom: -19, marginLeft: -10, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: "20px solid #FBF3DC" }} />
  </div>
);

export const Caption: React.FC<{ text: string; o: number }> = ({ text, o }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ background: "#2A1A0E", color: "#F3E2AE", border: "5px solid #F3E2AE", outline: `4px solid #2A1A0E`, borderRadius: 20, padding: "14px 44px", fontFamily: FONT, fontSize: 52, fontWeight: 900 }}>
      {text}
    </div>
  </div>
);

export const Stump: React.FC = () => (
  <g>
    <rect x={-60} y={-70} width={120} height={70} fill="#8B5A2B" {...OL} />
    <ellipse cx={0} cy={-70} rx={60} ry={16} fill="#C79A6A" {...OL} />
    <ellipse cx={0} cy={-70} rx={32} ry={8} fill="none" stroke="#A97B4E" strokeWidth={3} />
  </g>
);

export const Flower: React.FC<{ f: number; color: string }> = ({ f, color }) => (
  <g transform={`rotate(${Math.sin(f / 20) * 4} 0 0)`}>
    <path d="M0 0 Q-6 -50 0 -100" stroke="#5E7F35" strokeWidth={6} fill="none" />
    <path d="M0 -40 Q-30 -60 -40 -40 Q-20 -30 0 -40 Z" fill="#7FA548" {...OL} strokeWidth={3} />
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx={0} cy={-130} rx={14} ry={26} fill={color} {...OL} strokeWidth={3} transform={`rotate(${a} 0 -104)`} />
    ))}
    <circle cx={0} cy={-104} r={14} fill="#E9C863" {...OL} strokeWidth={3} />
  </g>
);
