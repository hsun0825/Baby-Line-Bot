// 依劇本（stories/*.yaml 轉出的 JSON）播放整支影片
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Bear, Bird, Rabbit, Squirrel } from "./animals";
import { Apple, Crumbs, tornadoIntensity } from "./apple";
import { Bloated, Head, OnBack, Worm } from "./caterpillar";
import { actorState, appleEaten, type State } from "./engine";
import { INK } from "./palette";
import { Background, Bubble, Caption, FilmDefs, FilmOverlay, Flower, Stump, TitleCard } from "./scenery";
import type { ActorDef, Story } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ANIMAL = { bear: [Bear, 0.72, 400], rabbit: [Rabbit, 0.62, 300], squirrel: [Squirrel, 0.82, 210], bird: [Bird, 1, 120] } as const;

// 對話框要放在多高（從腳底往上）
const headTop = (a: ActorDef, st: State) => {
  if (a.type === "caterpillar") return st.pose === "bloated" ? st.R * 2 + 40 : st.pose === "onback" ? 330 : 230 * a.scale;
  if (a.type in ANIMAL) return ANIMAL[a.type as keyof typeof ANIMAL][2] * ANIMAL[a.type as keyof typeof ANIMAL][1] * a.scale + 20;
  return { apple: 580, stump: 100, flower: 160 }[a.type as "apple"] ?? 200;
};

const Caterpillar: React.FC<{ a: ActorDef; st: State; f: number }> = ({ a, st, f }) => {
  const flip = -st.facing; // 原圖面向左
  const out: React.ReactNode[] = [];
  if (!st.hidden && st.pose === "normal") {
    out.push(
      <g key="n" transform={`translate(${st.x + st.shakeX} ${a.y + st.lift}) scale(${1.35 * a.scale * flip} ${1.35 * a.scale})`}>
        {st.speed && (
          <g opacity={0.6}>
            {[0, 1, 2].map((k) => (
              <line key={k} x1={180 + k * 30} y1={-40 - k * 30} x2={330 + k * 50} y2={-40 - k * 30} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            ))}
          </g>
        )}
        {st.dust &&
          [0, 1, 2].map((k) => {
            const t = ((f + k * 5) % 15) / 15;
            return <circle key={k} cx={260 + t * 80} cy={-14 - t * 20} r={10 + t * 16} fill="#E8D7B0" stroke={INK} strokeWidth={3} opacity={1 - t} />;
          })}
        <Worm f={f} walk={st.walk} eyes={st.eyes} mouth={st.mouth} wheels={st.wheels} headDY={st.headDY} sx={st.sx} sy={st.sy} lick={st.lick} />
        {st.shock && (
          <g stroke={INK} strokeWidth={5} strokeLinecap="round">
            <line x1={-70} y1={-170} x2={-95} y2={-200} />
            <line x1={-20} y1={-200} x2={-22} y2={-238} />
            <line x1={40} y1={-185} x2={62} y2={-215} />
          </g>
        )}
      </g>,
    );
  }
  if (st.pose === "bloated") {
    const rolling = st.rollLift > 0;
    out.push(
      <g key="b" transform={`translate(${st.x} ${a.y - st.R - st.rollLift}) rotate(${st.angle} 0 ${rolling ? 0 : st.R})`}>
        <g transform={`scale(${flip} 1)`}>
          <Bloated R={st.R} f={f} eyes={st.eyes} mouth={st.mouth} sq={st.sq} />
        </g>
      </g>,
    );
  }
  if (st.pose === "onback") {
    const land = f - st.landAt;
    const headX = st.x + flip * (st.R * 1.14 + 44);
    out.push(
      <g key="o" transform={`translate(${st.x} ${a.y}) scale(${flip} 1)`}>
        <OnBack R={st.R} f={f} land={land} rub={st.rub ? 1 : 0} mouth={st.burpT >= 0 && st.burpT < 14 ? "o" : "bliss"} />
      </g>,
    );
    if (land < 16)
      [-1, 1].forEach((d) =>
        [0, 1, 2].forEach((k) => {
          const t = land / 16;
          out.push(<circle key={`ld${d}${k}`} cx={st.x + d * (170 + t * 120 + k * 30)} cy={a.y - 12 - k * 14 - t * 20} r={16 + t * 14} fill="#E8D7B0" stroke={INK} strokeWidth={3} opacity={1 - t} />);
        }),
      );
    if (land < 40 && !st.rub)
      [0, 1, 2].forEach((k) => {
        const ang = f / 6 + (k * Math.PI * 2) / 3;
        out.push(
          <path key={`star${k}`} transform={`translate(${headX + Math.cos(ang) * 70} ${a.y - 200 + Math.sin(ang) * 18})`} d="M0 -12 L3.5 -4 L12 -4 L5 2 L8 11 L0 5 L-8 11 L-5 2 L-12 -4 L-3.5 -4 Z" fill="#F2C230" stroke={INK} strokeWidth={2.5} />,
        );
      });
    if (st.burpT >= 4 && st.burpT < 34) {
      const t = (st.burpT - 4) / 30;
      const cx = headX + flip * 30 + t * 40 * flip;
      const cy = a.y - 40 - t * 150;
      out.push(
        st.burpT > 28 ? (
          <g key="burp" stroke={INK} strokeWidth={4} strokeLinecap="round">
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const an = (k / 6) * Math.PI * 2;
              return <line key={k} x1={cx + Math.cos(an) * 14} y1={cy + Math.sin(an) * 14} x2={cx + Math.cos(an) * 28} y2={cy + Math.sin(an) * 28} />;
            })}
          </g>
        ) : (
          <g key="burp">
            <circle cx={cx} cy={cy} r={10 + t * 16} fill="#EAF4F7" fillOpacity={0.6} stroke={INK} strokeWidth={3} />
            <circle cx={cx - 5} cy={cy - 6} r={3 + t * 3} fill="white" />
          </g>
        ),
      );
    }
  }
  if (f >= st.popAt && f < st.popAt + 12)
    [0, 1, 2, 3, 4].forEach((k) => {
      const t = (f - st.popAt) / 12;
      const an = (k / 5) * Math.PI * 2;
      out.push(<circle key={`pop${k}`} cx={st.x + Math.cos(an) * (40 + t * 90)} cy={a.y - 60 + Math.sin(an) * (30 + t * 60)} r={22 * (1 - t) + 6} fill="#F4E9CF" stroke={INK} strokeWidth={3} opacity={1 - t} />);
    });
  return <g opacity={st.opacity}>{out}</g>;
};

