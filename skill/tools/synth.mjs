// Original music and effects made of math: free, offline, no account, no license to buy.
//   node synth.mjs <project dir>          makes what sound.json marks with "synth" and does not exist yet
//   node synth.mjs --list                effect names
// music: { "track1": { "synth": { "bpm":100, "seconds":34, "lift":14.4, "key":"D" } } }
//   before "lift" the music is tense and sparse; at that second it opens (beat, bass, major); it ends on a clean hit.
// sfx:   { "pop": { "synth": "pop" } }
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const R = 48000,
  TAU = Math.PI * 2;
let seed = 7;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
};
const track = (s) => [new Float32Array(Math.ceil(s * R)), new Float32Array(Math.ceil(s * R))];
// one voice: f(t) gives the wave, env(t) the volume; pan from -1 to 1
const put = (tr, at, len, f, gain = 1, pan = 0) => {
  const a = Math.round(at * R),
    n = Math.round(len * R),
    l = gain * Math.cos(((pan + 1) * Math.PI) / 4),
    r = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < n; i++) {
    const k = a + i;
    if (k < 0 || k >= tr[0].length) continue;
    const v = f(i / R) * Math.min(1, (n - i) / 240);
    tr[0][k] += v * l;
    tr[1][k] += v * r;
  }
};
const lowpass = (cut) => {
  let y = 0;
  return (x, c = cut) => (y += (1 - Math.exp((-TAU * c) / R)) * (x - y));
};
const highpass = (cut) => {
  const lp = lowpass(cut);
  return (x) => x - lp(x);
};
const sine = (f) => (t) => Math.sin(TAU * f * t),
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
const env = (a, d) => (t) => Math.min(1, t / a) * Math.exp(-t / d);
function reverb(tr, wet = 0.22, size = 1) {
  // four delays that feed each other, softened: a small room
  const D = [1553, 1861, 2137, 2423].map((x) => Math.round(x * size)),
    B = D.map((d) => new Float32Array(d)),
    P = [0, 0, 0, 0],
    L = D.map(() => lowpass(4200));
  for (let i = 0; i < tr[0].length; i++) {
    const x = (tr[0][i] + tr[1][i]) * 0.5,
      o = B.map((b, k) => L[k](b[P[k]])),
      s = (o[0] + o[1] + o[2] + o[3]) * 0.5;
    B.forEach((b, k) => {
      b[P[k]] = x + (o[k] - s) * 0.8;
      P[k] = (P[k] + 1) % D[k];
    });
    tr[0][i] += (o[0] + o[2]) * wet;
    tr[1][i] += (o[1] + o[3]) * wet;
  }
  return tr;
}
const pluck = (n, d = 0.35) => {
  const f = hz(n),
    e = env(0.003, d);
  return (t) =>
    e(t) *
    (Math.sin(TAU * f * t) +
      0.45 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 9) +
      0.18 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 16));
};
const bell = (n, d = 0.5) => {
  const f = hz(n),
    e = env(0.002, d);
  return (t) => e(t) * Math.sin(TAU * f * t + 1.6 * Math.exp(-t * 7) * Math.sin(TAU * f * 3.01 * t));
};
const kick = () => (t) =>
  Math.exp(-t * 9) * Math.sin(TAU * (48 * t + 9 * (1 - Math.exp(-t * 32)))) + 0.25 * Math.exp(-t * 260) * rnd();
const clap = () => {
  const h = highpass(900),
    l = lowpass(6500);
  return (t) => l(h(rnd())) * (Math.exp(-t * 26) + 0.6 * Math.exp(-Math.abs(t - 0.012) * 160));
};
const hat = (d = 0.035) => {
  const h = highpass(7000);
  return (t) => h(rnd()) * Math.exp(-t / d);
};

