// How long will this script be, and does it fit? node length.mjs <script.txt> [--type ad] [--target 20] [--language es]
// An estimate before spending on voice: words, the breath after each sentence, and time to start and to close.
// Measured on the examples in this repository it lands within about 15%; numbers written as digits count as they are spoken.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// words per second while speaking, and seconds of breath per sentence
const PACE = { pt: [2.85, 0.35], en: [3.1, 0.4], es: [3, 0.35] },
  EDGES = 2;
export const TYPES = {
  ad: [15, 40],
  explainer: [30, 60],
  tutorial: [20, 45],
  data: [30, 60],
  documentary: [45, 90],
  launch: [20, 40],
};
const spoken = (n) =>
  n.split(/(?=(?:\d{3})+$)/).reduce((s, g, i, a) => {
    const d = g.replace(/0/g, '').length;
    return s + (d ? d * 2 - 1 : 0) + (i < a.length - 1 && d ? 1 : 0);
  }, 0) || 1;
const count = (s) =>
  s
    .split(/\s+/)
    .filter((w) => /[\p{L}\d]/u.test(w))
    .reduce((n, w) => {
      const d = w.match(/\d+/g);
      return n + (d ? d.reduce((k, x) => k + spoken(x), 0) + (/[a-z%$]/i.test(w.replace(/\d/g, '')) ? 1 : 0) : 1);
    }, 0);
export function measure(text, lang = 'en') {
  const [rate, breath] = PACE[lang.slice(0, 2)] ?? PACE.en;
  const ideas = text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\[[^\]]*\]/g, '').trim())
    .filter(Boolean)
    .map((p) => {
      const S = p.split(/(?<=[.!?…])\s+/).filter((s) => /[\p{L}\d]/u.test(s)),
        w = S.map(count),
        n = w.reduce((a, b) => a + b, 0);
      return {
        text: p.replace(/\s+/g, ' '),
        words: n,
        seconds: n / rate + S.length * breath,
        long: S.filter((_, i) => w[i] > 14),
      };
    });
  const words = ideas.reduce((s, i) => s + i.words, 0),
    voice = ideas.reduce((s, i) => s + i.seconds, 0);
  return { ideas, words, voice, total: voice + EDGES, rate, breath };
}
// a script without a language in its name is in the language of the scene beside it
const home = (f) => {
  try {
    return fs
      .readFileSync(path.join(path.dirname(f), 'studio/anim/animation.html'), 'utf8')
      .match(/<html[^>]*\slang="([^"]+)"/)[1]
      .toLowerCase();
  } catch {
    return 'en';
  }
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    opt = (n, d) => {
      const k = a.indexOf(n);
      return k < 0 ? d : a.splice(k, 2)[1];
    },
    kind = opt('--type', 'ad'),
    goal = +opt('--target', 0),
    file = a.find((x) => !x.startsWith('--') && fs.existsSync(x)),
    lang = opt('--language', file?.match(/\.([a-z]{2})(?:-[a-z]+)?\.txt$/)?.[1] ?? home(file));
  if (!file || !TYPES[kind]) {
    console.error(
      `usage: node length.mjs <script.txt> [--type ${Object.keys(TYPES).join('|')}] [--target seconds] [--language en]`,
    );
    process.exit(1);
  }
  const m = measure(fs.readFileSync(file, 'utf8'), lang),
    [lo, hi] = TYPES[kind],
    r = Math.round,
    say = [],
    n = m.ideas.length;
  for (const [i, x] of m.ideas.entries())
    console.log(
      `${String(i + 1).padStart(2)}. ${x.seconds.toFixed(1).padStart(4)} s  ${x.text.length > 74 ? x.text.slice(0, 73) + '…' : x.text}`,
    );
  console.log(`\n${m.words} spoken words, ${n} ideas: about ${r(m.total)} s (${r(m.total * 0.87)} to ${r(m.total * 1.13)})`);
  for (const [i, x] of m.ideas.entries()) {
    if (x.seconds > 7)
      say.push(`idea ${i + 1} takes ${r(x.seconds)} s: two ideas in one paragraph, or the image must change in the middle`);
    for (const s of x.long) say.push(`long sentence, needs a second breath: "${s.slice(0, 60)}${s.length > 60 ? '…' : ''}"`);
  }
  const max = goal || hi,
    over = m.total - max,
    cut = r((over * m.words) / m.voice);
  if (m.total > max * 1.5)
    say.push(
      `too much for ${max} s: this is ${Math.ceil(m.total / max)} videos. Choose the strongest pain for the first and keep the rest for the next`,
    );
  else if (m.total > max * 1.08)
    say.push(
      `${r(over)} s over ${max} s: cut about ${cut} words${goal && m.total <= hi ? `, or let the video have ${r(m.total)} s` : ''}. Do not speed the voice up beyond 1.1x`,
    );
  else if (goal && m.total < goal * 0.75)
    say.push(`the script ends at ${r(m.total)} s, before ${goal} s: deliver it short, do not pad it`);
  if (!goal && m.total < lo)
    say.push(`shorter than usual for "${kind}" (${lo} to ${hi} s): fine if the story is complete, check that the proof is there`);
  console.log(
    say.length
      ? say.map((s) => '! ' + s).join('\n')
      : `fits${goal ? ` in ${goal} s` : ''}. Recommend ${r(m.total)} s: the content decides the length`,
  );
}
