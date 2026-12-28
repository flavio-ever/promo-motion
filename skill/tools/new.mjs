// Next video of a brand: node new.mjs <brand folder> <slug> [base|example] [--style paper]
// The style comes from styles/ (node styles.mjs lists them); without --style, the brand's own (brand.json) or clean.
// <brand folder> has brand/ (made by brand.mjs). Creates projects/NN-slug, numbered, with the motor, the brand and the player.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { info } from './info.mjs';
import { useStyle } from './styles.mjs';
const a = process.argv.slice(2),
  k = a.indexOf('--style'),
  style = k >= 0 ? a.splice(k, 2)[1] : '',
  [root, name, scene = 'base'] = a,
  S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  B = path.join(root ?? '', 'brand');
if (!root || !name || !fs.existsSync(path.join(B, 'brand.css'))) {
  console.error(
    `usage: node new.mjs <brand folder> <theme> [base|example] [--style paper]${root ? `\nno ${path.join(B, 'brand.css')}; create the brand first: node brand.mjs ${root} "Name"` : ''}`,
  );
  process.exit(1);
}
const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^\d+-/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, ''),
  P = path.join(root, 'projects');
fs.mkdirSync(P, { recursive: true });
const n = Math.max(0, ...fs.readdirSync(P).map((d) => parseInt(d) || 0)) + 1,
  dst = path.join(P, String(n).padStart(2, '0') + '-' + slug),
  A = path.join(dst, 'studio/anim');
const brand = JSON.parse(fs.readFileSync(path.join(B, 'brand.json'))),
  put = (f, s) => fs.writeFileSync(path.join(dst, f), s),
  cp = (a, b) => fs.cpSync(a, path.join(A, b), { recursive: true });
for (const d of ['music', 'sfx', 'studio/out', 'studio/anim/motor']) fs.mkdirSync(path.join(dst, d), { recursive: true });
for (const f of ['motor.css', 'motor.js', 'player.js', 'people.js', 'people']) cp(path.join(S, 'motor', f), 'motor/' + f);
cp(path.join(B, 'brand.css'), 'brand.css');
for (const d of ['fonts', 'marks']) if (fs.existsSync(path.join(B, d))) cp(path.join(B, d), d);
const E = path.join(S, 'examples/regar/projects/01-thirsty-plant'),
  ex = scene === 'example';
const html = fs
  .readFileSync(ex ? path.join(E, 'studio/anim/animation.html') : path.join(S, 'motor/base.html'), 'utf8')
  .replaceAll('../../../../../../motor/', 'motor/')
  .replaceAll('../../../../brand/', '')
  .replace(/(<html[^>]*\slang=")[^"]+/, `$1${brand.language || 'en'}`)
  .replace(/data-app="[^"]*"/, `data-app="${brand.name}"`)
  .replaceAll('BRAND', brand.name)
  .replaceAll('example.com', brand.site || 'example.com');
put('studio/anim/animation.html', html);
if (ex) {
  for (const f of [
    'script.txt',
    'sound.json',
    'studio/mix.json',
    'studio/anim/cues.js',
    'studio/mix.pt-br.json',
    'studio/anim/cues.pt-br.js',
    'script.pt-br.txt',
  ])
    fs.copyFileSync(path.join(E, f), path.join(dst, f));
} else {
  put('studio/anim/cues.js', 'const CUES=[];\n');
  put('script.txt', 'First line: the pain, as an action.\n\nEach paragraph is one stretch of voice.\n');
  put(
    'sound.json',
    JSON.stringify(
      {
        music: { track1: { synth: { bpm: 100, seconds: 8, lift: 2.6, key: 'D' } } },
        sfx: { notice: { synth: 'notice' }, tap: { synth: 'tap' } },
      },
      null,
      2,
    ) + '\n',
  );
  put(
    'studio/mix.json',
    JSON.stringify(
      {
        total: 8,
        music: { file: '../music/track1.mp3', gain: -8, fadeOut: 0.6 },
        sfx: [
          { file: '../sfx/notice.mp3', at: 0.1, gain: -10 },
          { file: '../sfx/tap.mp3', at: 4.2, gain: -8 },
        ],
      },
      null,
      2,
    ) + '\n',
  );
}
put(
  'project.json',
  JSON.stringify(
    {
      title: name,
      status: 'Draft',
      theme: '',
      pain: '',
      hook: '',
      turn: '',
      sources: [],
      scenes: [],
      publish: { TikTok: '', Shorts: '', Cover: '' },
    },
    null,
    2,
  ) + '\n',
);
try {
  useStyle(dst, style || brand.style || 'clean');
} catch (e) {
  fs.rmSync(dst, { recursive: true });
  console.error('✗', e.message);
  process.exit(1);
}
info(dst);
console.log('created', dst);
