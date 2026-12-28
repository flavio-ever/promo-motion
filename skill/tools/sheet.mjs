// Contact sheet of exact moments: node sheet.mjs <animation.html> <out.jpg> <t1,t2,...|from:to:step> [cols=8] [cellWidth=250]
import { openPage } from './page.mjs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
const [, , h, out, spec, cols = 8, cw = 250] = process.argv;
let ts = spec.split(',').flatMap((s) => {
  const [a, b, c] = s.split(':').map(Number);
  if (b === undefined) return [a];
  const r = [];
  for (let t = a; t <= b + 1e-6; t += c) r.push(+t.toFixed(3));
  return r;
});
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
await Promise.all(
  [0, 1, 2, 3].map(async (k) => {
    if (k >= ts.length) return;
    const p = await openPage(h);
    for (let i = k; i < ts.length; i += 4)
      fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.png'), await p.shot(ts[i]));
    await p.close();
  }),
);
ts.forEach((t, i) => {
  const f = path.join(dir, String(i).padStart(3, '0') + '.png');
  spawnSync('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-i',
    f,
    '-vf',
    `scale=${cw}:-2,drawbox=0:0:62:24:black@.6:fill,drawtext=text='${t}':x=6:y=4:fontsize=17:fontcolor=white`,
    f.replace('.png', 't.png'),
  ]);
});
const r = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-i',
    path.join(dir, '%03dt.png'),
    '-vf',
    `tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6:color=0x1a1f3a`,
    '-frames:v',
    '1',
    out,
  ],
  { encoding: 'utf8' },
);
if (r.stderr) console.error(r.stderr);
fs.rmSync(dir, { recursive: true });
console.log(ts.length, 'cells ->', out);
