// 產生音樂盒風格的《小星星》(公有領域旋律) → public/lullaby.wav
import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 22050;
const DURATION = 60;
const BEAT = 0.6; // 秒，慢速

const N = { C3: 130.81, F3: 174.61, G3: 196.0, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0 };

// 每 2 拍一組：旋律 + 低音
const pairs = "CC GG AA G- FF EE DD C- GG FF EE D- GG FF EE D- CC GG AA G- FF EE DD C-".split(" ");
const bass = "C C F C F C G C C F C G C F C G C C F C F C G C".split(" ");

const buf = new Float32Array(RATE * DURATION);
const note = (freq, start, len, vol, bright) => {
  const s0 = Math.floor(start * RATE);
  const n = Math.floor(len * RATE);
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 3.2);
    const w = Math.sin(2 * Math.PI * freq * t) + bright * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 6);
    buf[s0 + i] += w * env * vol;
  }
};

let t = 0.5;
for (let rep = 0; rep < 2; rep++) {
  pairs.forEach((p, i) => {
    note(N[bass[i] + "3"], t, BEAT * 3, 0.12, 0.1);
    if (p[1] === "-") {
      note(N[p[0] + "5"], t, BEAT * 3, 0.22, 0.35);
    } else {
      note(N[p[0] + "5"], t, BEAT * 2, 0.22, 0.35);
      note(N[p[1] + "5"], t + BEAT, BEAT * 2, 0.22, 0.35);
    }
    t += BEAT * 2;
  });
}

// 淡出 + 轉成 16-bit WAV
const fadeStart = (DURATION - 3) * RATE;
const pcm = Buffer.alloc(buf.length * 2);
buf.forEach((v, i) => {
  const f = i > fadeStart ? 1 - (i - fadeStart) / (3 * RATE) : 1;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * f)) * 32767), i * 2);
});
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
mkdirSync(new URL("../../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../../public/lullaby.wav", import.meta.url), Buffer.concat([h, pcm]));
console.log("public/lullaby.wav written");