function music({ bpm = 100, seconds = 30, lift, key = 'D' }) {
  const root = 50 + ({ C: -2, 'C#': -1, D: 0, 'D#': 1, E: 2, F: 3, 'F#': 4, G: 5, 'G#': 6, A: -5, 'A#': -4, B: -3 }[key] ?? 0);
  // whole bars before the lift: the tempo moves a little so the lift falls exactly where it was asked
  if (lift === undefined) lift = 0;
  const bars = lift ? Math.max(1, Math.round(lift / (240 / bpm))) : 0;
  if (bars) bpm = 240 / (lift / bars);
  const q = 60 / bpm,
    bar = q * 4,
    end = lift + Math.round((seconds - 2.2 - lift) / q) * q,
    drums = track(seconds),
    body = track(seconds),
    room = track(seconds);
  const TENSE = [
      [0, 3, 7],
      [-4, 0, 3],
      [0, 3, 7],
      [-5, -1, 2],
    ],
    OPEN = [
      [0, 4, 7],
      [7, 11, 14],
      [9, 12, 16],
      [5, 9, 12],
    ].map((c) => c.map((n) => (n > 9 ? n - 12 : n))),
    ROOTS = [0, 7, 9, 5];
  const pad = (at, len, notes, g, cut) =>
    notes.forEach((n, k) =>
      [-0.06, 0.07].forEach((det, s) => {
        const f = hz(root + 12 + n + det),
          lp = lowpass(cut);
        put(
          room,
          at,
          len + 0.25,
          (t) =>
            lp((((f * t) % 1) * 2 - 1) * 0.5 + sine(f)(t) * 0.5) *
            Math.min(1, t / 0.12) *
            Math.min(1, Math.max(0, (len + 0.25 - t) / 0.3)),
          g,
          (k - 1) * 0.5 + (s ? 0.25 : -0.25),
        );
      }),
    );
  for (let b = 0; b < bars; b++) {
    const at = b * bar,
      c = TENSE[b % 4],
      last = b === bars - 1;
    pad(at, bar, c, 0.035, 700 + (b / bars) * 900);
    put(body, at, bar, (t) => Math.sin(TAU * hz(root - 12 + c[0]) * t) * Math.min(1, t / 0.04) * Math.exp(-t * 0.9), 0.2);
    for (let i = 0; i < 8; i++) {
      const n = [0, 2, 1, 2, 0, 2, 1, 2][i];
      if (last && i > 5) break;
      put(room, at + (i * q) / 2, 1, pluck(root + 24 + c[n], 0.22), 0.075 + 0.03 * (i % 4 === 0), i % 2 ? 0.35 : -0.35);
    }
    if (b % 2 === 0 || last) put(drums, at, 0.5, kick(), 0.34);
    if (bars > 2 && b >= bars / 2) for (let i = 1; i < 8; i += 2) put(drums, at + (i * q) / 2, 0.12, hat(0.02), 0.05, 0.2);
    if (last) {
      const h = highpass(500),
        lp = lowpass(900),
        L = q * 2;
      put(room, at + q * 2, L, (t) => lp(h(rnd()), 900 + 7000 * (t / L) ** 2) * (t / L) ** 2, 0.22);
    }
  }
  const beats = Math.round((end - lift) / q);
  for (let i = 0; i < beats; i++) {
    const at = lift + i * q,
      b = Math.floor(i / 4),
      k = i % 4,
      c = OPEN[b % 4],
      r = root - 12 + ROOTS[b % 4] - (ROOTS[b % 4] > 4 ? 12 : 0);
    if (k === 0) pad(at, Math.min(4, beats - i) * q, c, 0.03, 2600);
    put(drums, at, 0.45, kick(), k % 2 ? 0.3 : 0.52);
    if (k % 2) put(drums, at, 0.3, clap(), 0.3);
    put(drums, at + q / 2, 0.15, hat(k === 3 ? 0.07 : 0.035), 0.12, 0.25);
    put(drums, at, 0.1, hat(0.018), 0.05, -0.2);
    [
      [0, 0.9],
      [q * 0.75, 0.55],
    ].forEach(([d, g]) => {
      const f = hz(r),
        lp = lowpass(520);
      put(
        body,
        at + d,
        q * 0.7,
        (t) =>
          lp(Math.tanh(1.7 * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t)))) *
          Math.min(1, t / 0.006) *
          Math.exp(-t * 3.2),
        0.34 * g,
      );
    });
    [0, 1].forEach((h) => {
      const n = [0, 2, 1, 2, 0, 1, 2, 1][(i * 2 + h) % 8];
      put(room, at + (h * q) / 2, 0.8, pluck(root + 24 + c[n], 0.2), 0.1, h ? 0.4 : -0.4);
    });
    const mel = [
      [0, 12],
      [1.5, 16],
      [3, 14],
      [4, 12],
      [5.5, 9],
      [6.5, 7],
    ].find(([m]) => Math.floor(m) === i % 8);
    if (mel && i >= 8) put(room, at + (mel[0] % 1) * q, 1.4, bell(root + 24 + mel[1], 0.42), 0.085, 0.1);
  }
  if (lift)
    put(
      room,
      lift,
      2.4,
      (() => {
        const h = highpass(3500);
        return (t) => h(rnd()) * Math.exp(-t * 2.2);
      })(),
      0.1,
    );
  [0, 4, 7, 12, 16].forEach((n, k) => put(room, end, 2.2, bell(root + 12 + n, 0.8), 0.11, (k - 2) * 0.3));
  put(drums, end, 0.6, kick(), 0.5);
  put(body, end, 2, (t) => Math.sin(TAU * hz(root - 12) * t) * Math.min(1, t / 0.01) * Math.exp(-t * 1.8), 0.32);
  reverb(room, 0.3, 1.25);
  const out = track(seconds),
    fade = R * 0.35;
  for (const c of [0, 1])
    for (let i = 0; i < out[c].length; i++)
      out[c][i] = Math.tanh(1.15 * (drums[c][i] + body[c][i] + room[c][i])) * Math.min(1, (out[c].length - i) / fade);
  return { out, note: `bpm ${bpm.toFixed(1)}, lift ${lift.toFixed(2)}s, final hit ${end.toFixed(2)}s, bar ${bar.toFixed(3)}s` };
}

