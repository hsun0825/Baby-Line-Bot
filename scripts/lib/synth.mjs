// 小型合成器：用數學產生音樂與音效，輸出 WAV
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const RATE = 22050;

export class Track {
  constructor(seconds) {
    this.buf = new Float32Array(Math.ceil(seconds * RATE));
    this.seed = 11;
  }
  rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
  add(start, len, fn) {
    const s0 = Math.floor(start * RATE);
    for (let i = 0; i < len * RATE && s0 + i < this.buf.length; i++) {
      if (s0 + i >= 0) this.buf[s0 + i] += fn(i / RATE);
    }
  }
  tone(freq, start, len, vol, decay = 4, bright = 0.3) {
    this.add(start, len, (t) => {
      const env = Math.min(1, t / 0.006) * Math.exp(-t * decay);
      return (Math.sin(2 * Math.PI * freq * t) + bright * Math.sin(4 * Math.PI * freq * t)) * env * vol;
    });
  }
  sweep(start, len, f0, f1, vol, curve = 1, vib = 0) {
    let ph = 0;
    this.add(start, len, (t) => {
      const p = Math.pow(t / len, curve);
      const fr = f0 + (f1 - f0) * p + vib * Math.sin(2 * Math.PI * 9 * t) * f0 * 0.05;
      ph += (2 * Math.PI * fr) / RATE;
      return Math.sin(ph) * Math.min(1, t / 0.02) * Math.min(1, (len - t) / 0.05) * vol;
    });
  }
  noise(start, len, vol, k, decay) {
    let y = 0;
    this.add(start, len, (t) => {
      y += k * (this.rnd() * 2 - 1 - y);
      return y * vol * Math.exp(-t * decay);
    });
  }
  save(path, fadeOut = 0.4) {
    const n = this.buf.length;
    const fade = n - fadeOut * RATE;
    const pcm = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++) {
      const g = i > fade ? Math.max(0, 1 - (i - fade) / (fadeOut * RATE)) : 1;
      pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, this.buf[i] * g)) * 32767), i * 2);
    }
    const h = Buffer.alloc(44);
    h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8);
    h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
    h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
    h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, Buffer.concat([h, pcm]));
  }
}

// ---------- 音樂（全部是公有領域旋律或原創伴奏）----------
const N = { C2: 65.4, F2: 87.3, G2: 98, C3: 130.8, G3: 196, C4: 261.6, E4: 329.6, F4: 349.2, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880 };

export const MUSIC = {
  // 雷格泰姆 oom-pah 伴奏（原創）
  ragtime(tr, start, end, vol = 1) {
    const B = 0.32;
    const prog = ["C", "C", "F", "C", "G", "G", "C", "C"];
    for (let b = 0; start + b * B < end - 0.3; b++) {
      const t = start + b * B;
      const ch = prog[Math.floor(b / 4) % prog.length];
      if (b % 2 === 0) {
        const root = ch === "C" ? N.C2 : ch === "F" ? N.F2 : N.G2;
        tr.add(t, 0.3, (x) => (Math.sin(2 * Math.PI * root * x) + 0.4 * Math.sin(4 * Math.PI * root * x)) * Math.exp(-x * 7) * 0.2 * vol);
      } else {
        const notes = ch === "C" ? [N.C4, N.E4, N.G4] : ch === "F" ? [N.F4, N.A4, N.C5] : [N.G4, N.G4 * 1.26, N.G4 * 1.5];
        for (const n of notes) tr.add(t, 0.2, (x) => Math.sin(2 * Math.PI * n * x) * Math.exp(-x * 14) * 0.045 * vol);
      }
    }
  },
  // 小星星（公有領域）
  lullaby(tr, start, end, vol = 1) {
    const pairs = "CC GG AA G- FF EE DD C- GG FF EE D- GG FF EE D- CC GG AA G- FF EE DD C-".split(" ");
    const bass = "C C F C F C G C C F C G C F C G C C F C F C G C".split(" ");
    const B = 0.6;
    let t = start;
    for (let r = 0; t < end - 1; r++) {
      pairs.forEach((p, i) => {
        if (t > end - 1) return;
        tr.tone(N[bass[i] + "3"] || N.C3, t, B * 3, 0.1 * vol, 3.2, 0.1);
        if (p[1] === "-") tr.tone(N[p[0] + "5"], t, B * 3, 0.2 * vol, 3.2, 0.35);
        else {
          tr.tone(N[p[0] + "5"], t, B * 2, 0.2 * vol, 3.2, 0.35);
          tr.tone(N[p[1] + "5"], t + B, B * 2, 0.2 * vol, 3.2, 0.35);
        }
        t += B * 2;
      });
    }
  },
  // 兩隻老虎（公有領域）
  march(tr, start, end, vol = 1) {
    const round = [["C5",1],["D5",1],["E5",1],["C5",1],["C5",1],["D5",1],["E5",1],["C5",1],["E5",1],["F5",1],["G5",2],["E5",1],["F5",1],["G5",2],
      ["G5",.5],["A5",.5],["G5",.5],["F5",.5],["E5",1],["C5",1],["G5",.5],["A5",.5],["G5",.5],["F5",.5],["E5",1],["C5",1],["C5",1],["G4",1],["C5",2],["C5",1],["G4",1],["C5",2]];
    const B = 0.45;
    let t = start;
    while (t < end - 1) {
      let m = t;
      for (const [n, b] of round) {
        if (m > end - 0.5) break;
        tr.tone(N[n], m, b * B + 0.4, 0.18 * vol, 4, 0.3);
        m += b * B;
      }
      for (let b = 0; b < 32 && t + b * B < end - 0.5; b++) tr.tone(b % 2 ? N.G2 : N.C3, t + b * B, B, 0.12 * vol, 5, 0.15);
      t = m;
    }
  },
  none() {},
};

