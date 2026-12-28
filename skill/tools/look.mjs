// Finds moments that may look strange, and prints sheets for the agent to LOOK at. It suspects; the eye decides.
//   node look.mjs <project dir | animation.html> [seconds]      add ?lang=es to the path of the scene for another language
// look.jpg: one frame per second WITHOUT the caption (does the image explain itself?). suspects.jpg: the flagged moments.
import { openPage } from './page.mjs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
let [, , src, dur] = process.argv;
if (!src) {
  console.error('usage: node look.mjs <project dir | animation.html> [seconds]');
  process.exit(1);
}
const html = /\.html(\?|$)/.test(src) ? src : path.join(src, 'studio/anim/animation.html'),
  out = path.join(path.dirname(html.split('?')[0]), '../out');
fs.mkdirSync(out, { recursive: true });
const FPS = 4,
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'look-')),
  W = 54,
  H = 96,
  info = [],
  N = [0, 1, 2, 3],
  f = (i) => path.join(tmp, String(i).padStart(4, '0') + '.png');
let count = 0;
await Promise.all(
  N.map(async (k) => {
    const p = await openPage(html);
    dur = +(dur || (await p.page.evaluate(() => window.TOTAL)));
    count = Math.floor(dur * FPS);
    await p.page.addStyleTag({ content: '#cap{visibility:hidden!important}#cap *{visibility:hidden!important}' });
    for (let i = k; i < count; i += N.length) {
      fs.writeFileSync(f(i), await p.shot(i / FPS));
      info[i] = await p.page.evaluate(() => {
        // text that is half covered by something else, and text too small for a phone
        const o = [],
          vis = (e) => {
            let v = 1;
            for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
              const s = getComputedStyle(n);
              if (s.visibility === 'hidden' || s.display === 'none') return 0;
              v *= +s.opacity;
            }
            return v;
          };
        for (const e of document.querySelectorAll('#stage *')) {
          if (
            e.closest('#cap,.kb,.sbar,svg') ||
            ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) ||
            vis(e) < 0.6
          )
            continue;
          const g = document.createRange();
          g.selectNodeContents(e);
          const r = g.getBoundingClientRect();
          if (r.width < 8 || r.left < 0 || r.right > 1080 || r.top < 0 || r.bottom > 1400) continue;
          let hit = 0;
          for (let i = 1; i < 8; i++) {
            const x = document.elementFromPoint(r.left + (r.width * i) / 8, r.top + r.height / 2);
            if (x && (e.contains(x) || x.contains(e))) hit++;
          }
          const px =
              parseFloat(getComputedStyle(e).fontSize) * (e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1),
            text = e.textContent.trim().slice(0, 36);
          if (hit > 0 && hit < 6) o.push(['covered', text]);
          if (px < 25) o.push(['small', text, Math.round(px)]);
        }
        return o;
      });
      info[i].push(
        ...(await p.page.evaluate(`typeof M!=='undefined'&&M.people?.review?M.people.review(${i / FPS}):[]`)).map(
          ([who, what]) => ['people', `${who}: ${what}`],
        ),
      );
    } // characters: hands, limits, frame, overlaps
    await p.close();
  }),
);
const raw = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      path.join(tmp, '%04d.png'),
      '-vf',
      `scale=${W}:${H}:flags=area`,
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-',
    ],
    { maxBuffer: 1e9 },
  ).stdout,
  S = W * H * 3,
  at = (i) => raw.subarray(i * S, (i + 1) * S);
const flags = [],
  hold = (test, min, say) => {
    let s = -1;
    for (let i = 0; i <= count; i++) {
      const on = i < count && test(i);
      if (on && s < 0) s = i;
      if (!on && s >= 0) {
        if ((i - s) / FPS >= min) flags.push([Math.floor((s + i) / 2) / FPS, say(s / FPS, i / FPS, Math.floor((s + i) / 2))]);
        s = -1;
      }
    }
  };
const diff = (a, b) => {
    let d = 0;
    for (let i = 0; i < S; i++) d += Math.abs(a[i] - b[i]);
    return d / S;
  },
  last = dur - 3;
