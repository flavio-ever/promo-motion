// Gallery of the visual styles: the same scene in each folder of styles/.
//   node styles.mjs                 names and when to use each one
//   node styles.mjs gallery.jpg     draws them side by side (add --pt for Portuguese)
//   node styles.mjs use paper <project>   puts a style in a project, or changes it
import { openPage } from './page.mjs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '../styles');
export function useStyle(dir, id) {
  const from = path.join(D, id),
    A = path.join(dir, 'studio/anim'),
    H = path.join(A, 'animation.html'),
    J = path.join(dir, 'project.json');
  if (!/^[a-z0-9-]+$/.test(id) || !fs.existsSync(path.join(from, 'style.css')))
    throw Error(`no style "${id}"; see: node styles.mjs`);
  fs.rmSync(path.join(A, 'style'), { recursive: true, force: true });
  fs.cpSync(from, path.join(A, 'style'), { recursive: true });
  const h = fs.readFileSync(H, 'utf8');
  if (!h.includes('style/style.css')) {
    const n = h.replace(/(<link[^>]*brand\.css"[^>]*>)/, '$1<link rel="stylesheet" href="style/style.css">');
    if (n === h) throw Error('no brand.css link in ' + H);
    fs.writeFileSync(H, n);
  }
  const p = JSON.parse(fs.readFileSync(J));
  p.style = id;
  fs.writeFileSync(J, JSON.stringify(p, null, 2) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
async function main() {
  if (process.argv[2] === 'use') {
    const [id, dir] = process.argv.slice(3);
    if (!dir) {
      console.error('usage: node styles.mjs use <style> <project>');
      process.exit(1);
    }
    try {
      useStyle(dir, id);
      console.log(`${id} -> ${dir}. Look at the frames again: text sizes changed.`);
    } catch (e) {
      console.error('✗', e.message);
      process.exit(1);
    }
    return;
  }
  const out = process.argv[2],
    pt = process.argv.includes('--pt');
  const all = fs
    .readdirSync(D, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ id: d.name, ...JSON.parse(fs.readFileSync(path.join(D, d.name, 'style.json'))) }))
    .sort((a, b) => (a.id !== 'clean') - (b.id !== 'clean') || a.id.localeCompare(b.id));
  for (const s of all) {
    const css = fs.readFileSync(path.join(D, s.id, 'style.css'), 'utf8'),
      bad = [
        !/^[a-z0-9-]+$/.test(s.id) && 'folder name',
        !s.name && 'name',
        !s.use && 'use',
        !s.avoid && 'avoid',
        !s.author && 'author',
        /url\(["']?https?:/.test(css) && 'loads something from the internet',
        /@keyframes|animation:|transition:/.test(css) && 'CSS animation: time belongs to seek(t)',
        fs.existsSync(path.join(D, s.id, 'font.woff2')) &&
          !fs.existsSync(path.join(D, s.id, 'OFL.txt')) &&
          'font without its license',
      ].filter(Boolean);
    if (bad.length) {
      console.error(`✗ ${s.id}: ${bad.join(', ')}`);
      process.exitCode = 1;
    }
  }
  if (!out || out === '--pt')
    console.log(
      all
        .map(
          (s) =>
            `${s.id.padEnd(10)} ${(pt && s.pt?.use) || s.use}. ${pt ? 'Evite' : 'Avoid'}: ${(pt && s.pt?.avoid) || s.avoid}.`,
        )
        .join('\n'),
    );
  else {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'est-')),
      q = [...all.entries()];
    await Promise.all(
      [0, 1, 2, 3].map(async () => {
        for (let e; (e = q.shift());) {
          const [i, s] = e,
            p = await openPage(path.join(D, 'scene.html') + `?style=${s.id}${pt ? '&lang=pt-br' : ''}`);
          fs.writeFileSync(path.join(tmp, `${i}.png`), await p.shot(1.1));
          await p.close();
        }
      }),
    );
    const r = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-i',
        path.join(tmp, '%d.png'),
        '-vf',
        `scale=360:-2,tile=${all.length % 3 ? 4 : 3}x${Math.ceil(all.length / (all.length % 3 ? 4 : 3))}:padding=14:color=white`,
        '-frames:v',
        '1',
        '-q:v',
        '3',
        out,
      ],
      { encoding: 'utf8' },
    );
    if (r.stderr) console.error(r.stderr);
    fs.rmSync(tmp, { recursive: true });
    console.log(all.map((s) => s.id).join(', '), '->', out);
  }
}
