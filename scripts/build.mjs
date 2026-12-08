// 讀取 stories/*.yaml → 檢查 → 產生 src/generated/stories.json 與 public/audio/<id>.wav
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "yaml";
import { Track, MUSIC, SFX } from "./lib/synth.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const FPS = 30;

// ===== 規格 =====
const TYPES = {
  caterpillar: { facing: -1, speed: 260 },
  bear: { facing: 1, speed: 220 },
  rabbit: { facing: 1, speed: 260 },
  squirrel: { facing: 1, speed: 280 },
  bird: { facing: 1, speed: 320 },
  apple: { facing: 1, prop: true },
  stump: { facing: 1, prop: true },
  flower: { facing: 1, prop: true },
};
const COMMON = ["walk", "jump", "say", "turn", "appear", "disappear", "face", "wait", "shake"];
const EXTRA = {
  caterpillar: ["surprised", "lick", "windup", "dash", "tornado", "inflate", "wobble", "roll-back", "rub-belly", "burp"],
  rabbit: ["hop"],
  bird: ["fly", "land"],
};
const PROP_ACTIONS = ["say", "appear", "disappear", "shake", "jump", "wait"];
const DEFAULT_SEC = {
  jump: 0.6, say: 2, turn: 0.1, appear: 0.5, disappear: 0.5, face: 0.1, wait: 1, shake: 0.6,
  surprised: 0.7, lick: 0.6, windup: 0.9, dash: 0.4, tornado: 4, inflate: 1, wobble: 1, "roll-back": 0.7,
  "rub-belly": 0.1, burp: 1, land: 0.6,
};
const DEFAULT_SFX = {
  walk: "step", hop: "hop", jump: "boing", surprised: "boing", lick: "slurp", windup: "whistle-up", dash: "zip",
  tornado: "crunch", inflate: "inflate", wobble: "wobble", "roll-back": "slide-down", burp: "burp", appear: "pop", fly: "chirp",
};
const EYES = ["normal", "pop", "squint", "closed", "worried"];
const MOUTHS = ["smile", "tongue", "grin", "o", "bliss"];
const BACKGROUNDS = ["forest", "meadow", "night", "paper"];
// ===============

const errors = [];
const fail = (file, msg) => errors.push(`✗ ${file}：${msg}`);
const num = (v, d) => (typeof v === "number" && isFinite(v) ? v : d);

const storyFiles = readdirSync(join(ROOT, "stories")).filter((f) => f.endsWith(".yaml") && !f.startsWith("_"));
const stories = [];

