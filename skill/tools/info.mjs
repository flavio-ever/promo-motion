// Everything the review player shows, collected from the project: node info.mjs <project dir>
// Reads project.json, the brand's brand.json, cues.js, mix.json, take.json, sound.json and the MP4; writes studio/anim/info.js.
// A project with other languages (project.json > languages) gets one file for each: info.es.js from cues.es.js, mix.es.json and so on.
// Also brings the project's player up to date: it is only the review screen and never enters the MP4. motor.js and motor.css stay as they are.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const json = (f, d = {}) => {
  try {
    return JSON.parse(fs.readFileSync(f));
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(`ignored ${f}: ${e.message}`);
    return d;
  }
};
const PT = {
  Theme: 'Tema',
  Pain: 'Dor',
  Hook: 'Gancho',
  Turn: 'Virada',
  Style: 'Estilo',
  Length: 'Duração',
  Size: 'Tamanho',
  Frames: 'Quadros',
  'Final file': 'Arquivo final',
  'Rendered on': 'Gravado em',
  Loudness: 'Volume geral',
  'Render time': 'Tempo de gravação',
  Voice: 'Voz',
  Source: 'Origem',
  'Voice ID': 'ID da voz',
  Roles: 'Papéis',
  Take: 'Tomada',
  'Made on': 'Gerada em',
  Adjustment: 'Ajuste',
  Pace: 'Ritmo',
  'Starts at': 'Começa em',
  File: 'Arquivo',
  Prompt: 'Pedido',
  'Lifts at': 'Sobe em',
  Parts: 'Trechos',
  Volume: 'Volume',
  Scene: 'Cena',
  Mix: 'Mixagem',
  Script: 'Roteiro',
  Video: 'Vídeo',
};
// loudness of a file as 0..1, `rate` values per second
const wave = (f, rate = 25) => {
  const b = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', '8000', '-'], {
      maxBuffer: 1e9,
    }).stdout,
    k = 8000 / rate,
    out = [];
  for (let i = 0; i + 1 < b.length / 2; i += k) {
    let m = 0;
    for (let j = i; j < i + k && j * 2 + 1 < b.length; j++) m = Math.max(m, Math.abs(b.readInt16LE(j * 2)));
    out.push(m / 32768);
  }
  return out;
};
export function info(dir) {
  const F = path.join(path.resolve(dir), 'studio/anim/animation.html'),
    home = ((fs.existsSync(F) && fs.readFileSync(F, 'utf8').match(/<html[^>]*\slang="([^"]+)"/)?.[1]) || 'en').toLowerCase();
  const langs = Object.keys(json(path.join(path.resolve(dir), 'project.json')).languages ?? {}).filter((l) =>
    fs.existsSync(path.join(path.dirname(F), `cues.${l}.js`)),
  );
  const all = [home, ...langs].map((l) => ({ id: l, name: l.slice(0, 2).toUpperCase() })),
    main = one(dir, '', home, all);
  for (const l of langs) one(dir, l, l, all);
  return main;
}
function one(dir, lang, tongue, all) {
  const X = lang ? '.' + lang : '',
    pt = tongue.startsWith('pt'),
    dec = (x) => (pt ? String(x).replace('.', ',') : String(x)),
    sec = (n) => dec(n.toFixed(1)) + ' s',
    day = (d) => new Date(d).toLocaleString(pt ? 'pt-BR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' });
  const L = (o) => (pt ? Object.fromEntries(Object.entries(o).map(([k, v]) => [PT[k] ?? k, v])) : o),
    w2 = (a, b) => (pt ? a : b);
  dir = path.resolve(dir);
  const st = path.join(dir, 'studio'),
    anim = path.join(st, 'anim'),
    slug = path.basename(dir),
    root = path.join(dir, '../..');
  const base = json(path.join(dir, 'project.json')),
    p = { ...base, ...(lang ? base.languages[lang] : {}) },
    b = json(path.join(root, 'brand/brand.json')),
    m = json(path.join(st, `mix${X}.json`), p.mix),
    sound = json(path.join(dir, 'sound.json')),
    T = m.total ?? p.total ?? 0,
    rate = 25;
  const cf = path.join(anim, `cues${X}.js`),
    cues = fs.existsSync(cf)
      ? JSON.parse(
          fs
            .readFileSync(cf, 'utf8')
            .replace(/^[^=]*=/, '')
            .replace(/;\s*$/, ''),
        )
      : [];
  const D = m.voice?.delay ?? p.delay ?? 0,
    up = (t) => +(t + D).toFixed(2);
  const I = {
    project: slug,
    language: tongue,
    languages: all.length > 1 ? all : undefined,
    title: p.title || slug,
    brand: p.brand ?? b.name,
    status: p.status,
    scenes: p.scenes,
    publish: p.publish,
    idea: L({ Theme: p.theme, Pain: p.pain, Hook: p.hook, Turn: p.turn, Style: p.style }),
    sources: [].concat(p.sources ?? []),
    lines: cues.map((c, i) => ({ s: up(c.s), e: up(c.e), sg: c.sg ?? i, who: c.who, w: c.w.map(([w, t]) => [w, up(t)]) })),
  };
  const mp4 = [path.join(st, 'out', slug + X + '.mp4'), path.join(root, 'finished', slug.replace(/^0+/, '') + X + '.mp4')].find(
      fs.existsSync,
    ),
    done = json(path.join(st, `out/delivery${X}.json`));
  I.data = {
    Length: sec(T),
    Size: '1080 x 1920, vertical',
    Frames: w2(`${Math.round(T * 30)} a 30 por segundo`, `${Math.round(T * 30)} at 30 per second`),
  };
  I.video = { fps: 30 };
  if (mp4) {
    const s = fs.statSync(mp4);
    Object.assign(I.data, {
      'Final file': `${dec((s.size / 1e6).toFixed(1))} MB`,
      'Rendered on': day(s.mtime),
      Loudness: done.lufs && `${dec(done.lufs)} LUFS`,
      'Render time': done.seconds && `${done.seconds} s`,
    });
  }
  const V = m.voice && path.resolve(st, m.voice.file),
    vd = V && path.dirname(V);
  if (V && fs.existsSync(V)) {
    const o = json(path.join(vd, 'origin.json')),
      td = o.take ? path.resolve(vd, o.take) : vd,
      take = json(path.join(td, 'take.json')),
      id = (take.inputs?.find((l) => l.speaker === 'narrator') ?? take.inputs?.[0])?.voice_id,
      roles = new Set((take.inputs ?? []).map((l) => l.speaker)),
      many = roles.size > 1 && roles,
      words = cues.reduce((s, c) => s + c.w.length, 0),
      len = cues.length ? cues.at(-1).e - cues[0].s : 0;
    I.narrator = {
      Voice: b.voice?.id === id || !id ? (p.voice ?? b.voice?.name) : p.voice,
      Source: take.model_id ? 'ElevenLabs, ' + take.model_id : (o.origin ?? w2('Gravação própria', 'Own recording')),
      'Voice ID': id,
      Roles: many ? [...many].join(', ') : '',
      Take: path.relative(dir, td),
      'Made on': fs.existsSync(path.join(td, 'voice.mp3')) ? day(fs.statSync(path.join(td, 'voice.mp3')).mtime) : '',
      Adjustment: o.tempo ? `${dec(o.tempo)}x, ${w2('pausas de até', 'pauses up to')} ${sec(o.maxPause)}` : '',
      Pace: len
        ? w2(
            `${words} palavras, ${dec((words / len).toFixed(1))} por segundo`,
            `${words} words, ${(words / len).toFixed(1)} per second`,
          )
        : '',
      'Starts at': sec(D),
    };
    I.waves = { voice: [...Array(Math.round(D * rate)).fill(0), ...wave(V, rate)] };
  } else if (cues.length)
    I.narrator = {
      Voice: w2('Sem narração; a legenda tem tempos escritos à mão', 'No narration; caption times written by hand'),
    };
  I.sound = {
    effects: (m.sfx ?? []).map((s) => ({ name: path.basename(s.file, path.extname(s.file)), at: s.at, gain: s.gain })),
  };
  const U = m.music && path.resolve(st, m.music.file);
  if (U && fs.existsSync(U)) {
    const n = path.basename(U, path.extname(U)),
      src = sound.music?.[n],
      w = wave(U, rate),
      cuts = m.music.cuts ?? [[0, T]],
      all = [];
    let at = 0;
    I.sound.parts = [];
    for (const [a, z] of cuts) {
      for (let i = Math.round(a * rate); i < Math.round(z * rate); i++) all.push(w[i] ?? 0);
      I.sound.parts.push([at, Math.min(T, at + z - a)]);
      at += z - a;
    }
    I.waves = { ...I.waves, music: all };
    I.sound.music = {
      File: path.relative(dir, U),
      Source: src?.synth
        ? w2('Sintetizador do motor (original)', 'Motor synthesizer (original)')
        : src?.prompt
          ? 'ElevenLabs Music'
          : p.music,
      Prompt: src?.prompt,
      Pace: src?.synth && `${src.synth.bpm ?? 100} ${w2('batidas por minuto', 'beats per minute')}`,
      'Lifts at': (src?.synth?.lift ?? p.lift) && sec(src?.synth?.lift ?? p.lift),
      Parts: cuts.map(([a, z]) => `${sec(a)} ${w2('a', 'to')} ${sec(z)}`).join(', '),
      Volume: `${m.music.gain ?? -6} dB, ${w2('abaixa quando há voz', 'ducks under the voice')}`,
    };
    if (!m.voice) I.sound.music.Volume = `${m.music.gain ?? -6} dB`;
  }
  for (const k of Object.keys(I.waves ?? {})) {
    const w = I.waves[k].slice(0, Math.round(T * rate)),
      top = Math.max(...w, 0.01);
    while (w.length < T * rate) w.push(0);
    I.waves[k] = w.map((v) => +(v / top).toFixed(2));
  }
  I.files = {
    Scene: 'studio/anim/animation.html',
    Mix: `studio/mix${X}.json`,
    Script: `script${X}.txt`,
    Video: mp4 && path.relative(dir, mp4),
  };
  for (const k of ['data', 'narrator', 'files']) if (I[k]) I[k] = L(I[k]);
  if (I.sound.music) I.sound.music = L(I.sound.music);
  const own = path.join(anim, 'motor/player.js'),
    latest = path.join(path.dirname(fileURLToPath(import.meta.url)), '../motor/player.js');
  if (fs.existsSync(own) && !fs.readFileSync(own).equals(fs.readFileSync(latest))) {
    fs.copyFileSync(latest, own);
    console.log('player updated');
  }
  fs.writeFileSync(path.join(anim, `info${X}.js`), `window.INFO=${JSON.stringify(I)};\n`);
  return I;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error('usage: node info.mjs <project dir>');
    process.exit(1);
  }
  const I = info(process.argv[2]);
  console.log(
    `info.js: ${I.lines.length} lines, ${I.sound.effects.length} effects${I.languages ? ', ' + I.languages.map((l) => l.name).join(' + ') : ''}`,
  );
}
