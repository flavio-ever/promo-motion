// Finished video from a project, in one command: free sounds + check + mix, then render, review sheet and player data.
//   node make.mjs <project dir> [--language es] [--finished]     --finished also copies the MP4 to <brand>/finished/N-slug.mp4
// --language es uses mix.es.json, cues.es.js and animation.html?lang=es, and writes slug.es.mp4.
import { spawn } from 'node:child_process';
import { info as playerData } from './info.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const li = process.argv.indexOf('--language'),
  lang = li > 0 ? process.argv[li + 1] : '',
  X = lang ? '.' + lang : '';
const dir = path.resolve(process.argv[2] ?? '.'),
  here = path.dirname(fileURLToPath(import.meta.url)),
  st = path.join(dir, 'studio');
const html = path.join(st, 'anim/animation.html'),
  mix = path.join(st, `mix${X}.json`),
  url = html + (lang ? '?lang=' + lang : ''),
  out = path.join(st, 'out'),
  slug = path.basename(dir),
  t0 = Date.now();
for (const f of [html, mix])
  if (!fs.existsSync(f)) {
    console.error('missing', f);
    process.exit(1);
  }
const total = JSON.parse(fs.readFileSync(mix)).total,
  wav = path.join(out, `mix${X}.wav`),
  mp4 = path.join(out, slug + X + '.mp4');
fs.mkdirSync(out, { recursive: true });
const run = (cmd, ...a) =>
  new Promise((ok, no) => {
    const p = spawn(cmd, a, { stdio: ['ignore', 'pipe', 'inherit'] });
    let s = '';
    p.stdout.on('data', (d) => {
      s += d;
      process.stdout.write(d);
    });
    p.on('close', (c) => (c ? no(Error(`${path.basename(a[0] ?? cmd)} failed`)) : ok(s)));
  });
const tool = (n, ...a) => run('node', path.join(here, n), ...a.map(String));
try {
  await tool('synth.mjs', dir);
  const [, level] = await Promise.all([tool('check.mjs', url, total, 5), tool('mix.mjs', mix, wav)]);
  await Promise.all([
    tool('render.mjs', url, mp4, Math.round(total * 30), 30, 5, wav),
    run('ffmpeg', '-y', '-v', 'error', '-i', wav, '-b:a', '192k', path.join(st, `anim/preview${X}.mp3`)),
  ]);
  const info = await run(
    'ffprobe',
    '-v',
    'error',
    '-show_entries',
    'stream=codec_name,width,height,nb_frames,duration',
    '-of',
    'csv=p=0',
    mp4,
  );
  if (!info.includes(`1080,1920,`) || !info.includes(`,${Math.round(total * 30)}`) || !info.includes('aac'))
    throw Error('unexpected video: ' + info);
  await run(
    'ffmpeg',
    '-y',
    '-v',
    'error',
    '-i',
    mp4,
    '-vf',
    `fps=1,scale=200:-1,tile=8x${Math.ceil(total / 8)}:padding=4`,
    '-frames:v',
    '1',
    path.join(out, `review${X}.jpg`),
  );
  if (process.argv.includes('--finished')) {
    const p = path.join(dir, '../../finished');
    fs.mkdirSync(p, { recursive: true });
    fs.copyFileSync(mp4, path.join(p, slug.replace(/^0+/, '') + X + '.mp4'));
  }
  const seconds = Math.round((Date.now() - t0) / 1000),
    lufs = level.match(/LUFS (\S+)/)?.[1];
  fs.writeFileSync(path.join(out, `delivery${X}.json`), JSON.stringify({ seconds, lufs }) + '\n');
  playerData(dir);
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s: ${mp4}\nlook at ${path.join(out, `review${X}.jpg`)}`);
} catch (e) {
  console.error('✗', e.message);
  process.exit(1);
}
