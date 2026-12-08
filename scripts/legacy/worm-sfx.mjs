// 毛毛蟲吃蘋果的音效（程式合成）→ public/worm-sfx.wav
import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 22050;
const DURATION = 12;
const buf = new Float32Array(RATE * DURATION);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const add = (start, len, fn) => {
  const s0 = Math.floor(start * RATE);
  for (let i = 0; i < len * RATE && s0 + i < buf.length; i++) buf[s0 + i] += fn(i / RATE);
};

// 爬行：輕輕的「噗」
for (let t = 0.3; t < 3; t += 0.42) add(t, 0.12, (x) => Math.sin(2 * Math.PI * (180 - x * 400) * x) * Math.exp(-x * 40) * 0.25);
// 嚇一跳：往上滑的「咻～」
add(3.05, 0.45, (x) => Math.sin(2 * Math.PI * (400 * x + 1200 * x * x) * 3) * Math.exp(-x * 5) * 0.25);
// 鑽進去：「啵」
add(4.4, 0.15, (x) => Math.sin(2 * Math.PI * (700 - x * 2500) * x) * Math.exp(-x * 25) * 0.35);
// 狂吃：咔滋咔滋（濾波雜訊）
for (let t = 5; t < 9.8; t += 0.09 + rnd() * 0.06) {
  let y = 0;
  const a = 0.15 + rnd() * 0.25;
  const k = 0.25 + rnd() * 0.3;
  add(t, 0.07, (x) => {
    y += k * ((rnd() * 2 - 1) - y);
    return y * Math.exp(-x * 60) * a * 2.2;
  });
}
// 吃飽：叮叮
add(10.2, 1.2, (x) => (Math.sin(2 * Math.PI * 1046.5 * x) + 0.3 * Math.sin(2 * Math.PI * 2093 * x)) * Math.exp(-x * 4) * 0.18);
add(10.45, 1.2, (x) => (Math.sin(2 * Math.PI * 1568 * x) + 0.3 * Math.sin(2 * Math.PI * 3136 * x)) * Math.exp(-x * 4) * 0.18);

const pcm = Buffer.alloc(buf.length * 2);
buf.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
mkdirSync(new URL("../../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../../public/worm-sfx.wav", import.meta.url), Buffer.concat([h, pcm]));
console.log("public/worm-sfx.wav written");
