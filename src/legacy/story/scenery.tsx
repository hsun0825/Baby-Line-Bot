const FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "WenQuanYi Zen Hei", sans-serif';

export const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.95}>
    <ellipse cx={0} cy={20} rx={110} ry={40} fill="white" />
    <circle cx={-40} cy={0} r={45} fill="white" />
    <circle cx={25} cy={-15} r={60} fill="white" />
    <circle cx={75} cy={10} r={40} fill="white" />
  </g>
);

export const Tree: React.FC<{ x: number; y: number; s: number; kind: number; dark: boolean }> = ({ x, y, s, kind, dark }) => {
  const leaf = dark ? ["#3E7A4E", "#4A8C5B", "#56996A"] : ["#2E7D46", "#3B9454", "#4CAF63"];
  const trunk = dark ? "#5C4330" : "#7A5230";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-18} y={-120} width={36} height={130} rx={8} fill={trunk} />
      {kind < 0.5 ? (
        <>
          <polygon points="0,-420 -110,-230 110,-230" fill={leaf[2]} />
          <polygon points="0,-340 -140,-140 140,-140" fill={leaf[1]} />
          <polygon points="0,-250 -170,-60 170,-60" fill={leaf[0]} />
        </>
      ) : (
        <>
          <circle cx={-60} cy={-170} r={90} fill={leaf[0]} />
          <circle cx={60} cy={-180} r={95} fill={leaf[1]} />
          <circle cx={0} cy={-270} r={110} fill={leaf[2]} />
        </>
      )}
    </g>
  );
};

// 小熊的家：原點在門的底部中央
export const House: React.FC<{ frame: number; door: number }> = ({ frame, door }) => (
  <g>
    <rect x={80} y={-340} width={50} height={110} fill="#7A4A2A" />
    {[0, 1, 2].map((k) => {
      const t = ((frame + k * 30) % 90) / 90;
      return <circle key={k} cx={105 + t * 40} cy={-350 - t * 130} r={16 + t * 22} fill="white" opacity={(1 - t) * 0.7} />;
    })}
    <rect x={-190} y={-250} width={380} height={250} rx={10} fill="#B5794A" />
    {[1, 2, 3, 4, 5].map((k) => (
      <line key={k} x1={-190} x2={190} y1={-250 + k * 42} y2={-250 + k * 42} stroke="#8E5A33" strokeWidth={4} />
    ))}
    <polygon points="-235,-240 0,-410 235,-240" fill="#C0453A" />
    <polygon points="-235,-240 0,-410 235,-240" fill="none" stroke="#9A3329" strokeWidth={8} strokeLinejoin="round" />
    {/* 門 */}
    <path d="M-55 0 V-120 A55 55 0 0 1 55 -120 V0 Z" fill="#3A2412" />
    <g transform={`translate(-55 0) scale(${door} 1)`}>
      <path d="M0 0 V-120 A55 55 0 0 1 110 -120 V0 Z" fill="#6B4220" />
      <circle cx={88} cy={-70} r={7} fill="#E8C060" />
    </g>
    {/* 窗 */}
    <circle cx={-120} cy={-140} r={42} fill="#FFE08A" stroke="#6B4220" strokeWidth={8} />
    <line x1={-162} x2={-78} y1={-140} y2={-140} stroke="#6B4220" strokeWidth={6} />
    <line x1={-120} x2={-120} y1={-182} y2={-98} stroke="#6B4220" strokeWidth={6} />
    <rect x={95} y={-80} width={80} height={26} rx={6} fill="#8E5A33" />
    {[110, 135, 160].map((x, i) => (
      <circle key={x} cx={x} cy={-90} r={12} fill={["#FF7FA8", "#FFD84D", "#FF7FA8"][i]} />
    ))}
  </g>
);

// 森林學校：原點在大門底部中央
export const School: React.FC<{ frame: number }> = ({ frame }) => {
  const wave = Math.sin(frame / 8) * 10;
  return (
    <g>
      <line x1={340} y1={-360} x2={340} y2={-640} stroke="#777" strokeWidth={8} />
      <path d={`M344 -636 Q400 ${-626 + wave} 450 -610 Q400 ${-596 - wave} 344 -586 Z`} fill="#E8483B" />
      <rect x={-55} y={-610} width={110} height={130} fill="#F6E7C8" />
      <polygon points="-80,-600 0,-690 80,-600" fill="#E2683C" />
      <circle cx={0} cy={-548} r={26} fill="#F2C230" />
      <rect x={-320} y={-370} width={640} height={370} rx={8} fill="#F6E7C8" />
      <polygon points="-370,-360 0,-520 370,-360" fill="#E2683C" />
      <rect x={-175} y={-345} width={350} height={90} rx={18} fill="#8B5A2B" />
      <text x={0} y={-282} textAnchor="middle" fontFamily={FONT} fontSize={60} fontWeight={900} fill="white">
        森林學校
      </text>
      <path d="M-80 0 V-170 A80 50 0 0 1 80 -170 V0 Z" fill="#8B5A2B" />
      <line x1={0} y1={0} x2={0} y2={-215} stroke="#6B4220" strokeWidth={6} />
      {[-250, -160, 160, 250].map((x) => (
        <g key={x}>
          <rect x={x - 38} y={-210} width={76} height={90} rx={10} fill="#BFE6FF" stroke="#8B5A2B" strokeWidth={6} />
          <line x1={x} x2={x} y1={-210} y2={-120} stroke="#8B5A2B" strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

export const Stump: React.FC = () => (
  <g>
    <rect x={-50} y={-60} width={100} height={60} fill="#8B5A2B" />
    <ellipse cx={0} cy={-60} rx={50} ry={14} fill="#C79A6A" />
    <ellipse cx={0} cy={-60} rx={28} ry={7} fill="none" stroke="#A97B4E" strokeWidth={3} />
  </g>
);
