// 時間軸引擎：給定第幾格，算出每個角色當下的狀態
import { Easing, interpolate, spring } from "remotion";
import type { Eyes, Mouth } from "./caterpillar";
import type { ActorDef, Story } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

export type State = {
  x: number;
  lift: number; // 往上離地的距離（負數 = 往上）
  facing: 1 | -1;
  opacity: number;
  walk: number;
  hop: number;
  flying: number;
  pose: "normal" | "bloated" | "onback";
  eyes: Eyes;
  mouth: Mouth;
  sx: number;
  sy: number;
  headDY: number;
  lick: number;
  wheels: number;
  R: number;
  sq: number;
  angle: number;
  rollLift: number;
  rub: boolean;
  landAt: number;
  hidden: boolean;
  shock: boolean;
  speed: boolean;
  dust: boolean;
  popAt: number;
  burpT: number;
  shakeX: number;
  bubble: { text: string; o: number } | null;
};

export const initState = (a: ActorDef): State => ({
  x: a.x, lift: 0, facing: a.facing, opacity: a.hiddenAtStart ? 0 : 1, walk: 0, hop: 0, flying: 0,
  pose: "normal", eyes: "normal", mouth: "smile", sx: 1, sy: 1, headDY: 0, lick: 0, wheels: 0,
  R: 52, sq: 0, angle: 0, rollLift: 0, rub: false, landAt: -1, hidden: false, shock: false, speed: false,
  dust: false, popAt: -999, burpT: -1, shakeX: 0, bubble: null,
});

export const actorState = (a: ActorDef, f: number): State => {
  let st = initState(a);
  for (const ac of a.actions) {
    if (f < ac.s) break;
    const local = f - ac.s;
    const active = local < ac.d;
    const t = Math.min(1, local / ac.d);
    // 共通：移動中的動作在結束後停在終點
    const moveTo = (e: (t: number) => number) => {
      st.x = interpolate(e(t), [0, 1], [ac.x0, ac.x1]);
      st.facing = ac.facing;
    };
    switch (ac.do) {
      case "walk":
        moveTo((x) => x);
        st.walk = active ? 1 : 0;
        break;
      case "hop":
        moveTo((x) => x);
        st.hop = active ? 1 : 0;
        st.walk = active ? 1 : 0;
        break;
      case "fly":
        moveTo(ease);
        st.flying = 1;
        st.lift = interpolate(t, [0, 0.3], [st.lift, -Math.abs(ac.height)], clamp) - (active ? Math.sin(t * Math.PI) * 60 : 0);
        break;
      case "land":
        st.lift = interpolate(ease(t), [0, 1], [st.lift, 0]);
        if (!active) st.flying = 0;
        break;
      case "jump":
        if (active) st.lift = -Math.abs(Math.sin(t * Math.PI * ac.times)) * ac.height;
        break;
      case "say": {
        const o = interpolate(local, [0, 6, ac.d - 6, ac.d], [0, 1, 1, 0], clamp);
        st.bubble = active ? { text: ac.text ?? "", o } : null;
        break;
      }
      case "turn":
        st.facing = ac.facing;
        break;
      case "appear":
        st.opacity = t;
        break;
      case "disappear":
        st.opacity = 1 - t;
        break;
      case "face":
        if (ac.eyes) st.eyes = ac.eyes;
        if (ac.mouth) st.mouth = ac.mouth;
        break;
      case "shake":
        st.shakeX = active ? Math.sin(local * 2.2) * 8 : 0;
        break;
      // ---- 毛毛蟲專用 ----
      case "surprised":
        if (active) {
          const s = spring({ frame: local, fps: 30, config: { damping: 6, stiffness: 180 } });
          st.headDY = -60 * s * interpolate(local, [0, 6, ac.d - 4], [0, 1, 0.4], clamp);
          st.sy = 1 + 0.15 * Math.sin(Math.min(1, local / 6) * Math.PI);
          st.eyes = local >= 2 ? "pop" : st.eyes;
          st.mouth = local >= 2 ? "o" : st.mouth;
          st.shock = local >= 2 && local < 16;
        } else {
          st.headDY = 0; st.sy = 1; st.eyes = "normal"; st.mouth = "smile"; st.shock = false;
        }
        break;
      case "lick":
        st.mouth = active ? "tongue" : "smile";
        st.lick = active ? Math.sin(local / 3) : 0;
        break;
      case "windup":
        moveTo(ease);
        if (active) {
          st.sx = 1 + 0.22 * ease(t); st.sy = 1 - 0.2 * ease(t); st.wheels = t > 0.3 ? 1 : 0;
          st.eyes = "squint"; st.mouth = "grin"; st.dust = t > 0.2;
        } else {
          st.dust = false;
        }
        break;
      case "dash":
        moveTo(Easing.in(Easing.quad));
        if (active) {
          st.sx = 1.6; st.sy = 0.7; st.wheels = 1; st.speed = true; st.eyes = "squint"; st.mouth = "grin";
        } else {
          st.sx = 1; st.sy = 1; st.wheels = 0; st.speed = false;
        }
        break;
      case "tornado":
        st.hidden = active;
        if (!active) {
          st.x = ac.x1; st.facing = ac.facing; st.popAt = ac.s + ac.d; st.eyes = "normal"; st.mouth = "smile";
        }
        break;
      case "inflate": {
        st.pose = "bloated";
        const s = spring({ frame: local, fps: 30, config: { damping: 7, stiffness: 90 } });
        st.R = 52 + (ac.size - 52) * s;
        st.sq = local < 30 ? Math.sin(local / 2.5) * 0.08 * Math.exp(-local / 10) : 0;
        st.eyes = "pop"; st.mouth = "grin";
        break;
      }
      case "wobble":
        st.angle = active ? Math.sin(local / 3.2) * Math.min(20, 4 + local * 0.4) * -st.facing : 0;
        st.eyes = "worried"; st.mouth = "o";
        break;
      case "roll-back": {
        const e = Easing.in(Easing.quad)(t);
        if (active) {
          st.angle = 180 * e * -st.facing;
          st.x = interpolate(e, [0, 1], [ac.x0, ac.x1]);
          st.rollLift = Math.sin(t * Math.PI) * 50;
        } else {
          st.pose = "onback"; st.angle = 0; st.rollLift = 0; st.x = ac.x1; st.landAt = ac.s + ac.d;
          st.mouth = "bliss"; st.eyes = "closed";
        }
        break;
      }
      case "rub-belly":
        st.rub = true;
        break;
      case "burp":
        st.burpT = active ? local : -1;
        break;
    }
  }
  return st;
};

export const appleEaten = (a: ActorDef, f: number) =>
  a.eatenBy ? interpolate(f, [a.eatenBy.s, a.eatenBy.s + a.eatenBy.d], [0, 1], { ...clamp, easing: ease }) : 0;

export const storyStates = (story: Story, f: number) => story.actors.map((a) => ({ def: a, st: actorState(a, f) }));
