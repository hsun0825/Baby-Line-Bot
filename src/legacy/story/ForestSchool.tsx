// 小熊上學記：小熊從家裡出發，沿路遇到小兔子、小鳥、小松鼠，大家一起走到森林學校
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Bear, Bird, Rabbit, Squirrel, type Anim } from "./characters";
import { Cloud, House, School, Stump, Tree } from "./scenery";

export const STORY_FPS = 30;
const BODY_FRAMES = 60 * STORY_FPS;
const INTRO = 4 * STORY_FPS; // 片頭長度
export const STORY_FRAMES = INTRO + BODY_FRAMES;

const FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "WenQuanYi Zen Hei", sans-serif';
const sec = (s: number) => Math.round(s * STORY_FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ===== 劇本 =====
const BX = 900; // 小熊在畫面上的位置
const PATH_Y = 940; // 小熊腳底
const SPEED = 8; // 走路時每格捲動像素
const MOVES: [number, number][] = [
  [5, 11],
  [17, 23],
  [29, 35],
  [41, 49],
]; // 哪些時段在走路（秒）

const CAPTIONS: [number, number, string][] = [
  [0.3, 5, "小熊住在森林裡，今天要去森林學校上學囉！"],
  [5.2, 11, "走呀走，走呀走～"],
  [11.2, 17, "咦？路上遇到了小兔子！"],
  [17.2, 23, "小兔子跳呀跳，跟著小熊一起走～"],
  [23.2, 29, "樹樁上停著一隻小鳥！"],
  [29.2, 35, "小鳥飛呀飛，大家一起往前走～"],
  [35.2, 41, "小松鼠也跑來了！"],
  [41.2, 49, "好朋友們排成一排，一起去上學！"],
  [49.2, 54, "到了！這裡就是森林學校！"],
  [54.2, 59.5, "有好朋友一起上學，真開心！"],
];

type Friend = {
  id: "rabbit" | "bird" | "squirrel";
  meet: number; // 停下來見面的秒數
  waitY: number;
  slot: { x: number; y: number };
  scale: number;
  stride: number;
  head: number; // 對話框高度（角色本身座標）
  says: string;
  bearSays: string;
};

const FRIENDS: Friend[] = [
  { id: "rabbit", meet: 11, waitY: 915, slot: { x: BX - 300, y: 925 }, scale: 0.62, stride: 150, head: 300, says: "小熊早安！一起去上學吧！", bearSays: "好呀！一起走！" },
  { id: "bird", meet: 23, waitY: 825, slot: { x: BX - 140, y: 700 }, scale: 1, stride: 100, head: 120, says: "啾啾！我也要去！", bearSays: "歡迎歡迎！" },
  { id: "squirrel", meet: 35, waitY: 918, slot: { x: BX - 560, y: 932 }, scale: 0.82, stride: 90, head: 200, says: "等等我～我也要一起去！", bearSays: "太好了！大家一起走！" },
];
// =================

const moveFactor = (f: number) =>
  Math.max(
    0,
    ...MOVES.map(([a, b]) => interpolate(f, [sec(a), sec(a) + 18, sec(b) - 18, sec(b)], [0, 1, 1, 0], clamp)),
  );

// 預先算出每一格的鏡頭位置
const CAM: number[] = [0];
for (let f = 1; f <= BODY_FRAMES; f++) CAM.push(CAM[f - 1] + SPEED * moveFactor(f - 1));
const cam = (f: number) => CAM[Math.max(0, Math.min(BODY_FRAMES, f))];

const HOUSE_X = BX; // 世界座標（鏡頭 0 時門在小熊位置）
const SCHOOL_X = cam(sec(49)) + 1500;
const STUMP_X = cam(sec(23)) + BX + 330;

const ease = Easing.inOut(Easing.cubic);
const TILE = 2520;
const wrap = (x: number) => (((x % TILE) + TILE) % TILE) - 300;

type Pose = { x: number; y: number; s: number; flip: number; anim: Anim; opacity: number };

const celebrate = (f: number, i: number) => {
  const t = f - sec(51) - i * 6;
  if (t < 0 || t > sec(4.5)) return 0;
  return -Math.abs(Math.sin((t / 18) * Math.PI)) * 45;
};

const bearPose = (f: number): Pose => {
  const emerge = interpolate(f, [sec(1.5), sec(3.2)], [0, 1], { ...clamp, easing: ease });
  let extra = celebrate(f, 0);
  for (const fr of FRIENDS) {
    const t = f - sec(fr.meet) - 85;
    if (t >= 0 && t < 18) extra -= Math.sin((t / 18) * Math.PI) * 30;
  }
  const emerging = f >= sec(1.5) && f < sec(3.2);
  return {
    x: BX,
    y: interpolate(emerge, [0, 1], [862, PATH_Y]) + extra,
    s: interpolate(emerge, [0, 1], [0.42, 0.72]),
    flip: 1,
    opacity: interpolate(f, [sec(1.4), sec(1.8)], [0, 1], clamp),
    anim: {
      frame: f,
      moving: emerging ? 1 : moveFactor(f),
      phase: emerging ? ((f - sec(1.5)) / 22) * Math.PI * 2 : (cam(f) / 140) * Math.PI * 2,
    },
  };
};

const friendPose = (f: number, fr: Friend): Pose => {
  const s0 = sec(fr.meet);
  const joinS = s0 + sec(3.3);
  const joinE = joinS + 70;
  const waitX = BX + 330;
  const worldX = cam(s0) + waitX;
  const flies = fr.id === "bird" ? 1 : 0;
  let x: number, y: number, flip: number, moving: number, phase: number, flying: number;
  if (f < joinS) {
    x = worldX - cam(f);
    y = fr.waitY;
    flip = -1;
    moving = 0;
    phase = 0;
    flying = 0;
  } else if (f < joinE) {
    const t = ease((f - joinS) / (joinE - joinS));
    x = interpolate(t, [0, 1], [waitX, fr.slot.x]);
    y = interpolate(t, [0, 1], [fr.waitY, fr.slot.y]) - (flies ? Math.sin(t * Math.PI) * 120 : 0);
    flip = -1;
    moving = 1;
    phase = (Math.abs(x - waitX) / fr.stride) * Math.PI * 2;
    flying = flies;
  } else {
    x = fr.slot.x;
    y = fr.slot.y;
    flip = 1;
    moving = moveFactor(f);
    phase = ((cam(f) - cam(joinE)) / fr.stride) * Math.PI * 2;
    flying = flies;
  }
  // 見面時開心跳兩下
  const g = f - s0 - 20;
  const greet = g >= 0 && g < 60 && !flies ? -Math.abs(Math.sin((g / 30) * Math.PI)) * 35 : 0;
  const idx = FRIENDS.indexOf(fr) + 1;
  return {
    x,
    y: y + greet + (flies ? 0 : celebrate(f, idx)),
    s: fr.scale,
    flip,
    opacity: 1,
    anim: { frame: f, moving, phase, flying },
  };
};

const Character: React.FC<{ id: string; pose: Pose; shadow: number }> = ({ id, pose, shadow }) => {
  const C = { bear: Bear, rabbit: Rabbit, bird: Bird, squirrel: Squirrel }[id]!;
  return (
    <g opacity={pose.opacity}>
      {shadow > 0 && <ellipse cx={pose.x} cy={pose.y + 4} rx={shadow * pose.s} ry={14 * pose.s} fill="rgba(0,0,0,0.18)" />}
      <g transform={`translate(${pose.x} ${pose.y}) scale(${pose.flip * pose.s} ${pose.s})`}>
        <C {...pose.anim} />
      </g>
    </g>
  );
};

const Bubble: React.FC<{ x: number; y: number; text: string; opacity: number }> = ({ x, y, text, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -100%) scale(${0.8 + 0.2 * opacity})`,
      opacity,
      background: "white",
      borderRadius: 30,
      padding: "18px 32px",
      fontFamily: FONT,
      fontSize: 44,
      fontWeight: 700,
      color: "#4A3020",
      whiteSpace: "nowrap",
      boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
    }}
  >
    {text}
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: -18,
        marginLeft: -18,
        borderLeft: "18px solid transparent",
        borderRight: "18px solid transparent",
        borderTop: "20px solid white",
      }}
    />
  </div>
);

const fadeWin = (f: number, a: number, b: number) =>
  interpolate(f, [a, a + 8, b - 8, b], [0, 1, 1, 0], clamp);

const StoryBody: React.FC = () => {
  const f = useCurrentFrame();
  const c = cam(f);

  const clouds = [0, 1, 2, 3].map((i) => ({
    x: wrap(random(`c${i}`) * TILE - c * 0.08 - f * 0.3),
    y: 120 + random(`cy${i}`) * 160,
    s: 0.7 + random(`cs${i}`) * 0.6,
  }));
  const back = Array.from({ length: 16 }, (_, i) => ({
    x: wrap((i / 16) * TILE + random(`bt${i}`) * 80 - c * 0.35),
    s: 0.55 + random(`bts${i}`) * 0.2,
    kind: random(`btk${i}`),
  }));
  const mid = Array.from({ length: 9 }, (_, i) => ({
    x: wrap((i / 9) * TILE + random(`mt${i}`) * 120 - c * 0.65),
    s: 0.9 + random(`mts${i}`) * 0.3,
    kind: random(`mtk${i}`),
  }));
  const pebbles = Array.from({ length: 30 }, (_, i) => ({
    x: wrap(random(`p${i}`) * TILE - c),
    y: 880 + random(`py${i}`) * 80,
    r: 4 + random(`pr${i}`) * 6,
  }));
  const bushes = Array.from({ length: 7 }, (_, i) => ({
    x: wrap((i / 7) * TILE + random(`b${i}`) * 150 - c * 1.5),
    s: 0.8 + random(`bs${i}`) * 0.5,
  }));

  const door = interpolate(f, [sec(1), sec(1.5), sec(3.6), sec(4.2)], [1, 0.15, 0.15, 1], clamp);

  const poses: { id: string; pose: Pose; shadow: number }[] = [
    { id: "bear", pose: bearPose(f), shadow: 95 },
    ...FRIENDS.map((fr) => ({ id: fr.id, pose: friendPose(f, fr), shadow: fr.id === "bird" ? 0 : 75 })),
  ].sort((a, b) => a.pose.y - b.pose.y);

  const bubbles: { x: number; y: number; text: string; o: number }[] = [];
  const bear = bearPose(f);
  for (const fr of FRIENDS) {
    const s0 = sec(fr.meet);
    const p = friendPose(f, fr);
    const o1 = fadeWin(f, s0 + 15, s0 + 95);
    if (o1 > 0) bubbles.push({ x: p.x, y: p.y - fr.head * p.s - 20, text: fr.says, o: o1 });
    const o2 = fadeWin(f, s0 + 95, s0 + 170);
    if (o2 > 0) bubbles.push({ x: bear.x + 40, y: bear.y - 390 * bear.s - 20, text: fr.bearSays, o: o2 });
  }

  const caption = CAPTIONS.find(([a, b]) => f >= sec(a) && f < sec(b));
  const capO = caption ? fadeWin(f, sec(caption[0]), sec(caption[1])) : 0;
  const endFade = interpolate(f, [BODY_FRAMES - 30, BODY_FRAMES], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8FD3FF, #E6F7FF 70%)" }}>
      <Audio src={staticFile("walk-song.wav")} volume={0.6} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <circle cx={1620} cy={170} r={140} fill="#FFF3B0" opacity={0.5} />
        <circle cx={1620} cy={170} r={90} fill="#FFE070" />
        {clouds.map((cl, i) => (
          <Cloud key={i} {...cl} />
        ))}
        <g transform={`translate(${-((c * 0.15) % 960)} 0)`}>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={i * 960 + 300} cy={800} rx={620} ry={330} fill="#A9D8A0" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={`b${i}`} cx={i * 960 + 780} cy={820} rx={520} ry={260} fill="#95CC8E" />
          ))}
        </g>
        {back.map((t, i) => (
          <Tree key={i} x={t.x} y={810} s={t.s} kind={t.kind} dark />
        ))}
        <rect x={0} y={800} width={1920} height={280} fill="#7CC46A" />
        {mid.map((t, i) => (
          <Tree key={i} x={t.x} y={850} s={t.s} kind={t.kind} dark={false} />
        ))}
        <g transform={`translate(${HOUSE_X - c} 868)`}>
          <House frame={f} door={door} />
        </g>
        <g transform={`translate(${SCHOOL_X - c} 868)`}>
          <School frame={f} />
        </g>
        <rect x={0} y={870} width={1920} height={100} fill="#E2C095" />
        <rect x={0} y={870} width={1920} height={8} fill="#CFA978" />
        {pebbles.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 1.4} ry={p.r} fill="#B89068" />
        ))}
        <g transform={`translate(${STUMP_X - c} 885)`}>
          <Stump />
        </g>
        {poses.map((p) => (
          <Character key={p.id} {...p} />
        ))}
        {bushes.map((b, i) => (
          <g key={i} transform={`translate(${b.x} 1090) scale(${b.s})`}>
            <circle cx={-70} cy={-40} r={70} fill="#2F8A45" />
            <circle cx={40} cy={-60} r={90} fill="#3A9C52" />
            <circle cx={140} cy={-30} r={60} fill="#2F8A45" />
            <circle cx={20} cy={-110} r={10} fill="#FF7FA8" />
            <circle cx={90} cy={-80} r={10} fill="#FFD84D" />
          </g>
        ))}
      </svg>

      {bubbles.map((b, i) => (
        <Bubble key={i} x={b.x} y={b.y} text={b.text} opacity={b.o} />
      ))}

      {caption && (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 50 }}>
          <div
            style={{
              opacity: capO,
              transform: `translateY(${(1 - capO) * -20}px)`,
              background: "rgba(255,255,255,0.92)",
              borderRadius: 40,
              padding: "22px 50px",
              fontFamily: FONT,
              fontSize: 58,
              fontWeight: 900,
              color: "#6B4220",
              boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
            }}
          >
            {caption[2]}
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "black", opacity: endFade }} />
    </AbsoluteFill>
  );
};

// 片頭 / 縮圖：使用角色設定圖 public/bear-hero.jpg
export const TitleCard: React.FC<{ zoom?: boolean }> = ({ zoom = true }) => {
  const f = useCurrentFrame();
  const z = zoom ? interpolate(f, [0, INTRO], [1, 1.08]) : 1;
  const t = zoom ? interpolate(f, [10, 35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) }) : 1;
  return (
    <AbsoluteFill style={{ background: "#2A1A10", overflow: "hidden" }}>
      <Img
        src={staticFile("bear-hero.jpg")}
        style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.7)", transform: "scale(1.2)" }}
      />
      <Img
        src={staticFile("bear-hero.jpg")}
        style={{ position: "absolute", right: 0, height: "100%", aspectRatio: "1 / 1", transform: `scale(${z})`, transformOrigin: "60% 35%", maskImage: "linear-gradient(to right, transparent, black 25%)" }}
      />
      <AbsoluteFill style={{ justifyContent: "center", paddingLeft: "7%" }}>
        <div style={{ transform: `scale(${t})`, transformOrigin: "left center", opacity: Math.min(1, t * 1.5), fontFamily: FONT }}>
          <div style={{ fontSize: "11vw", fontWeight: 900, color: "white", lineHeight: 1.1, WebkitTextStroke: "0.9vw #6B4220", paintOrder: "stroke fill", filter: "drop-shadow(0 1vw 1.5vw rgba(0,0,0,0.4))" }}>
            小熊
            <br />
            上學記
          </div>
          <div style={{ marginTop: "2vw", display: "inline-block", background: "#B8323A", color: "white", fontSize: "3.2vw", fontWeight: 900, padding: "0.8vw 2.4vw", borderRadius: "3vw" }}>
            和森林好朋友一起出發！
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ForestSchool: React.FC = () => {
  const f = useCurrentFrame();
  const introOut = interpolate(f, [INTRO - 15, INTRO + 5], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Sequence from={INTRO - 15}>
        <StoryBody />
      </Sequence>
      {introOut > 0 && (
        <AbsoluteFill style={{ opacity: introOut }}>
          <TitleCard />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
