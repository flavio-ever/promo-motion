// Shorter voice take without re-generating: trims long pauses, speeds up slightly, remaps the word timing.
//   node tighten.mjs <take dir> <out dir> [maxPause=0.24] [tempo=1.06] [keep=afterSecond:pause,...]
// keep: a pause that should stay longer, or grow to give the scene time, picked by the moment it starts in the ORIGINAL take (±0.5 s).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const [, , src, dst, mp = 0.24, tp = 1.06, kp = ''] = process.argv,
  max = +mp,
  tempo = +tp;
const keep = kp
  .split(',')
  .filter(Boolean)
  .map((k) => k.split(':').map(Number));
const file = path.join(src, 'voice.mp3'),
  log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=n=-38dB:d=0.1', '-f', 'null', '-'], {
    encoding: 'utf8',
  }).stderr;
const st = [...log.matchAll(/silence_start: (\S+)/g)].map((m) => Math.max(0, +m[1])),
  en = [...log.matchAll(/silence_end: (\S+)/g)].map((m) => +m[1]);
const cuts = [],
  grow = []; // [from, to] removed from the middle of each long pause; [at, seconds] of silence added
en.forEach((b, i) => {
  const a = st[i],
    k = keep.find(
      ([x]) => i === st.reduce((n, s, j) => (Math.abs(s - x) < Math.abs(st[n] - x) ? j : n), 0) && Math.abs(x - a) < 0.5,
    ),
    lim = k ? k[1] : max,
    extra = b - a - lim;
  if (extra > 0.02) cuts.push([a + lim * 0.55, a + lim * 0.55 + extra]);
  else if (k && extra < -0.02) grow.push([(a + b) / 2, -extra]);
});
const segs = [];
let p = 0;
for (const [a, b, pad] of [...cuts, ...grow.map(([a, s]) => [a, a, s])].sort((x, y) => x[0] - y[0])) {
  segs.push([p, a, pad]);
  p = b;
}
segs.push([p, 1e4]);
const g = [
  `[0:a]asplit=${segs.length}${segs.map((_, i) => `[i${i}]`).join('')}`,
  ...segs.map(
    ([a, b, pad], i) =>
      `[i${i}]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.008${b < 1e4 ? `,afade=t=out:st=${b - a - 0.008}:d=0.008` : ''}${pad ? `,apad=pad_dur=${pad}` : ''}[o${i}]`,
  ),
  `${segs.map((_, i) => `[o${i}]`).join('')}concat=n=${segs.length}:v=0:a=1,atempo=${tempo}[a]`,
];
fs.mkdirSync(dst, { recursive: true });
const r = spawnSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-i', file, '-filter_complex', g.join(';'), '-map', '[a]', '-b:a', '192k', path.join(dst, 'voice.mp3')],
  { encoding: 'utf8' },
);
if (r.status) {
  console.error(r.stderr);
  process.exit(1);
}
const map = (t) =>
  (t - cuts.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0) + grow.reduce((s, [a, d]) => s + (t > a ? d : 0), 0)) /
  tempo;
const j = JSON.parse(fs.readFileSync(path.join(src, 'timing.json')));
for (const k of ['alignment', 'normalized_alignment'])
  if (j[k])
    for (const f of ['character_start_times_seconds', 'character_end_times_seconds'])
      j[k][f] = j[k][f].map((t) => +map(t).toFixed(3));
fs.writeFileSync(path.join(dst, 'timing.json'), JSON.stringify(j));
fs.writeFileSync(path.join(dst, 'origin.json'), JSON.stringify({ take: path.relative(dst, src), tempo, maxPause: max }) + '\n');
console.log(
  `${cuts.length} pauses trimmed, ${grow.length} grown, tempo ${tempo}: ${map(j.alignment.character_end_times_seconds.at(-1)).toFixed(2)}s`,
);