for (const file of storyFiles) {
  const id = basename(file, ".yaml");
  const errBefore = errors.length;
  let doc;
  try {
    doc = parse(readFileSync(join(ROOT, "stories", file), "utf8"));
  } catch (e) {
    fail(file, `YAML 格式錯誤：${e.message}`);
    continue;
  }
  if (!/^[A-Za-z0-9-]+$/.test(id)) fail(file, "檔名只能用英文、數字和「-」");

  const tc = doc.title_card;
  const intro = tc ? Math.round(num(tc.seconds, 3) * FPS) : 0;
  const ground = num(doc.ground, 800);
  const bg = doc.background ?? "forest";
  if (!BACKGROUNDS.includes(bg)) fail(file, `background「${bg}」不存在，可用：${BACKGROUNDS.join("、")}`);
  const music = doc.music ?? "ragtime";
  if (!MUSIC[music]) fail(file, `music「${music}」不存在，可用：${Object.keys(MUSIC).join("、")}`);

  // 角色
  const actors = new Map();
  for (const [i, a] of (doc.actors ?? []).entries()) {
    const where = `actors 第 ${i + 1} 個`;
    if (!a.id) fail(file, `${where} 缺少 id`);
    if (!TYPES[a.type]) {
      fail(file, `${where}（${a.id}）：type「${a.type}」不存在，可用：${Object.keys(TYPES).join("、")}`);
      continue;
    }
    if (actors.has(a.id)) fail(file, `角色 id「${a.id}」重複`);
    const facing = a.facing === "left" ? -1 : a.facing === "right" ? 1 : TYPES[a.type].facing;
    actors.set(a.id, {
      id: a.id, type: a.type, x: num(a.x, 960), y: ground + num(a.y, 0), scale: num(a.scale, 1), facing,
      color: a.color ?? null, hiddenAtStart: false, actions: [],
    });
  }

  // 時間軸
  let lastEnd = 0;
  const audioEvents = [];
  const timeline = [...(doc.timeline ?? [])].map((ev, i) => ({ ev, i })).sort((p, q) => num(p.ev.at, 0) - num(q.ev.at, 0));
  const pos = new Map([...actors.values()].map((a) => [a.id, { x: a.x, facing: a.facing }]));
  for (const { ev, i } of timeline) {
    const where = `timeline 第 ${i + 1} 個動作`;
    const actor = actors.get(ev.who);
    if (!actor) {
      fail(file, `${where}：找不到角色「${ev.who}」`);
      continue;
    }
    const allowed = TYPES[actor.type].prop ? PROP_ACTIONS : [...COMMON, ...(EXTRA[actor.type] ?? [])];
    if (!allowed.includes(ev.do)) {
      fail(file, `${where}：${actor.type} 不會「${ev.do}」，可用：${allowed.join("、")}`);
      continue;
    }
    if (typeof ev.at !== "number") fail(file, `${where}：缺少 at（秒）`);
    const p = pos.get(actor.id);
    const x0 = p.x;
    let x1 = x0;
    let sec = num(ev.for, DEFAULT_SEC[ev.do] ?? 1);
    if (["walk", "hop", "dash", "fly"].includes(ev.do)) {
      if (typeof ev.to !== "number") fail(file, `${where}：${ev.do} 需要 to（目的地 x）`);
      x1 = num(ev.to, x0);
      if (ev.for === undefined) sec = Math.max(0.3, Math.abs(x1 - x0) / (TYPES[actor.type].speed ?? 250));
      if (x1 !== x0) p.facing = x1 > x0 ? 1 : -1;
    } else if (ev.do === "windup") {
      x1 = x0 - p.facing * 60;
    } else if (ev.do === "roll-back") {
      x1 = x0 - p.facing * num(ev.distance, 230);
    } else if (ev.do === "tornado") {
      const target = actors.get(ev.target);
      if (!target || target.type !== "apple") fail(file, `${where}：tornado 需要 target 指向一顆 apple`);
      else {
        x1 = target.x - p.facing * num(ev.exit, 320);
        target.eatenBy = { s: 0, d: 0 };
      }
    } else if (ev.do === "turn") {
      p.facing = -p.facing;
    } else if (ev.do === "say" && !ev.text) {
      fail(file, `${where}：say 需要 text`);
    } else if (ev.do === "face") {
      if (ev.eyes && !EYES.includes(ev.eyes)) fail(file, `${where}：eyes 可用 ${EYES.join("、")}`);
      if (ev.mouth && !MOUTHS.includes(ev.mouth)) fail(file, `${where}：mouth 可用 ${MOUTHS.join("、")}`);
    }
    p.x = x1;
    const s = intro + Math.round(num(ev.at, 0) * FPS);
    const d = Math.max(1, Math.round(sec * FPS));
    if (ev.do === "appear" && actor.actions.every((a) => a.do !== "disappear")) actor.hiddenAtStart = true;
    actor.actions.push({
      s, d, do: ev.do, x0, x1, facing: p.facing,
      text: ev.text ?? null, height: num(ev.height, 80), times: num(ev.times, 1), size: num(ev.size, 165),
      target: ev.target ?? null, eyes: ev.eyes ?? null, mouth: ev.mouth ?? null, lift: num(ev.lift, 0),
    });
    lastEnd = Math.max(lastEnd, num(ev.at, 0) + sec);
    const sfx = ev.sfx ?? DEFAULT_SFX[ev.do];
    if (sfx && sfx !== "none") {
      if (!SFX[sfx]) fail(file, `${where}：音效「${sfx}」不存在，可用：${Object.keys(SFX).join("、")}`);
      else audioEvents.push([sfx, s / FPS, sec]);
    }
    if (ev.do === "tornado") audioEvents.push(["pop", (s + d) / FPS, 0]);
    if (ev.do === "roll-back") audioEvents.push(["thud", (s + d) / FPS, 0]);
  }
  for (const a of actors.values()) {
    if (a.type === "apple") {
      const tornado = [...actors.values()].flatMap((c) => c.actions).find((x) => x.do === "tornado" && x.target === a.id);
      a.eatenBy = tornado ? { s: tornado.s, d: tornado.d } : null;
    }
  }

  const seconds = num(doc.end, Math.ceil(lastEnd + 2));
  const frames = intro + Math.round(seconds * FPS);
  const style = doc.style ?? {};
  const captions = (doc.captions ?? []).map((c, i) => {
    if (!Array.isArray(c) || c.length < 3) fail(file, `captions 第 ${i + 1} 個格式要像 [開始秒, 結束秒, "文字"]`);
    return { s: intro + Math.round(num(c?.[0], 0) * FPS), e: intro + Math.round(num(c?.[1], 0) * FPS), text: String(c?.[2] ?? "") };
  });

  // 音訊
  const total = frames / FPS;
  const tr = new Track(total);
  MUSIC[music]?.(tr, 0.1, total, num(doc.music_volume, 1));
  for (const [name, t, d] of audioEvents) SFX[name](tr, t, d);
  if (style.iris_out !== false) SFX.tada(tr, total - 0.8);
  tr.save(join(ROOT, "public", "audio", `${id}.wav`));

  stories.push({
    id, title: doc.title ?? id, fps: FPS, frames, intro, ground, background: bg,
    titleCard: tc ? { title: doc.title ?? id, subtitle: tc.subtitle ?? "" } : null,
    style: {
      grain: num(style.grain, 0.35), boil: style.boil !== false, sepia: num(style.sepia, 0.1),
      scratches: style.scratches !== false, irisIn: style.iris_in !== false, irisOut: style.iris_out !== false,
    },
    audio: `audio/${id}.wav`, captions, actors: [...actors.values()],
  });
  if (errors.length === errBefore) console.log(`✓ ${file}：${(frames / FPS).toFixed(1)} 秒，${actors.size} 個角色，${timeline.length} 個動作`);
}

if (errors.length) {
  console.error("\n劇本有錯誤：\n" + errors.join("\n"));
  process.exit(1);
}
mkdirSync(join(ROOT, "src", "generated"), { recursive: true });
writeFileSync(join(ROOT, "src", "generated", "stories.json"), JSON.stringify(stories, null, 1));
