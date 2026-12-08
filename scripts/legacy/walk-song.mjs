// 產生輕快版《兩隻老虎》(Frère Jacques，公有領域旋律) → public/walk-song.wav
import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 22050;
const DURATION = 60;
const BEAT = 0.45;

const F = { G2: 98, C3: 130.81, G3: 196, G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880 };

// [音, 拍數]
const round = [
  ...[["C5", 1], ["D5", 1], ["E5", 1], ["C5", 1]].flatMap((n) => [n]),
  ["C5", 1], ["D5", 1], ["E5", 1], ["C5", 1],
  ["E5", 1], ["F5", 1], ["G5", 2],
  ["E5", 1], ["F5", 1], ["G5", 2],
  ["G5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F5", 0.5], ["E5", 1], ["C5", 1],
  ["G5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F5", 0.5], ["E5", 1], ["C5", 1],
  ["C5", 1], ["G4", 1], ["C5", 2],
  ["C5", 1], ["G4", 1], ["C5", 2],
];

const buf = new Float32Array(RATE * DURATION);
const tone = (freq, start, len, vol, decay, bright) => {
  const s0 = Math.floor(start * RATE);
  for (let i = 0; i < len * RATE && s0 + i < buf.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.006) * Math.exp(-t * decay);
    const w = Math.sin(2 * Math.PI * freq * t) + bright * Math.sin(4 * Math.PI * freq * t);
    buf[s0 + i] += w * env * vol;
  }
};

let t = 0.3;
for (let r = 0; r < 4; r++) {
  // 旋律
  let m = t;
  for (const [n, b] of round) {
    tone(F[n], m, b * BEAT + 0.4, 0.2, 4, 0.3);
    m += b * BEAT;
  }
  // 低音 oom-pah + 輕敲節拍
  for (let b = 0; b < 32; b++) {
    tone(b % 2 ? F.G2 : F.C3, t + b * BEAT, BEAT, 0.13, 5, 0.15);
    tone(b % 2 ? 1400 : 1000, t + b * BEAT, 0.05, 0.03, 60, 0);
  }
  t = m;
}

const fadeStart = (DURATION - 2.5) * RATE;
const pcm = Buffer.alloc(buf.length * 2);
buf.forEach((v, i) => {
  const f = i > fadeStart ? Math.max(0, 1 - (i - fadeStart) / (2.5 * RATE)) : 1;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * f)) * 32767), i * 2);
});
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
mkdirSync(new URL("../../public/", import.meta.url), { recursive: true });
writeFileSync(new URL("../../public/walk-song.wav", import.meta.url), Buffer.concat([h, pcm]));
console.log("public/walk-song.wav written");
