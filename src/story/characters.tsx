// 角色：全部面向右邊，原點在腳底中央
export type Anim = { phase: number; moving: number; frame: number; flying?: number };

const blinkOf = (frame: number, offset = 0) => {
  const t = (frame + offset) % 100;
  return t > 90 && t < 96 ? 0.1 : 1;
};

export const Bear: React.FC<Anim> = ({ phase, moving, frame }) => {
  const swing = Math.sin(phase) * 28 * moving;
  const bob = -Math.abs(Math.sin(phase)) * 10 * moving;
  const headTilt = Math.sin(phase * 2) * 2.5 * moving;
  const blink = blinkOf(frame);
  const fur = "#8B5A2B";
  const furDark = "#6B4220";
  const light = "#D9A066";
  const leg = (x: number, angle: number, color: string) => (
    <g transform={`rotate(${angle} ${x} 200)`}>
      <rect x={x - 26} y={185} width={52} height={110} rx={26} fill={color} />
      <ellipse cx={x + 6} cy={290} rx={30} ry={14} fill={furDark} />
    </g>
  );
  return (
    <g transform={`translate(-210 ${-304 + bob})`}>
      {leg(120, -swing, furDark)}
      {leg(270, swing, furDark)}
      <circle cx={62} cy={158} r={20} fill={fur} />
      <ellipse cx={180} cy={180} rx={125} ry={82} fill={fur} />
      <ellipse cx={195} cy={212} rx={75} ry={38} fill={light} opacity={0.6} />
      {/* 書包 */}
      <rect x={130} y={95} width={90} height={80} rx={18} fill="#E8483B" />
      <rect x={145} y={118} width={60} height={30} rx={8} fill="#F47A6E" />
      {leg(100, swing, fur)}
      {leg(250, -swing, fur)}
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
