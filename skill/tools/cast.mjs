// The cast of a brand in one picture, with names, to show the user before producing.
//   node cast.mjs <brand folder | cast.js> cast.jpg [--style paper]
import { openPage } from './page.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [from, out] = process.argv.slice(2),
  i = process.argv.indexOf('--style'),
  style = i > 0 ? process.argv[i + 1] : '';
if (!from || !out) {
  console.error('usage: node cast.mjs <brand folder | cast.js> cast.jpg [--style paper]');
  process.exit(1);
}
const cast = from.endsWith('.js') ? path.resolve(from) : path.resolve(from, 'brand/cast.js');
if (!fs.existsSync(cast)) {
  console.error(`no ${cast}. Copy examples/meet-the-cast/brand/cast.js and change the people.`);
  process.exit(1);
}
const page = await openPage(
    path.join(path.dirname(fileURLToPath(import.meta.url)), '../motor/cast.html') +
      `?cast=${encodeURIComponent('file://' + cast)}&style=${style}`,
  ),
  png = await page.shot(0.9);
await page.close();
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-i', '-', '-frames:v', '1', '-q:v', '3', out], {
  input: png,
  encoding: 'utf8',
});
if (r.status) {
  console.error(r.stderr);
  process.exit(1);
}
console.log(`cast -> ${out}`);
