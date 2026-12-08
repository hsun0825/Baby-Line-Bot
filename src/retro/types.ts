import type { Eyes, Mouth } from "./caterpillar";

export type Action = {
  s: number; // 開始格
  d: number; // 長度（格）
  do: string;
  x0: number;
  x1: number;
  facing: 1 | -1;
  text: string | null;
  height: number;
  times: number;
  size: number;
  target: string | null;
  eyes: Eyes | null;
  mouth: Mouth | null;
  lift: number;
};

export type ActorDef = {
  id: string;
  type: "caterpillar" | "bear" | "rabbit" | "squirrel" | "bird" | "apple" | "stump" | "flower";
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  color: string | null;
  hiddenAtStart: boolean;
  eatenBy?: { s: number; d: number } | null;
  actions: Action[];
};

export type Story = {
  id: string;
  title: string;
  fps: number;
  frames: number;
  intro: number;
  ground: number;
  background: "forest" | "meadow" | "night" | "paper";
  titleCard: { title: string; subtitle: string } | null;
  style: { grain: number; boil: boolean; sepia: number; scratches: boolean; irisIn: boolean; irisOut: boolean };
  audio: string | null;
  captions: { s: number; e: number; text: string }[];
  actors: ActorDef[];
};
