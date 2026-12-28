// Final sound from a small spec: voice + music (cut on the beat, ducked by the voice) + effects.
//   node mix.mjs <mix.json> <out.wav>      paths are relative to the spec file; voice, music and sfx are optional
// { "total":34, "voice":{"file":"v.mp3","delay":0.4},
//   "music":{"file":"m.mp3","cuts":[[from,to],...],"gain":-6,"fadeOut":1.2},
//   "sfx":[{"file":"a.mp3","at":1.2,"gain":-8,"trim":0.9}] }
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
const [, , spec, out] = process.argv,
  m = JSON.parse(fs.readFileSync(spec)),
  dir = path.dirname(path.resolve(spec)),
  T = m.total;
const inp = [],
  add = (f) => {
    inp.push('-i', path.join(dir, f));
    return inp.length / 2 - 1;
  };
const F = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo',
  g = [];
// the delay goes before loudnorm: after it, ffmpeg 9 drops most of the silence and the voice runs ahead of the picture
if (m.voice) {
  const v = add(m.voice.file),
    ms = Math.round((m.voice.delay ?? 0) * 1000);
  g.push(`[${v}:a]${F},adelay=${ms}|${ms},loudnorm=I=-13.6:TP=-1.5:LRA=11,${F},apad,atrim=0:${T},asplit=2[v][key]`);
}
if (m.music) {
  const mu = add(m.music.file),
    cuts = m.music.cuts ?? [[0, T]];
  g.push(`[${mu}:a]${F},asplit=${cuts.length}${cuts.map((_, i) => `[c${i}]`).join('')}`);
  cuts.forEach(([a, b], i) =>
    g.push(
      `[c${i}]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${(b - a - 0.006).toFixed(3)}:d=0.006[k${i}]`,
    ),
  );
  g.push(
    `${cuts.map((_, i) => `[k${i}]`).join('')}concat=n=${cuts.length}:v=0:a=1,volume=${m.music.gain ?? -6}dB,apad,atrim=0:${T},afade=t=in:d=0.4,afade=t=out:st=${T - (m.music.fadeOut ?? 1)}:d=${m.music.fadeOut ?? 1}[mu]`,
  );
  g.push(m.voice ? '[mu][key]sidechaincompress=threshold=0.04:ratio=4:attack=25:release=320[md]' : '[mu]anull[md]');
} else if (m.voice) g.push('[key]anullsink');
const names = (m.sfx ?? []).map((s, i) => {
  const k = add(s.file),
    at = Math.round(s.at * 1000);
  g.push(
    `[${k}:a]${F}${s.trim ? `,atrim=0:${s.trim},afade=t=out:st=${s.trim - 0.06}:d=0.06` : ''},volume=${s.gain ?? 0}dB,adelay=${at}|${at},apad,atrim=0:${T}[s${i}]`,
  );
  return `[s${i}]`;
});
const all = [m.voice && '[v]', m.music && '[md]', ...names].filter(Boolean);
if (!all.length) {
  g.push(`anullsrc=r=48000:cl=stereo,atrim=0:${T}[z]`);
  all.push('[z]');
}
g.push(
  `${all.join('')}amix=inputs=${all.length}:normalize=0:duration=longest,alimiter=limit=0.84:level=false,${F},atrim=0:${T}[a]`,
);
const r = spawnSync(
  'ffmpeg',
  ['-y', '-v', 'error', ...inp, '-filter_complex', g.join(';'), '-map', '[a]', '-c:a', 'pcm_s16le', out],
  { encoding: 'utf8' },
);
if (r.status) {
  console.error(r.stderr);
  process.exit(1);
}
const loud = () => {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' })
    .stderr.split('Summary')
    .pop();
  return [e.match(/I:\s+(\S+)/)[1], e.match(/Peak:\s+(\S+)/)[1]];
};
let level = loud();
if (!m.voice && all[0] !== '[z]' && +level[0] > -60) {
  // no voice to set the level: bring music and effects to the usual -14 LUFS of social video
  const t = out + '.wav',
    g2 = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-i',
        out,
        '-af',
        `volume=${(-14 - level[0]).toFixed(2)}dB,alimiter=limit=0.84:level=false,${F},atrim=0:${T}`,
        '-c:a',
        'pcm_s16le',
        t,
      ],
      { encoding: 'utf8' },
    );
  if (g2.status) {
    console.error(g2.stderr);
    process.exit(1);
  }
  fs.renameSync(t, out);
  level = loud();
}
console.log(out, 'LUFS', level[0], 'peak', level[1]);