const ActorView: React.FC<{ a: ActorDef; st: State; f: number }> = ({ a, st, f }) => {
  if (a.type === "caterpillar") return <Caterpillar a={a} st={st} f={f} />;
  if (a.type === "apple") {
    const e = appleEaten(a, f);
    const tor = a.eatenBy ? tornadoIntensity(f, a.eatenBy.s, a.eatenBy.d) : 0;
    return (
      <g opacity={st.opacity} transform={`translate(${st.x + st.shakeX} ${a.y + st.lift}) scale(${a.scale})`}>
        <Apple e={e} f={f} tornado={tor} spinFrames={a.eatenBy ? f - a.eatenBy.s + 12 : 0} />
      </g>
    );
  }
  if (a.type === "stump" || a.type === "flower")
    return (
      <g opacity={st.opacity} transform={`translate(${st.x + st.shakeX} ${a.y + st.lift}) scale(${a.scale})`}>
        {a.type === "stump" ? <Stump /> : <Flower f={f} color={a.color ?? "#E77A9A"} />}
      </g>
    );
  const [C, base] = ANIMAL[a.type as keyof typeof ANIMAL];
  const s = base * a.scale;
  const phase = (f / 22) * Math.PI * 2;
  return (
    <g opacity={st.opacity}>
      {a.type !== "bird" && <ellipse cx={st.x} cy={a.y + 4} rx={80 * s} ry={12 * s} fill="rgba(60,40,20,0.2)" />}
      <g filter="url(#ink)" transform={`translate(${st.x + st.shakeX} ${a.y + st.lift}) scale(${st.facing * s} ${s})`}>
        <C phase={phase} moving={st.walk} frame={f} flying={st.flying} />
      </g>
    </g>
  );
};

export const StoryPlayer: React.FC<{ story: Story }> = ({ story }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 2);
  const weave = { x: (random(`wx${k}`) - 0.5) * 3, y: (random(`wy${k}`) - 0.5) * 2 };
  const states = story.actors.map((a) => ({ a, st: actorState(a, f) }));
  const sorted = [...states].sort((p, q) => p.a.y - q.a.y);

  // 圓形開場 / 收場
  const sty = story.style;
  let iris: number | null = null;
  let irisAt = { x: 960, y: 540 };
  if (sty.irisIn && f >= story.intro && f < story.intro + 24) iris = interpolate(f, [story.intro, story.intro + 24], [0, 1400], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (sty.irisOut && f >= story.frames - 30) {
    iris = interpolate(f, [story.frames - 30, story.frames - 3], [1500, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
    const hero = states.find((s) => !["apple", "stump", "flower"].includes(s.a.type) && s.st.opacity > 0.5 && s.st.x > 100 && s.st.x < 1820);
    if (hero) irisAt = { x: hero.st.x, y: hero.a.y - 170 };
  }
  if (sty.irisIn && f >= story.intro - 1 && f < story.intro) iris = 0;

  const cap = story.captions.find((c) => f >= c.s && f < c.e);
  return (
    <AbsoluteFill style={{ background: "#F1E2C2" }}>
      {story.audio && <Audio src={staticFile(story.audio)} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <FilmDefs f={f} boil={sty.boil} />
        <g transform={`translate(${weave.x} ${weave.y})`}>
          <Background kind={story.background} ground={story.ground} />
          <g filter="url(#boil)">
            {sorted.map(({ a, st }) => (
              <ActorView key={a.id} a={a} st={st} f={f} />
            ))}
            {story.actors
              .filter((a) => a.type === "apple" && a.eatenBy)
              .map((a) => (
                <Crumbs key={`cr-${a.id}`} id={a.id} ax={a.x} ground={story.ground} s={a.eatenBy!.s} d={a.eatenBy!.d} f={f} />
              ))}
          </g>
        </g>
      </svg>
      {states.map(({ a, st }) =>
        st.bubble && st.opacity > 0 ? <Bubble key={`b-${a.id}`} x={st.x} y={a.y + st.lift - headTop(a, st) - 20} text={st.bubble.text} o={st.bubble.o} /> : null,
      )}
      {cap && <Caption text={cap.text} o={interpolate(f, [cap.s, cap.s + 8, cap.e - 8, cap.e], [0, 1, 1, 0], clamp)} />}
      {story.titleCard && f < story.intro && <TitleCard f={f} len={story.intro} title={story.titleCard.title} subtitle={story.titleCard.subtitle} />}
      <FilmOverlay f={f} grain={sty.grain} sepia={sty.sepia} scratches={sty.scratches} iris={iris} irisAt={irisAt} />
    </AbsoluteFill>
  );
};

export { Head };