// ---------- 音效 ----------
export const SFX = {
  step: (tr, t, d) => { for (let x = t + 0.1; x < t + d; x += 0.22) tr.sweep(x, 0.08, 500, 260, 0.1); },
  hop: (tr, t, d) => { for (let x = t; x < t + d; x += 0.35) tr.sweep(x, 0.15, 300, 700, 0.12); },
  boing: (tr, t) => tr.add(t, 0.6, (x) => Math.sin(2 * Math.PI * 260 * (1 + 0.15 * Math.sin(2 * Math.PI * 14 * x)) * x) * Math.exp(-x * 4) * 0.3),
  slurp: (tr, t) => tr.noise(t, 0.35, 0.25, 0.08, 6),
  "whistle-up": (tr, t, d) => tr.sweep(t, d, 350, 1500, 0.15, 1.6),
  zip: (tr, t) => tr.sweep(t, 0.18, 1800, 300, 0.25),
  crunch: (tr, t, d) => {
    let y = 0;
    tr.add(t, d, (x) => {
      y += 0.05 * (tr.rnd() * 2 - 1 - y);
      return y * Math.min(1, x / 0.3) * Math.min(1, (d - x) / 0.3) * (0.9 + 0.5 * Math.sin(2 * Math.PI * 7 * x)) * 1.5;
    });
    for (let x = t + 0.1; x < t + d - 0.1; x += 0.07 + tr.rnd() * 0.05) tr.noise(x, 0.06, 0.3 + tr.rnd() * 0.3, 0.3 + tr.rnd() * 0.3, 55);
  },
  pop: (tr, t) => tr.sweep(t, 0.1, 900, 200, 0.3),
  inflate: (tr, t, d) => tr.sweep(t, Math.min(d, 0.9), 180, 950, 0.18, 0.8, 4),
  wobble: (tr, t, d) => { for (let x = t; x < t + d - 0.1; x += 0.28) tr.sweep(x, 0.25, 420, 300, 0.12); },
  "slide-down": (tr, t, d) => tr.sweep(t, d, 1500, 280, 0.2, 0.7),
  thud: (tr, t) => { tr.add(t, 0.4, (x) => Math.sin(2 * Math.PI * 55 * x) * Math.exp(-x * 9) * 0.6); tr.noise(t, 0.25, 0.45, 0.15, 14); },
  burp: (tr, t) => {
    let ph = 0;
    tr.add(t, 0.42, (x) => {
      ph += (2 * Math.PI * (95 + 25 * Math.sin(2 * Math.PI * 22 * x) - x * 60)) / RATE;
      return (((ph / (2 * Math.PI)) % 1) * 2 - 1) * Math.min(1, x / 0.03) * Math.min(1, (0.42 - x) / 0.08) * 0.3;
    });
  },
  chirp: (tr, t) => { tr.sweep(t, 0.08, 2400, 3200, 0.1); tr.sweep(t + 0.12, 0.08, 2600, 3400, 0.1); },
  ding: (tr, t) => tr.tone(1046.5, t, 1, 0.15, 4),
  tada: (tr, t) => { tr.tone(523.3, t, 0.6, 0.15, 3.5); tr.tone(659.3, t + 0.15, 0.6, 0.15, 3.5); },
  none() {},
};