const N =
  (f, len, wet = 0.12) =>
  () => {
    const t = track(len + 0.25);
    f(t);
    return reverb(t, wet, 0.6);
  };
export const FX = {
  pop: N(
    (t) => put(t, 0, 0.16, (x) => Math.sin(TAU * (380 * x + 2600 * x * x)) * Math.exp(-x * 30) * Math.min(1, x / 0.002), 0.6),
    0.2,
  ),
  tap: N(
    (t) => {
      const l = lowpass(2600);
      put(t, 0, 0.07, (x) => l(rnd()) * Math.exp(-x * 120) + 0.7 * Math.sin(TAU * 190 * x) * Math.exp(-x * 75), 0.7);
    },
    0.1,
    0.05,
  ),
  tick: N((t) => put(t, 0, 0.06, (x) => Math.sin(TAU * 2300 * x) * Math.exp(-x * 110), 0.35), 0.1),
  typing: N(
    (t) => {
      for (let i = 0; i < 9; i++) {
        const l = lowpass(3200 + 900 * rnd());
        put(t, i * 0.115 + 0.018 * rnd(), 0.05, (x) => l(rnd()) * Math.exp(-x * 150), 0.5 + 0.15 * rnd(), rnd() * 0.4);
      }
    },
    1.2,
    0.05,
  ),
  notice: N(
    (t) => {
      put(t, 0, 0.6, bell(79, 0.16), 0.38, -0.1);
      put(t, 0.12, 0.8, bell(84, 0.24), 0.4, 0.1);
    },
    0.9,
    0.2,
  ),
  message: N(
    (t) => {
      put(t, 0, 0.3, pluck(76, 0.07), 0.4);
      put(t, 0.075, 0.4, pluck(83, 0.1), 0.4);
    },
    0.5,
    0.12,
  ),
  coins: N(
    (t) => {
      [
        [0, 88],
        [0.07, 93],
        [0.14, 100],
      ].forEach(([a, n]) => put(t, a, 0.8, bell(n, 0.2), 0.24, a * 3 - 0.2));
    },
    0.9,
    0.22,
  ),
  success: N(
    (t) =>
      [
        [0, 72],
        [0.09, 76],
        [0.18, 79],
        [0.27, 84],
      ].forEach(([a, n]) => put(t, a, 0.8, bell(n, 0.3), 0.26, a * 2 - 0.3)),
    1.1,
    0.25,
  ),
  error: N(
    (t) =>
      [
        [0, 58],
        [0.16, 52],
      ].forEach(([a, n]) => {
        const l = lowpass(1100);
        put(t, a, 0.22, (x) => l(Math.sign(Math.sin(TAU * hz(n) * x))) * Math.exp(-x * 9), 0.42);
      }),
    0.5,
    0.06,
  ),
  whoosh: N(
    (t) => {
      const l = lowpass(800),
        h = highpass(200);
      put(
        t,
        0,
        0.5,
        (x) => l(h(rnd()), 500 + 5200 * Math.sin((Math.PI * x) / 0.5) ** 2) * Math.sin((Math.PI * x) / 0.5) ** 2,
        0.7,
      );
    },
    0.5,
    0.1,
  ),
  paper: N(
    (t) => {
      for (let i = 0; i < 26; i++) {
        const a = i * 0.017 + 0.008 * rnd(),
          h = highpass(1500 + 900 * rnd()),
          l = lowpass(7500);
        put(t, Math.max(0, a), 0.03, (x) => l(h(rnd())) * Math.exp(-x * 130), 0.55 * (1 - i / 34), rnd() * 0.3);
      }
    },
    0.5,
    0.05,
  ),
  bills: N(
    (t) => {
      for (let i = 0; i < 8; i++) {
        const h = highpass(900 + i * 90),
          l = lowpass(6200);
        put(
          t,
          i * 0.055,
          0.06,
          (x) => l(h(rnd())) * Math.sin((Math.min(1, x / 0.012) * Math.PI) / 2) * Math.exp(-x * 62),
          0.6,
          i / 8 - 0.4,
        );
      }
    },
    0.6,
    0.06,
  ),
  riser: N(
    (t) => {
      const l = lowpass(700);
      put(t, 0, 1, (x) => (l(rnd(), 400 + 6000 * x * x) * 0.6 + 0.25 * Math.sin(TAU * (180 * x + 240 * x * x))) * x * x, 0.6);
    },
    1,
    0.15,
  ),
  impact: N(
    (t) => {
      put(t, 0, 0.9, kick(), 0.9);
      const l = lowpass(1400);
      put(t, 0, 0.5, (x) => l(rnd()) * Math.exp(-x * 13), 0.5);
    },
    1,
    0.2,
  ),
  drop: N(
    (t) =>
      put(t, 0, 0.2, (x) => Math.sin(TAU * (900 * x - (260 * Math.exp(-x * 40)) / 40 + 1500 * x * x)) * Math.exp(-x * 26), 0.5),
    0.3,
    0.25,
  ),
};
const save = (tr, file, peak = 0.84) => {
  let m = 0;
  for (const c of tr) for (const v of c) m = Math.max(m, Math.abs(v));
  const g = peak / (m || 1),
    n = tr[0].length,
    b = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    b.writeInt16LE(Math.round(tr[0][i] * g * 32767), i * 4);
    b.writeInt16LE(Math.round(tr[1][i] * g * 32767), i * 4 + 2);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', R, '-ac', 2, '-i', '-', '-b:a', '192k', file], {
    input: b,
  });
  if (r.status) throw Error(String(r.stderr));
};
const dir = process.argv[2];
if (dir === '--list') console.log(Object.keys(FX).join(', '));
else if (dir) {
  const f = path.join(dir, 'sound.json'),
    s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
  for (const [n, m] of Object.entries(s.music ?? {})) {
    const o = path.join(dir, 'music', n + '.mp3');
    if (!m.synth || fs.existsSync(o)) continue;
    const r = music(m.synth);
    save(r.out, o);
    console.log(`music/${n}.mp3`, r.note);
  }
  for (const [n, m] of Object.entries(s.sfx ?? {})) {
    const o = path.join(dir, 'sfx', n + '.mp3');
    if (!m.synth || fs.existsSync(o)) continue;
    if (!FX[m.synth]) {
      console.error(`effect "${m.synth}" does not exist: ${Object.keys(FX).join(', ')}`);
      process.exit(1);
    }
    seed = 7;
    save(FX[m.synth](), o);
    console.log(`sfx/${n}.mp3`);
  }
}
