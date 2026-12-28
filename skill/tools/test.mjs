// Quick check of the repository, before a pull request: npm test
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  T = (f) => path.join(S, 'tools', f),
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-')),
  bad = [];
const run = (name, cmd, ...a) =>
  new Promise((ok) => {
    const p = spawn(cmd, a, { cwd: S });
    let o = '';
    p.stdout.on('data', (d) => (o += d));
    p.stderr.on('data', (d) => (o += d));
    p.on('close', (c) => {
      console.log(c ? '✗' : '✓', name);
      if (c) {
        bad.push(name);
        console.log(o.trim().split('\n').slice(0, 8).join('\n'));
      }
      ok();
    });
  });
const js = ['motor', 'motor/people', 'tools'].flatMap((d) =>
  fs
    .readdirSync(path.join(S, d))
    .filter((f) => /\.m?js$/.test(f))
    .map((f) => path.join(S, d, f)),
);
const demos = fs
  .readdirSync(path.join(S, 'examples'))
  .flatMap((b) => fs.readdirSync(path.join(S, 'examples', b, 'projects')).map((p) => path.join(S, 'examples', b, 'projects', p)));
await Promise.all([
  ...js.map((f) => run('syntax ' + path.basename(f), 'node', '--check', f)),
  run('characters: bones, feet and contact', 'node', T('people.test.mjs')),
  run(
    'syntax python',
    'python3',
    '-c',
    `import ast,glob;[ast.parse(open(f,encoding='utf-8').read()) for f in glob.glob('tools/voice/*.py')]`,
  ),
]);
await Promise.all(
  demos.map(async (d) => {
    await run('sounds ' + path.basename(d), 'node', T('synth.mjs'), d);
    await Promise.all(
      ['', '.pt-br']
        .filter((x) => fs.existsSync(path.join(d, `studio/mix${x}.json`)))
        .flatMap((x) => {
          const n = path.basename(d) + x,
            m = path.join(d, `studio/mix${x}.json`);
          return [
            run('mix ' + n, 'node', T('mix.mjs'), m, path.join(tmp, n + '.wav')),
            run(
              'no cut text ' + n,
              'node',
              T('check.mjs'),
              path.join(d, 'studio/anim/animation.html') + (x ? '?lang=pt-br' : ''),
              String(JSON.parse(fs.readFileSync(m)).total),
              '2',
            ),
            run('length ' + n, 'node', T('length.mjs'), path.join(d, `script${x}.txt`)),
          ];
        }),
    );
  }),
);
await run('new brand', 'node', T('brand.mjs'), path.join(tmp, 'brand'), 'Test', '--app', path.join(S, 'motor'));
await run('new project', 'node', T('new.mjs'), path.join(tmp, 'brand'), 'First video', '--style', 'paper');
await run('new language', 'node', T('language.mjs'), path.join(tmp, 'brand/projects/01-first-video'), 'es');
await Promise.all([
  run('render', 'node', T('make.mjs'), path.join(tmp, 'brand/projects/01-first-video')),
  run('styles', 'node', T('styles.mjs'), path.join(tmp, 'e.jpg')),
  run('parts catalog', 'node', T('sheet.mjs'), path.join(S, 'motor/parts.html'), path.join(tmp, 'p.jpg'), '0.9:7.9:1'),
  run('cast', 'node', T('cast.mjs'), path.join(S, 'examples/meet-the-cast'), path.join(tmp, 'cast.jpg'), '--style', 'paper'),
  run('people catalog', 'node', T('sheet.mjs'), path.join(S, 'motor/people.html'), path.join(tmp, 'c.jpg'), '0.9:15.9:1'),
]);
fs.rmSync(tmp, { recursive: true });
console.log(bad.length ? `\n${bad.length} failed` : '\nall good');
process.exit(bad.length ? 1 : 0);
