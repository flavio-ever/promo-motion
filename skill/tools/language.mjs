// Another language in the same project: node language.mjs <project> es
// Creates the files with the suffix .es, ready to translate. Nothing is overwritten and the scene stays one.
import path from 'node:path';
import fs from 'node:fs';
const [dir, lang] = process.argv.slice(2),
  J = dir && path.join(dir, 'project.json');
if (!lang || !/^[a-z]{2}(-[a-z]{2})?$/.test(lang) || !fs.existsSync(J)) {
  console.error('usage: node language.mjs <project> <es|fr|pt-br…>');
  process.exit(1);
}
const A = path.join(dir, 'studio/anim'),
  H = path.join(A, 'animation.html'),
  M = path.join(A, 'motor/motor.js'),
  made = [],
  add = (f, s) => {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) {
      fs.writeFileSync(p, s);
      made.push(f);
    }
  };
let h = fs.readFileSync(H, 'utf8');
const home = h.match(/<html[^>]*\slang="(\w+)/)?.[1] ?? 'en';
if (new RegExp(`<html[^>]*lang="${lang}"`, 'i').test(h)) {
  console.error(`the video is already in ${lang}`);
  process.exit(1);
}
if (fs.existsSync(M) && !fs.readFileSync(M, 'utf8').includes('M.load') && !/load,\s*pick/.test(fs.readFileSync(M, 'utf8'))) {
  console.error(
    `this project has an older motor. Copy motor.js and motor.css from the skill to ${path.dirname(M)}, look at the frames again, then repeat`,
  );
  process.exit(1);
}
if (h.includes('<script src="cues.js"></script>')) {
  h = h.replace('<script src="cues.js"></script>', "<script>M.load('cues')</script>");
  fs.writeFileSync(H, h);
  made.push('animation.html now loads the captions of each language');
}
add(`script.${lang}.txt`, fs.readFileSync(path.join(dir, 'script.txt'), 'utf8'));
const mix = JSON.parse(fs.readFileSync(path.join(dir, 'studio/mix.json')));
if (mix.voice) mix.voice.file = `../voice-final.${lang}/voice.mp3`;
add(`studio/mix.${lang}.json`, JSON.stringify(mix, null, 2) + '\n');
add(`studio/anim/cues.${lang}.js`, 'const CUES=[];\n');
const p = JSON.parse(fs.readFileSync(J));
if (!p.languages?.[lang]) {
  p.languages = {
    ...p.languages,
    [lang]: { title: p.title, status: 'Draft', theme: '', pain: '', hook: '', turn: '', voice: '', scenes: [], publish: {} },
  };
  fs.writeFileSync(J, JSON.stringify(p, null, 2) + '\n');
  made.push(`project.json > languages.${lang}`);
}
console.log(`${made.join('\n') || 'everything was already there'}\n\nnext: translate script.${lang}.txt, make the voice in voice-final.${lang}/, then
  node tools/cues.mjs voice-final.${lang}/timing.json studio/anim/cues.${lang}.js
  in the scene: const {TOTAL,T,...X}=M.pick({${home}:{…},${lang.slice(0, 2)}:{…}})   times and texts of each language
  node tools/make.mjs <project> --language ${lang}`);
