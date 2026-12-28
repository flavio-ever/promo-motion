// Deterministic render of an animation.html, straight to MP4 (or to PNG frames).
//   node render.mjs <animation.html> <out.mp4|frames dir> <totalFrames> [fps=30] [workers=5] [audio.wav]
// Pages draw on the GPU in parallel; frames go to ffmpeg in order through a pipe, without touching the disk.
import { openPage } from './page.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import fs from 'node:fs';
const [, , html, out, n, f = 30, k = 5, audio] = process.argv,
  total = +n,
  fps = +f,
  workers = +k;
if (!html || !out || !total) {
  console.error('usage: node render.mjs <animation.html> <out.mp4|dir> <totalFrames> [fps] [workers] [audio]');
  process.exit(1);
}
const mp4 = out.endsWith('.mp4');
fs.mkdirSync(mp4 ? path.dirname(path.resolve(out)) : out, { recursive: true });
const t0 = Date.now(),
  ready = new Map();
let next = 0,
  sent = 0,
  ff,
  closed,
  flushing = Promise.resolve();
if (mp4) {
  ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-f',
      'image2pipe',
      '-c:v',
      'png',
      '-framerate',
      fps,
      '-i',
      '-',
      ...(audio ? ['-i', audio] : []),
      '-vf',
      'scale=out_color_matrix=bt709',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '17',
      '-pix_fmt',
      'yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      ...(audio ? ['-af', 'apad', '-c:a', 'aac', '-b:a', '192k'] : []),
      '-t',
      String(total / fps),
      '-movflags',
      '+faststart',
      out,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  closed = once(ff, 'close');
  ff.stdin.on('error', () => {});
}
const flush = async () => {
  while (ready.has(sent)) {
    const b = ready.get(sent);
    ready.delete(sent);
    sent++;
    if (!ff.stdin.write(b)) await Promise.race([once(ff.stdin, 'drain'), closed]);
  }
};
await Promise.all(
  Array.from({ length: workers }, async () => {
    const p = await openPage(html);
    while (next < total) {
      if (mp4 && next - sent > 90) {
        await flushing;
        await new Promise((r) => setTimeout(r, 5));
        continue;
      } // keep memory flat
      const i = next++;
      const buf = await p.shot(i / fps);
      if (mp4) {
        ready.set(i, buf);
        flushing = flushing.then(flush);
      } else await fs.promises.writeFile(path.join(out, String(i).padStart(4, '0') + '.png'), buf);
    }
    await p.close();
  }),
);
if (mp4) {
  await flushing;
  ff.stdin.end();
  const [code] = await closed;
  if (code || sent !== total) {
    console.error(`ffmpeg ${code}, ${sent}/${total} frames`);
    process.exit(1);
  }
}
console.log(`${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${out}`);
