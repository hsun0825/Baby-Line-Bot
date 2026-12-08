// 角色：全部面向右邊，原點在腳底中央
export type Anim = { phase: number; moving: number; frame: number; flying?: number };

const blinkOf = (frame: number, offset = 0) => {
  const t = (frame + offset) % 100;
  return t > 90 && t < 96 ? 0.1 : 1;
};

// 小熊：站立兩腳走路，紅圍巾、綠背心、斜背包（依角色設定圖）
export const Bear: React.FC<Anim> = ({ phase, moving, frame }) => {
  const swing = Math.sin(phase) * 26 * moving;
  const bob = -Math.abs(Math.sin(phase)) * 8 * moving;
  const headTilt = Math.sin(phase * 2) * 2 * moving + Math.sin(frame / 40) * 1.5;
  const scarf = Math.sin(phase) * 6 * moving + Math.sin(frame / 18) * 2;
  const blink = blinkOf(frame);
  const fur = "#A8642F";
  const furDark = "#844C22";
  const cream = "#E6B47E";
  const vest = "#6F8A4C";
  const leather = "#7A4A22";
  const limb = (x: number, y: number, w: number, h: number, angle: number, color: string, paw: string) => (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      <rect x={x - w / 2} y={y - 10} width={w} height={h} rx={w / 2} fill={color} />
      <ellipse cx={x + 4} cy={y + h - 16} rx={w / 2 + 4} ry={w / 2 - 4} fill={paw} />
    </g>
  );
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* 遠側手腳 */}
      {limb(-12, -112, 50, 112, -swing, furDark, furDark)}
      {limb(-5, -205, 36, 92, swing * 0.8, furDark, furDark)}
      {/* 背包（背在後腰） */}
      <line x1={38} y1={-222} x2={-58} y2={-108} stroke={leather} strokeWidth={13} strokeLinecap="round" />
      <g transform={`rotate(${-swing * 0.15} -60 -110)`}>
        <rect x={-108} y={-128} width={66} height={56} rx={12} fill={leather} />
        <path d="M-108 -116 Q-108 -132 -92 -132 H-58 Q-42 -132 -42 -116 V-100 H-108 Z" fill="#8E5A2C" />
        <circle cx={-75} cy={-104} r={6} fill="#C98A4B" />
      </g>
      {/* 身體 */}
      <ellipse cx={0} cy={-150} rx={70} ry={84} fill={fur} />
      <ellipse cx={26} cy={-132} rx={40} ry={56} fill={cream} />
      {/* 背心 */}
      <path d="M-68 -205 Q-80 -130 -58 -84 L12 -84 Q-6 -140 22 -215 Q-25 -240 -68 -205 Z" fill={vest} />
      <path d="M-58 -196 Q-68 -132 -50 -94 M2 -94 Q-12 -140 12 -205" stroke="#C9A26B" strokeWidth={3} strokeDasharray="8 7" fill="none" />
      <circle cx={6} cy={-128} r={9} fill="#B97A45" />
      <line x1={38} y1={-222} x2={-30} y2={-142} stroke={leather} strokeWidth={13} strokeLinecap="round" />
      {/* 近側手腳 */}
      {limb(14, -112, 54, 112, swing, fur, cream)}
      {limb(-4, -205, 38, 94, -swing * 0.8, fur, fur)}
      {/* 圍巾垂下的部分 */}
      <g transform={`rotate(${scarf} 40 -215)`}>
        <rect x={30} y={-222} width={34} height={72} rx={8} fill="#B8323A" />
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} x={32 + k * 7} y={-152} width={4} height={16} fill="#B8323A" />
        ))}
        <path d="M47 -178 q-11 -9 0 -24 q11 15 0 24 Z M47 -178 v7" fill="#F0B04A" stroke="#F0B04A" strokeWidth={2} />
      </g>
      {/* 頭 */}
      <g transform={`rotate(${headTilt} 20 -240)`}>
        <circle cx={-18} cy={-352} r={28} fill={fur} />
        <circle cx={-18} cy={-352} r={15} fill="#C98A55" />
        <circle cx={58} cy={-362} r={28} fill={fur} />
        <circle cx={58} cy={-362} r={15} fill="#C98A55" />
        <circle cx={28} cy={-292} r={80} fill={fur} />
        <path d="M12 -368 q4 -22 14 -6 q6 -20 14 0 q8 -14 8 4" fill={fur} stroke={furDark} strokeWidth={3} />
        <ellipse cx={84} cy={-264} rx={38} ry={30} fill={cream} />
        <ellipse cx={112} cy={-280} rx={15} ry={11} fill="#3A2418" />
        <circle cx={108} cy={-284} r={4} fill="white" opacity={0.7} />
        <path d="M78 -258 Q96 -232 116 -256 Z" fill="#7A2E2E" />
        <path d="M88 -248 Q98 -238 108 -248 Z" fill="#F08A8A" />
        <path d="M44 -334 Q60 -346 78 -336" stroke="#5A3418" strokeWidth={6} fill="none" strokeLinecap="round" />
        <g transform={`translate(62 -304) scale(1 ${blink})`}>
          <ellipse rx={19} ry={22} fill="white" />
          <circle cx={4} cy={2} r={14} fill="#6B3A18" />
          <circle cx={5} cy={3} r={8} fill="#1E120A" />
          <circle cx={9} cy={-4} r={5} fill="white" />
        </g>
        <circle cx={46} cy={-262} r={14} fill="#E8737A" opacity={0.4} />
      </g>
      <path d="M-40 -222 Q20 -196 80 -222 Q84 -208 78 -198 Q20 -174 -38 -200 Q-44 -210 -40 -222 Z" fill="#B8323A" />
      <path d="M-30 -206 Q20 -186 72 -206" stroke="#9A2630" strokeWidth={3} fill="none" />
    </g>
  );
};

