// 1940 年代卡通風：伴奏 + 音效（程式合成）→ public/worm2-audio.wav
import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 22050;
const DURATION = 15;
const buf = new Float32Array(RATE * DURATION);
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const add = (start, len, fn) => {
  const s0 = Math.floor(start * RATE);
  for (let i = 0; i < len * RATE && s0 + i < buf.length; i++) buf[s0 + i] += fn(i / RATE, i);
};
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
// 以累積相位做滑音
const sweep = (start, len, f0, f1, vol, curve = 1, vib = 0) => {
  let ph = 0;
  add(start, len, (t) => {
    const p = Math.pow(t / len, curve);
    const fr = f0 + (f1 - f0) * p + vib * Math.sin(2 * Math.PI * 9 * t) * f0 * 0.05;
    ph += (2 * Math.PI * fr) / RATE;
    const env = Math.min(1, t / 0.02) * Math.min(1, (len - t) / 0.05);
    return Math.sin(ph) * env * vol;
  });
};
const noise = (start, len, vol, k, decay) => {
  let y = 0;
  add(start, len, (t) => {
    y += k * (rnd() * 2 - 1 - y);
    return y * vol * Math.exp(-t * decay);
  });
};

// ---- 伴奏：oom-pah 雷格泰姆風 ----
const BEAT = 0.32;
const C = { C2: 65.4, G2: 98, F2: 87.3, C4: 261.6, E4: 329.6, G4: 392, F4: 349.2, A4: 440 };
const prog = ["C", "C", "F", "C", "G", "G", "C", "C"];
for (let b = 0; b * BEAT < 14; b++) {
  const t = 0.1 + b * BEAT;
  const ch = prog[Math.floor(b / 4) % prog.length];
  const duck = t > 4.4 && t < 9 ? 0.45 : t > 11 ? 0.6 : 1;
  if (b % 2 === 0) {
    const root = ch === "C" ? C.C2 : ch === "F" ? C.F2 : C.G2;
    add(t, 0.3, (x) => (sin(root, x) + 0.4 * sin(root * 2, x)) * Math.exp(-x * 7) * 0.22 * duck);
  } else {
    const notes = ch === "C" ? [C.C4, C.E4, C.G4] : ch === "F" ? [C.F4, C.A4, C.C4 * 2] : [C.G4 / 2 * 2, C.G4 * 1.26, C.G4 * 1.5];
    for (const n of notes) add(t, 0.2, (x) => sin(n, x) * Math.exp(-x * 14) * 0.05 * duck);
  }
}

// ---- 音效 ----
for (let t = 0.2; t < 1.9; t += 0.22) sweep(t, 0.08, 500, 260, 0.12); // 小腳步
sweep(2.25, 0.6, 260, 260, 0.25, 1, 6); // 嚇一跳 boing
add(2.25, 0.6, (t) => sin(260 * (1 + 0.15 * Math.sin(2 * Math.PI * 14 * t)), t) * Math.exp(-t * 4) * 0.2);
noise(2.9, 0.35, 0.25, 0.08, 6); // 舔嘴
sweep(3.35, 0.85, 350, 1500, 0.16, 1.6); // 蓄力上升口哨
sweep(4.2, 0.18, 1800, 300, 0.25); // 咻！
// 龍捲風：呼呼 + 咔滋
{
  let y = 0;
  add(4.4, 4.5, (t) => {
    y += 0.05 * (rnd() * 2 - 1 - y);
    const env = Math.min(1, t / 0.3) * Math.min(1, (4.5 - t) / 0.3);
    return y * env * (0.9 + 0.5 * Math.sin(2 * Math.PI * 7 * t)) * 1.6;
  });
  for (let t = 4.5; t < 8.7; t += 0.07 + rnd() * 0.05) noise(t, 0.06, 0.35 + rnd() * 0.3, 0.3 + rnd() * 0.3, 55);
}
sweep(8.85, 0.1, 900, 200, 0.3); // 啵
sweep(9.15, 0.8, 180, 950, 0.18, 0.8, 4); // 充氣
for (let k = 0; k < 3; k++) sweep(10.0 + k * 0.28, 0.25, 420 - k * 40, 300 - k * 40, 0.12); // 搖晃
sweep(11.0, 0.65, 1500, 280, 0.2, 0.7); // 滑哨往下
add(11.68, 0.4, (t) => sin(55, t) * Math.exp(-t * 9) * 0.6); // 咚
noise(11.68, 0.25, 0.45, 0.15, 14);
// 打嗝：低沉嗡嗡 + 顫音
{
  let ph = 0;
  add(13.0, 0.42, (t) => {
    const fr = 95 + 25 * Math.sin(2 * Math.PI * 22 * t) - t * 60;
    ph += (2 * Math.PI * fr) / RATE;
    const saw = ((ph / (2 * Math.PI)) % 1) * 2 - 1;
    const env = Math.min(1, t / 0.03) * Math.min(1, (0.42 - t) / 0.08);
    return saw * env * 0.3;
  });
}
// 收尾 ta-da
for (const [t, n] of [[14.25, 523.3], [14.4, 659.3]]) add(t, 0.6, (x) => (sin(n, x) + 0.3 * sin(n * 2, x)) * Math.exp(-x * 3.5) * 0.15);

const pcm = Buffer.alloc(buf.length * 2);
const fade = (DURATION - 0.4) * RATE;
buf.forEach((v, i) => {
  const g = i > fade ? Math.max(0, 1 - (i - fade) / (0.4 * RATE)) : 1;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * g)) * 32767), i * 2);
});
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
mkdirSync(new URL("../../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../../public/worm2-audio.wav", import.meta.url), Buffer.concat([h, pcm]));
console.log("public/worm2-audio.wav written");