hold(
  (i) => i > 0 && i / FPS < last && diff(at(i), at(i - 1)) < 0.22,
  1.75,
  (a, b) => `still from ${a} to ${b} s: nothing moves`,
);
const flat = [];
for (let i = 0; i < count; i++) {
  const p = at(i),
    m = new Map();
  for (let k = 0; k < S; k += 3) {
    const r = p[k],
      g = p[k + 1],
      b = p[k + 2],
      hi = Math.max(r, g, b),
      lo = Math.min(r, g, b);
    if (hi - lo < 60) continue;
    const q = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    m.set(q, (m.get(q) ?? 0) + 1);
  }
  const c = [...m].sort((x, y) => y[1] - x[1])[0]?.[0];
  let n = 0;
  if (c !== undefined) {
    const R = (c >> 8) * 17,
      G = ((c >> 4) & 15) * 17,
      B = (c & 15) * 17;
    for (let k = 0; k < S; k += 3) if (Math.abs(p[k] - R) + Math.abs(p[k + 1] - G) + Math.abs(p[k + 2] - B) < 66) n++;
  }
  flat[i] = { n: n / (W * H) };
}
hold(
  (i) => flat[i].n > 0.22 && flat[i].n < 0.72,
  1,
  (a, b, m) =>
    `flat patch of color (${Math.round(flat[m].n * 100)}% of the screen) from ${a} to ${b} s: can you tell what object it is?`,
);
const busy = Array.from({ length: count }, (_, i) => {
  const p = at(i);
  let e = 0;
  for (let y = 1; y < H * 0.74; y++)
    for (let x = 1; x < W; x++) {
      const k = (y * W + x) * 3;
      e += Math.abs(p[k] - p[k - 3]) + Math.abs(p[k + 1] - p[k + 1 - W * 3]) > 14 ? 1 : 0;
    }
  return e / (W * H * 0.74);
});
hold(
  (i) => busy[i] < 0.012,
  0.5,
  (a, b) => `almost empty from ${a} to ${b} s: the voice speaks and the screen shows nothing`,
);
const texts = (kind, min, say) => {
  const seen = new Map();
  info.forEach((l, i) =>
    l
      .filter((x) => x[0] === kind)
      .forEach((x) => {
        const s = seen.get(x[1]) ?? { a: i, n: 0, px: x[2] };
        s.n++;
        s.last = i;
        seen.set(x[1], s);
      }),
  );
  [...seen]
    .filter(([, s]) => s.n / FPS >= min)
    .sort((x, y) => y[1].n - x[1].n)
    .slice(0, 4)
    .forEach(([t, s]) => flags.push([Math.floor((s.a + s.last) / 2) / FPS, say(t, s)]));
};
texts('covered', 0.75, (t, s) => `text half covered for ${(s.n / FPS).toFixed(1)} s: "${t}"`);
texts('small', 1, (t, s) => `small letters (${s.px} px): "${t}"`);
texts('people', 0.5, (t, s) => `${t} (${(s.n / FPS).toFixed(1)} s, first at ${s.a / FPS} s)`);
const sheet = (list, file, cols, cw) => {
  const d = fs.mkdtempSync(path.join(tmp, 's'));
  list.forEach((t, i) =>
    spawnSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-i',
      f(Math.min(count - 1, Math.round(t * FPS))),
      '-vf',
      `scale=${cw}:-2,drawbox=0:0:66:26:black@.7:fill,drawtext=text='${t}':x=6:y=4:fontsize=18:fontcolor=white`,
      path.join(d, String(i).padStart(3, '0') + '.png'),
    ]),
  );
  spawnSync('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-i',
    path.join(d, '%03d.png'),
    '-vf',
    `tile=${cols}x${Math.ceil(list.length / cols)}:padding=6:color=0x1a1f3a`,
    '-frames:v',
    '1',
    file,
  ]);
};
sheet(
  Array.from({ length: Math.ceil(dur) }, (_, i) => i),
  path.join(out, 'look.jpg'),
  8,
  240,
);
flags.sort((a, b) => a[0] - b[0]);
const sus = path.join(out, 'suspects.jpg');
fs.rmSync(sus, { force: true });
if (flags.length) {
  sheet([...new Set(flags.map((x) => x[0]))].slice(0, 24), sus, Math.min(6, flags.length), 320);
  console.log(`${flags.length} moments to look at:`);
  flags.forEach(([t, s]) => console.log(`  ${t}s  ${s}`));
} else console.log('nothing suspicious by measurement');
fs.rmSync(tmp, { recursive: true });
console.log(
  `\nNow OPEN ${path.join(out, 'look.jpg')}${flags.length ? ' and suspects.jpg' : ''}. The caption is hidden on purpose: name the main object of each frame in two words.\nIf you hesitate, the viewer will not understand it either: change the scene.`,
);
