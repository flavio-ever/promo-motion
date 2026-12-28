// Word-timed captions from the ElevenLabs take: one cue per sentence, long ones split at a comma.
//   node cues.mjs <timing.json> <cues.js> [maxChars=46]
// With two or more roles in the take, each cue also says `who` is speaking.
import fs from 'node:fs';
import path from 'node:path';
const [, , src, dst, max = 46] = process.argv;
const d = JSON.parse(fs.readFileSync(src)),
  { characters: c, character_start_times_seconds: s, character_end_times_seconds: e } = d.alignment;
const json = (f) => {
    try {
      return JSON.parse(fs.readFileSync(f));
    } catch {
      return {};
    }
  },
  dir = path.dirname(src),
  from = json(path.join(dir, 'origin.json')).take;
const lines = json(path.join(from ? path.resolve(dir, from) : dir, 'take.json')).inputs ?? [],
  many = new Set(lines.map((l) => l.speaker)).size > 1;
const cues = [];
d.voice_segments.forEach((g, sg) => {
  const words = [],
    who = many ? lines[g.dialogue_input_index]?.speaker : undefined;
  let w = null;
  for (let i = g.character_start_index; i < g.character_end_index; i++) {
    if (/\s/.test(c[i])) {
      w = null;
      continue;
    }
    if (!w) words.push((w = ['', +s[i].toFixed(2), 0]));
    w[0] += c[i];
    w[2] = e[i];
  }
  let line = [];
  const flush = () => {
    if (line.length) cues.push({ s: line[0][1], e: +line.at(-1)[2].toFixed(2), sg, who, w: line.map((x) => [x[0], x[1]]) });
    line = [];
  };
  words.forEach((x) => {
    line.push(x);
    if (
      /[.?!]["”]?$/.test(x[0]) ||
      (/,$/.test(x[0]) && words.map((y) => y[0]).join(' ').length > max && line.map((y) => y[0]).join(' ').length > max / 2)
    )
      flush();
  });
  flush();
});
fs.writeFileSync(dst, `const CUES=${JSON.stringify(cues)};\n`);
cues.forEach((q, i) => console.log(i, q.sg, ...(q.who ? [q.who] : []), q.s, q.e, q.w.map((x) => x[0]).join(' ')));