export const Rabbit: React.FC<Anim> = ({ phase, moving, frame }) => {
  const hop = -Math.abs(Math.sin(phase / 2)) * 45 * moving;
  const ear = Math.sin(frame / 14) * 5;
  const blink = blinkOf(frame, 37);
  const line = { stroke: "#D6D6D6", strokeWidth: 3 };
  return (
    <g transform={`translate(0 ${hop})`}>
      <ellipse cx={-25} cy={-12} rx={45} ry={14} fill="#EDEDED" {...line} />
      <circle cx={-82} cy={-82} r={22} fill="white" {...line} />
      <ellipse cx={-10} cy={-80} rx={80} ry={65} fill="white" {...line} />
      <ellipse cx={52} cy={-14} rx={20} ry={12} fill="#EDEDED" {...line} />
      <g transform={`rotate(${ear} 60 -180)`}>
        <ellipse cx={38} cy={-235} rx={17} ry={60} fill="white" transform="rotate(-14 38 -235)" {...line} />
        <ellipse cx={38} cy={-232} rx={8} ry={44} fill="#FFB3C1" transform="rotate(-14 38 -232)" />
        <ellipse cx={78} cy={-238} rx={17} ry={60} fill="white" transform="rotate(10 78 -238)" {...line} />
        <ellipse cx={78} cy={-235} rx={8} ry={44} fill="#FFB3C1" transform="rotate(10 78 -235)" />
      </g>
      <circle cx={60} cy={-150} r={52} fill="white" {...line} />
      <g transform={`translate(82 -160) scale(1 ${blink})`}>
        <circle r={7} fill="#2B1A10" />
        <circle cx={2} cy={-2} r={2.5} fill="white" />
      </g>
      <ellipse cx={110} cy={-145} rx={7} ry={5} fill="#FF8FA3" />
      <path d="M100 -132 Q106 -126 112 -132" stroke="#2B1A10" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={74} cy={-130} r={10} fill="#FFB3C1" opacity={0.6} />
    </g>
  );
};

export const Squirrel: React.FC<Anim> = ({ phase, moving, frame }) => {
  const bob = -Math.abs(Math.sin(phase)) * 12 * moving;
  const sway = Math.sin(frame / 9) * 8;
  const legA = Math.sin(phase) * 30 * moving;
  const blink = blinkOf(frame, 61);
  const fur = "#C8743A";
  const dark = "#9E5426";
  const cream = "#F2D2A9";
  return (
    <g transform={`translate(0 ${bob})`}>
      <g transform={`rotate(${-20 + sway} -40 -40)`}>
        <ellipse cx={-70} cy={-125} rx={48} ry={95} fill="#B8652F" />
        <ellipse cx={-64} cy={-135} rx={26} ry={68} fill="#D98B4E" />
      </g>
      <ellipse cx={-20} cy={-15} rx={35} ry={14} fill={dark} transform={`rotate(${-legA} -20 -30)`} />
      <ellipse cx={0} cy={-60} rx={50} ry={45} fill={fur} />
      <ellipse cx={18} cy={-55} rx={26} ry={32} fill={cream} />
      <ellipse cx={40} cy={-12} rx={15} ry={10} fill={dark} transform={`rotate(${legA} 30 -30)`} />
      <polygon points="28,-140 20,-182 50,-150" fill={fur} />
      <polygon points="32,-146 27,-170 44,-150" fill={cream} />
      <circle cx={45} cy={-112} r={38} fill={fur} />
      <ellipse cx={78} cy={-104} rx={17} ry={13} fill={cream} />
      <circle cx={93} cy={-108} r={5} fill="#2B1A10" />
      <g transform={`translate(60 -120) scale(1 ${blink})`}>
        <circle r={6} fill="#2B1A10" />
        <circle cx={2} cy={-2} r={2} fill="white" />
      </g>
      <circle cx={56} cy={-96} r={8} fill="#FF8A8A" opacity={0.45} />
    </g>
  );
};

export const Bird: React.FC<Anim> = ({ frame, flying = 0 }) => {
  const flap = flying > 0.5 ? Math.sin(frame * 0.9) * 45 - 10 : 12;
  const bob = Math.sin(frame / 12) * 10 * flying;
  const blink = blinkOf(frame, 13);
  return (
    <g transform={`translate(0 ${bob})`}>
      {flying < 0.5 && (
        <g stroke="#E0902A" strokeWidth={4} strokeLinecap="round">
          <line x1={-6} y1={-14} x2={-6} y2={0} />
          <line x1={8} y1={-14} x2={8} y2={0} />
        </g>
      )}
      <polygon points="-36,-50 -74,-64 -70,-34" fill="#2F7FC8" />
      <ellipse cx={0} cy={-45} rx={42} ry={34} fill="#4AA3F0" />
      <ellipse cx={8} cy={-35} rx={26} ry={20} fill="#DFF1FF" />
      <circle cx={32} cy={-80} r={26} fill="#4AA3F0" />
      <g transform={`translate(40 -85) scale(1 ${blink})`}>
        <circle r={5} fill="#2B1A10" />
        <circle cx={1.5} cy={-1.5} r={1.8} fill="white" />
      </g>
      <polygon points="55,-86 76,-78 55,-71" fill="#FFA62B" />
      <circle cx={38} cy={-70} r={6} fill="#FF9AA8" opacity={0.7} />
      <ellipse cx={-6} cy={-52} rx={32} ry={15} fill="#2F7FC8" transform={`rotate(${flap} 8 -56)`} />
    </g>
  );
};
