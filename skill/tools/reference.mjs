// Studies a video the user gives you: rhythm, cuts, sound and a sheet to look at. For learning structure, never for reusing images or sound.
//   node reference.mjs <video file> [out dir]
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const [, , src, dst] = process.argv;
if (!src || !fs.existsSync(src)) {
  console.error('usage: node reference.mjs <video file> [out dir]');
  process.exit(1);
}
const out = dst ?? src.replace(/\.\w+$/, '') + '-reference',
  ff = (...a) => spawnSync('ffmpeg', ['-hide_banner', ...a], { encoding: 'utf8', maxBuffer: 1e9 }).stderr;
const p = JSON.parse(
    spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', src], { encoding: 'utf8' }).stdout ||
      '{}',
  ),
  v = p.streams?.find((s) => s.codec_type === 'video'),
  a = p.streams?.find((s) => s.codec_type === 'audio');
if (!v) {
  console.error('no video in', src);
  process.exit(1);
}
const T = +p.format.duration,
  sec = (n) => n.toFixed(1) + ' s',
  step = Math.max(0.5, T / 48),
  n = Math.floor(T / step);
fs.mkdirSync(out, { recursive: true });
const cuts = [
  ...ff('-i', src, '-an', '-vf', "scale=320:-2,select='gt(scene,0.3)',showinfo", '-f', 'null', '-').matchAll(/pts_time:(\S+)/g),
]
  .map((m) => +m[1])
  .filter((t, i, l) => !i || t - l[i - 1] > 0.2);
ff(
  '-y',
  '-i',
  src,
  '-vf',
  `fps=1/${step},scale=220:-2,tile=8x${Math.ceil(n / 8)}:padding=4`,
  '-frames:v',
  '1',
  path.join(out, 'sheet.jpg'),
);
ff('-y', '-t', '3', '-i', src, '-vf', 'fps=4,scale=260:-2,tile=6x2:padding=4', '-frames:v', '1', path.join(out, 'hook.jpg'));
const R = {
  file: path.basename(src),
  length: sec(T),
  size: `${v.width} x ${v.height}`,
  cuts: cuts.length,
  firstCut: cuts.length ? sec(cuts[0]) : 'none',
  averageScene: sec(T / (cuts.length + 1)),
  cutsAt: cuts.map((c) => +c.toFixed(1)),
};
if (a) {
  const L = ff('-i', src, '-vn', '-af', 'silencedetect=n=-38dB:d=0.3,ebur128', '-f', 'null', '-'),
    s = [...L.matchAll(/silence_start: (\S+)/g)].map((m) => Math.max(0, +m[1])),
    e = [...L.matchAll(/silence_end: (\S+)/g)].map((m) => +m[1]);
  R.loudness = `${
    L.split('Summary')
      .pop()
      .match(/I:\s+(\S+)/)?.[1]
  } LUFS`;
  R.soundStarts = sec(s[0] < 0.05 ? (e[0] ?? T) : 0);
  R.pauses = s.length;
} else R.loudness = 'no sound';
fs.writeFileSync(path.join(out, 'measures.json'), JSON.stringify(R, null, 2) + '\n');
console.log(
  Object.entries(R)
    .map(([k, x]) => `${k}: ${x}`)
    .join('\n'),
);
console.log(
  `\nNow OPEN ${path.join(out, 'hook.jpg')} (first 3 s) and ${path.join(out, 'sheet.jpg')} (one frame every ${sec(step)}).\nSpeech: uv run tools/voice/align.py ${src}\nMotion without a cut is not counted: look at the sheet before calling it slow.`,
);
