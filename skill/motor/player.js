// Review player: the live scene, the script, the video's data and the sound, on one screen.
// Loaded by motor.js only when a person opens animation.html. Data comes from info.js (tools/info.mjs); it works without it.
window.PLAYER = ({ stage, total, seek, audio }) => {
  const I = window.INFO || {},
    FPS = (I.video || {}).fps || 30,
    HERE = document.documentElement.lang || 'en',
    LANGS = I.languages || [],
    KEY =
      'promo-motion:' +
      ((I.brand || '') + '/' + (I.project || document.title)) +
      (LANGS.length && HERE !== LANGS[0].id ? ':' + HERE : '');
  // the player speaks English, or Portuguese when the video does
  const PT = {
    Script: 'Roteiro',
    Details: 'Dados',
    Sound: 'Som',
    Publish: 'Publicar',
    Notes: 'Notas',
    Narrator: 'Narrador',
    'This video has no lines yet.': 'Este vídeo ainda não tem falas.',
    Video: 'Vídeo',
    Length: 'Duração',
    Idea: 'Ideia',
    Sources: 'Fontes',
    open: 'abrir',
    Narration: 'Narração',
    Files: 'Arquivos',
    Music: 'Música',
    Effects: 'Efeitos',
    'No music or effects yet.': 'Sem música e efeitos por enquanto.',
    Copy: 'Copiar',
    Copied: 'Copiado',
    'The publishing texts are not written yet.': 'Os textos de publicação ainda não foram escritos.',
    'Note at': 'Anotar no momento',
    Note: 'Nota',
    'What should change here?': 'O que mudar aqui?',
    'Save note': 'Guardar nota',
    'Play or pause': 'Tocar ou pausar',
    'Previous frame': 'Quadro anterior',
    'Next frame': 'Próximo quadro',
    Speed: 'Velocidade',
    Loop: 'Repetir',
    'Add a note here': 'Anotar neste momento',
    'Add note': 'Anotar aqui',
    'Hide the panel': 'Esconder o painel',
    Panel: 'Painel',
    Lines: 'Falas',
    Voice: 'Voz',
    Delete: 'Apagar',
    'Copy notes for the AI': 'Copiar notas para a IA',
    'Notes on the video': 'Notas do vídeo',
    Language: 'Idioma',
  };
  const _ = HERE.startsWith('pt') ? (x) => PT[x] || x : (x) => x;
  const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  const page = document.createElement('style');
  page.textContent = 'html,body{width:100vw!important;height:100vh!important;overflow:hidden;background:#170911!important}';
  document.head.appendChild(page);
  // the skill's icon: its trail moves while the video plays
  const ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="116" fill="#FF5436"/><g fill="#FFF3E6"><rect class="t1" x="78" y="196" width="30" height="120" rx="15" opacity=".45"/><rect class="t2" x="128" y="150" width="38" height="212" rx="19" opacity=".7"/><path d="M190 116c0-28 30-45 54-31l184 108c24 14 24 48 0 62l-146 86v62c0 14-11 25-25 25h-42c-14 0-25-11-25-25z"/></g><path d="M262 172v104l88-52z" fill="#FF5436"/></svg>';
  if (!document.querySelector('link[rel=icon]')) {
    const l = document.createElement('link');
    l.rel = 'icon';
    l.href = 'data:image/svg+xml,' + encodeURIComponent(ICON);
    document.head.appendChild(l);
  }
  // a shadow root keeps the scene's styles out of the player, whatever class names the scene uses
  const css = document.createElement('style');
  css.textContent = `
#pl{--a:#FF8362;position:fixed;inset:0;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr) 430px;color:#FFF3E6;font:500 15px/1.45 'F',system-ui,sans-serif;z-index:0}
#pl.wide{grid-template-columns:minmax(0,1fr) 0}#pl.wide aside{display:none}
#pl *{box-sizing:border-box}#pl button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}#pl button:focus-visible,#pl input:focus-visible,#pl textarea:focus-visible{outline:2px solid var(--a);outline-offset:2px}
#pl .view{position:relative;min-width:0;min-height:0}
#pl aside{background:#2B1220;border-left:1px solid #47243A;display:flex;flex-direction:column;min-height:0}
#pl .br{display:flex;align-items:center;gap:10px;margin-bottom:18px;min-height:34px;font-size:16px;font-weight:700;letter-spacing:-.01em;color:#FFF3E6}#pl .br svg{width:32px;height:32px;flex:none}#pl .br .lg{margin-left:auto}#pl.on .t1{animation:tr .7s ease-in-out infinite}#pl.on .t2{animation:tr .7s ease-in-out -.2s infinite}@keyframes tr{50%{transform:translateX(-22px)}}@media(prefers-reduced-motion:reduce){#pl.on .t1,#pl.on .t2{animation:none}}
#pl header{padding:16px 22px 14px}#pl h1{font-size:21px;font-weight:700;line-height:1.2;margin:0;color:#fff;text-wrap:balance}#pl .sub{color:#CDAAB3;margin-top:4px}#pl .lg{display:flex;gap:2px;background:#170911;border-radius:9px;padding:3px}#pl .lg button{padding:4px 11px;border-radius:7px;color:#CDAAB3;font-weight:700;font-size:13.5px}#pl .lg button[aria-pressed=true]{background:#FFF3E6;color:#170911}
#pl nav{display:flex;gap:2px;padding:0 14px;border-bottom:1px solid #47243A}#pl nav button{padding:9px 9px 11px;color:#CDAAB3;font-weight:600;border-bottom:2px solid transparent}#pl nav button[aria-selected=true]{color:#fff;border-color:var(--a)}
#pl .pane{flex:1;overflow:auto;padding:14px 22px 24px;scrollbar-color:#6B4258 transparent}
#pl .ln{display:grid;grid-template-columns:48px 1fr;width:100%;text-align:left;padding:10px;margin:0 -10px;width:calc(100% + 20px);border-radius:10px}#pl .ln:hover{background:#3A1A2C}#pl .ln.on{background:#552440}
#pl .ln time{color:#C49DA8;font-variant-numeric:tabular-nums;font-size:13px;padding-top:2px}#pl .ln p{margin:0;font-size:16.5px;color:#EFDAD3}#pl .ln.on p{color:#fff}#pl .ln w{border-radius:4px}#pl .ln w.on{color:var(--a)}#pl .ln small{display:block;color:#C49DA8;font-size:13.5px;margin-top:3px}
#pl h2{font-size:14px;font-weight:700;color:#fff;margin:22px 0 6px}#pl h2:first-child{margin-top:4px}
#pl dl{margin:0;display:grid;grid-template-columns:118px 1fr;gap:6px 12px}#pl dt{color:#CDAAB3}#pl dd{margin:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#pl .src{margin:0 0 10px;color:#EFDAD3}#pl a{color:var(--a)}
#pl .tx{background:#3A1A2C;border-radius:10px;padding:12px 14px;margin:6px 0;white-space:pre-wrap}#pl .cp{color:var(--a)!important;font-weight:600!important;padding:4px 0}
#pl textarea{width:100%;min-height:74px;background:#3A1A2C;border:1px solid #6B4258;border-radius:10px;color:#fff;font:inherit;padding:10px 12px;resize:vertical}
#pl .no{display:grid;grid-template-columns:48px 1fr auto;gap:0;padding:9px 0;border-bottom:1px solid #47243A}#pl .no button:first-child{color:var(--a);text-align:left;font-variant-numeric:tabular-nums}#pl .no button:last-child{color:#CDAAB3}
#pl .bt{background:var(--a)!important;color:#170911!important;font-weight:700!important;border-radius:9px;padding:8px 14px;margin:8px 10px 6px 0}
#pl footer{grid-column:1/-1;background:#210D18;border-top:1px solid #47243A;padding:10px 18px 14px}
#pl .ctl{display:flex;align-items:center;gap:6px;height:40px}#pl .ctl button{height:34px;white-space:nowrap;min-width:36px;padding:0 9px;border-radius:8px;color:#EFDAD3;font-weight:600}#pl .ctl button:hover{background:#401D31}#pl .ctl button[aria-pressed=true]{color:var(--a)}#pl .ctl .pp{background:#FF5436;color:#2B1220;min-width:44px}#pl .ctl .pp:hover{background:#FF6E4E}#pl .ctl svg{display:block;margin:auto}
#pl .ctl output{font-variant-numeric:tabular-nums;margin:0 10px;min-width:122px}#pl .ctl input{width:92px;accent-color:var(--a)}#pl .sp{flex:1}
#pl .tl{position:relative;margin-left:62px;touch-action:none;cursor:pointer}#pl .lane{position:relative;height:30px;margin-top:4px;background:#331625;border-radius:5px;overflow:hidden}#pl .lane.s{height:22px}#pl .nm{position:absolute;left:-62px;font-size:12.5px;color:#CDAAB3;line-height:30px;pointer-events:none}#pl .lane canvas{position:absolute;inset:0;width:100%;height:100%}
#pl .bk{position:absolute;top:0;bottom:0;border-left:2px solid #210D18;padding:3px 7px;font-size:12px;white-space:nowrap;overflow:hidden;color:#FFE6DA;pointer-events:none;background:#6A2C45}#pl .fx{position:absolute;top:4px;bottom:4px;width:4px;border-radius:2px;background:#FFC24B;pointer-events:none}#pl .nt{position:absolute;top:-3px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#FFF3E6;border:2px solid #FF5436;z-index:3;pointer-events:none}
#pl .hd{position:absolute;top:0;bottom:-2px;width:2px;margin-left:-1px;background:#fff;pointer-events:none;z-index:2}
@media(max-width:900px){#pl header{padding:10px 16px 8px}#pl .br{margin-bottom:8px}#pl .br svg{width:26px;height:26px}#pl,#pl.wide{grid-template:minmax(0,1fr) auto minmax(0,38vh)/minmax(0,1fr)}#pl.wide{grid-template-rows:minmax(0,1fr) auto 0}#pl aside{border:0;grid-row:3;min-width:0}#pl footer{grid-row:2;grid-column:1;min-width:0}#pl .ctl{flex-wrap:nowrap;overflow-x:auto}#pl .ctl input,#pl .lp,#pl .wd{display:none}#pl .ctl{gap:0}#pl .ctl button{padding:0 6px}#pl .ctl output{margin:0 4px;min-width:106px;font-size:14px}}`;
  const host = document.createElement('div'),
    shadow = host.attachShadow({ mode: 'open' }),
    root = document.createElement('div');
  root.id = 'pl';
  shadow.append(css, root);
  const lines =
      I.lines || (typeof CUES !== 'undefined' ? CUES.map((c) => ({ s: c.s, e: c.e, sg: c.sg, who: c.who, w: c.w })) : []),
    sound = I.sound || {},
    sfx = sound.effects || [];
  const row = (k, v) => (v === undefined || v === null || v === '' ? '' : `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`),
    dl = (o) => {
      const r = Object.entries(o || {})
        .map(([k, v]) => row(k, v))
        .join('');
      return r ? `<dl>${r}</dl>` : '';
    };
  const sec = (t, h) => (h ? `<h2>${_(t)}</h2>${h}` : '');
  const script = lines
    .map((f, i) => {
      const first = !i || lines[i - 1].sg !== f.sg,
        c =
          first &&
          [f.who && (f.who === 'narrator' ? _('Narrator') : f.who[0].toUpperCase() + f.who.slice(1)), (I.scenes || [])[f.sg]]
            .filter(Boolean)
            .join(': ');
      return `<button class="ln" data-t="${f.s}"><time>${clock(f.s)}</time><p>${f.w.map((w) => `<w data-w="${w[1]}">${esc(w[0])}</w>`).join(' ')}${c ? `<small>${esc(c)}</small>` : ''}</p></button>`;
    })
    .join('');
  const TABS = {
    Script: script || `<p>${_('This video has no lines yet.')}</p>`,
    Details:
      sec('Video', dl(I.data) || dl({ [_('Length')]: total.toFixed(1) + ' s' })) +
      sec('Idea', dl(I.idea)) +
      sec(
        'Sources',
        (I.sources || [])
          .map(
            (f) =>
              `<p class="src">${esc(f).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noreferrer">${_('open')}</a>`)}</p>`,
          )
          .join(''),
      ) +
      sec('Narration', dl(I.narrator)) +
      sec('Files', dl(I.files)),
    Sound:
      sec('Music', dl(sound.music)) +
        sec(
          'Effects',
          sfx
            .map(
              (s) =>
                `<button class="ln" data-t="${s.at}"><time>${clock(s.at)}</time><p>${esc(s.name)}${s.gain === undefined ? '' : `<small>${s.gain > 0 ? '+' : ''}${s.gain} dB</small>`}</p></button>`,
            )
            .join(''),
        ) || `<p>${_('No music or effects yet.')}</p>`,
    Publish:
      Object.entries(I.publish || {})
        .filter(([, v]) => v)
        .map(([k, v]) => `<h2>${esc(k)}</h2><div class="tx">${esc(v)}</div><button class="cp">${_('Copy')}</button>`)
        .join('') || `<p>${_('The publishing texts are not written yet.')}</p>`,
    Notes: `<h2>${_('Note at')} <span class="at"></span></h2><textarea aria-label="${_('Note')}" placeholder="${_('What should change here?')}"></textarea><button class="bt ad">${_('Save note')}</button><div class="ns"></div>`,
  };
  const ic = (d, f) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
  const PLAY = ic('<path d="M7 4.500v15l12-7.500z"/>', 1),
    PAUSE = ic('<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>', 1);
  const music = (sound.parts || [])
    .map(
      ([a, b], i) =>
        `<div class="bk" style="left:${(a / total) * 100}%;width:${((b - a) / total) * 100}%;background:none"></div>`,
    )
    .join('');
  root.innerHTML = `<div class="view"><slot></slot></div><aside><header><div class="br">${ICON}<span>promo-motion</span>${LANGS.length > 1 ? `<div class="lg" role="group" aria-label="${_('Language')}">${LANGS.map((l) => `<button data-lang="${esc(l.id)}" aria-pressed="${l.id === HERE}">${esc(l.name)}</button>`).join('')}</div>` : ''}</div><h1>${esc(I.title || document.title)}</h1><div class="sub">${esc([I.brand, I.status].filter(Boolean).join(' · '))}</div></header><nav role="tablist">${Object.keys(
    TABS,
  )
    .map((k, i) => `<button role="tab" aria-selected="${!i}">${_(k)}</button>`)
    .join('')}</nav><div class="pane"></div></aside>
<footer><div class="ctl"><button class="pp" aria-label="${_('Play or pause')}">${PLAY}</button><button class="bf" title="${_('Previous frame')} (←)" aria-label="${_('Previous frame')}">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><button class="nf" title="${_('Next frame')} (→)" aria-label="${_('Next frame')}">${ic('<path d="M9 5l7 7-7 7"/>')}</button><output></output><button class="sd" title="${_('Speed')}">1x</button><button class="lp" aria-pressed="false" title="${_('Loop')} (R)">${_('Loop')}</button><input class="vo" type="range" min="0" max="1" step=".05" value="1" aria-label="Volume"><span class="sp"></span><button class="an" title="${_('Add a note here')} (N)">${_('Add note')}</button><button class="wd" title="${_('Hide the panel')} (P)">${_('Panel')}</button></div>
<div class="tl">${lines.length ? `<div class="lane"><span></span>${lines.map((f) => `<div class="bk" style="left:${(f.s / total) * 100}%;width:${Math.max(0.2, ((f.e - f.s) / total) * 100)}%">${esc(f.w.map((w) => w[0]).join(' '))}</div>`).join('')}</div>` : ''}${I.waves && I.waves.voice ? '<div class="lane s"><canvas data-k="voice"></canvas></div>' : ''}${I.waves && I.waves.music ? `<div class="lane s"><canvas data-k="music"></canvas>${music}</div>` : ''}${sfx.length ? `<div class="lane s">${sfx.map((s) => `<i class="fx" style="left:${(s.at / total) * 100}%"></i>`).join('')}</div>` : ''}<div class="ntl"></div><div class="hd"></div></div></footer>`;
  document.body.appendChild(host);
  const $ = (q) => root.querySelector(q),
    view = $('.view'),
    pane = $('.pane'),
    tl = $('.tl'),
    pp = $('.pp');
  [
    ['Lines', lines.length],
    ['Voice', I.waves && I.waves.voice],
    ['Music', I.waves && I.waves.music],
    ['Effects', sfx.length],
  ]
    .filter((x) => x[1])
    .forEach(([n], i) => {
      const l = tl.querySelectorAll('.lane')[i],
        s = document.createElement('span');
      s.className = 'nm';
      s.textContent = _(n);
      s.style.top = l.offsetTop + 'px';
      s.style.lineHeight = l.offsetHeight + 'px';
      tl.appendChild(s);
    });
  host.appendChild(stage);
  const fit = () => {
    const w = view.clientWidth,
      h = view.clientHeight,
      s = Math.min((w - 32) / 1080, (h - 32) / 1920);
    stage.style.cssText = `transform-origin:0 0;transform:scale(${s});left:${(w - 1080 * s) / 2}px;top:${(h - 1920 * s) / 2}px;border-radius:${18 / s}px`;
    tl.querySelectorAll('canvas').forEach((c) => {
      const p = I.waves[c.dataset.k],
        W = (c.width = c.clientWidth * devicePixelRatio),
        H = (c.height = c.clientHeight * devicePixelRatio),
        g = c.getContext('2d');
      g.fillStyle = c.dataset.k === 'voice' ? '#FF8362' : '#DB8DB2';
      const n = p.length;
      for (let x = 0; x < W; x += 2) {
        const v = (p[Math.floor((x / W) * n)] || 0) * H * 0.92;
        g.fillRect(x, (H - v) / 2, 1.4, Math.max(1, v));
      }
    });
  };
  addEventListener('resize', fit);
  /* clock: the sound when there is one, the computer's clock when there is not */
  let now = 0,
    playing = false,
    rate = 1,
    loop = false,
    last = 0,
    snd = false,
    sel = -1,
    notes = [];
  try {
    notes = JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {}
  const au = new Audio();
  au.preload = 'auto';
  au.onloadedmetadata = () => {
    snd = true;
    au.currentTime = Math.min(now, au.duration);
  };
  au.onerror = () => {
    snd = false;
  };
  au.src = audio;
  const draw = (t) => {
    now = Math.max(0, Math.min(total, t));
    seek(Math.min(now, total - 1 / FPS));
    $('output').textContent = `${clock(now)} / ${clock(total)}`;
    $('.hd').style.left = (now / total) * 100 + '%';
    const a = $('.at');
    if (a) a.textContent = clock(now);
    let k = -1;
    lines.forEach((f, i) => {
      if (now >= f.s - 0.05) k = i;
    });
    if (tab === 0 && lines.length) {
      const L = pane.querySelectorAll('.ln');
      if (k !== sel) {
        L.forEach((l, i) => l.classList.toggle('on', i === k));
        sel = k;
        if (playing && L[k]) {
          const r = L[k].getBoundingClientRect(),
            p = pane.getBoundingClientRect();
          if (r.bottom > p.bottom - 60 || r.top < p.top)
            pane.scrollTo({ top: pane.scrollTop + r.top - p.top - 90, behavior: 'smooth' });
        }
      }
      if (L[k]) {
        let c = null;
        L[k].querySelectorAll('w').forEach((w) => {
          w.classList.remove('on');
          if (now >= +w.dataset.w) c = w;
        });
        if (c && now < lines[k].e + 0.2) c.classList.add('on');
      }
    }
  };
  const go = (t) => {
    if (snd) au.currentTime = Math.max(0, Math.min(au.duration, t));
    draw(t);
  };
  const tick = (n) => {
    if (!playing) return;
    const t = snd && !au.ended ? au.currentTime : now + ((n - last) / 1000) * rate;
    last = n;
    if (t >= total - 0.02 || (snd && au.ended)) {
      if (loop) {
        go(0);
        if (snd) au.play();
      } else {
        draw(total);
        return stop();
      }
    } else draw(t);
    requestAnimationFrame(tick);
  };
  const play = () => {
      if (now >= total - 0.05) go(0);
      playing = true;
      root.classList.add('on');
      pp.innerHTML = PAUSE;
      last = performance.now();
      if (snd) {
        au.playbackRate = rate;
        au.currentTime = now;
        au.play().catch(() => {
          snd = false;
        });
      }
      requestAnimationFrame(tick);
    },
    stop = () => {
      playing = false;
      root.classList.remove('on');
      au.pause();
      pp.innerHTML = PLAY;
    },
    toggle = () => (playing ? stop() : play()),
    step = (d) => {
      stop();
      go(Math.round(now * FPS + d) / FPS);
    };
  /* notes: kept in this browser; copy them to the agent */
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes));
    } catch {}
    marks();
  };
  const marks = () => {
    $('.ntl').innerHTML = notes.map((n) => `<i class="nt" style="left:${(n.t / total) * 100}%"></i>`).join('');
    const b = $('.ns');
    if (!b) return;
    b.innerHTML =
      notes
        .map(
          (n, i) =>
            `<div class="no"><button data-t="${n.t}">${clock(n.t)}</button><span>${esc(n.x)}</span><button data-del="${i}">${_('Delete')}</button></div>`,
        )
        .join('') + (notes.length ? `<button class="cp all">${_('Copy notes for the AI')}</button>` : '');
  };
  const copy = (x, b) => {
    const ok = () => {
      const o = b.textContent;
      b.textContent = _('Copied');
      setTimeout(() => (b.textContent = o), 1200);
    };
    navigator.clipboard ? navigator.clipboard.writeText(x).then(ok) : 0;
  };
  let tab = 0;
  const open = (i) => {
    tab = i;
    sel = -2;
    pane.innerHTML = Object.values(TABS)[i];
    pane.scrollTop = 0;
    root.querySelectorAll('nav button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    marks();
    draw(now);
  };
  const note = () => {
    stop();
    root.classList.remove('wide');
    open(4);
    fit();
    pane.querySelector('textarea').focus();
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (b.dataset.lang) {
      const q = new URLSearchParams(location.search);
      if (b.dataset.lang === LANGS[0].id) q.delete('lang');
      else q.set('lang', b.dataset.lang);
      location.search = q;
    } else if (b.dataset.del !== undefined) {
      notes.splice(+b.dataset.del, 1);
      save();
    } else if (b.dataset.t !== undefined) go(+b.dataset.t);
    else if (b.classList.contains('ad')) {
      const x = pane.querySelector('textarea');
      if (x.value.trim()) {
        notes.push({ t: +now.toFixed(1), x: x.value.trim() });
        notes.sort((p, q) => p.t - q.t);
        x.value = '';
        save();
      }
    } else if (b.classList.contains('all'))
      copy(
        `${_('Notes on the video')} "${I.title || document.title}" (${I.project || ''}):\n` +
          notes.map((n) => `- ${clock(n.t)}: ${n.x}`).join('\n'),
        b,
      );
    else if (b.classList.contains('cp')) copy(b.previousElementSibling.textContent, b);
    else if (b.getAttribute('role') === 'tab') open([...b.parentNode.children].indexOf(b));
  });
  pp.onclick = toggle;
  stage.onclick = toggle;
  $('.bf').onclick = () => step(-1);
  $('.nf').onclick = () => step(1);
  $('.an').onclick = note;
  $('.sd').onclick = () => {
    rate = { 1: 0.5, 0.5: 0.25, 0.25: 1.5, 1.5: 1 }[rate];
    au.playbackRate = rate;
    $('.sd').textContent = (HERE.startsWith('pt') ? String(rate).replace('.', ',') : rate) + 'x';
  };
  const rep = () => {
    loop = !loop;
    $('.lp').setAttribute('aria-pressed', loop);
  };
  $('.lp').onclick = rep;
  $('.vo').oninput = (e) => (au.volume = +e.target.value);
  const wide = () => {
    root.classList.toggle('wide');
    fit();
  };
  $('.wd').onclick = wide;
  const drag = (e) => {
    const r = tl.getBoundingClientRect();
    go(((e.clientX - r.left) / r.width) * total);
  };
  tl.onpointerdown = (e) => {
    tl.setPointerCapture(e.pointerId);
    drag(e);
    tl.onpointermove = drag;
  };
  tl.onpointerup = () => (tl.onpointermove = null);
  addEventListener('keydown', (e) => {
    if (/TEXTAREA|INPUT/.test(e.composedPath()[0].tagName) || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase(),
      f = {
        ' ': toggle,
        arrowleft: () => step(-1),
        arrowright: () => step(1),
        j: () => go(now - 1),
        l: () => go(now + 1),
        n: note,
        p: wide,
        r: rep,
        home: () => go(0),
      }[k];
    if (f) {
      e.preventDefault();
      f();
    }
  });
  open(0);
  fit();
  draw(0);
};
