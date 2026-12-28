// Promo motor. Plain functions over the DOM; everything visible is a pure function of t.
// A scene file builds its elements, then calls M.run({total, cues, delay, hide, seek}).
const M = (() => {
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    inv = (t, a, b) => clamp((t - a) / (b - a)),
    lerp = (a, b, x) => a + (b - a) * x;
  const smooth = (x) => x * x * (3 - 2 * x),
    out = (x) => 1 - Math.pow(1 - x, 3),
    into = (x) => x * x * x;
  // Entry with a little life: overshoots ~5% and settles. p is 0..1 over `d` seconds.
  const spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(7.2 * x) * (1 - x));
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, x) => {
    const A = hex(a),
      B = hex(b);
    return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], x))).join(',')})`;
  };
  const stage = document.getElementById('stage');
  // Brand tokens (brand.css) as #rrggbb; `d` is used when the brand does not set one.
  const token = (n, d) =>
    getComputedStyle(document.documentElement)
      .getPropertyValue('--' + n)
      .trim() || d;
  const alpha = (c, a) => `rgba(${hex(c).join(',')},${a})`;
  // One scene, many languages: animation.html?lang=es uses cues.es.js, info.es.js and preview.es.mp3. Without it, <html lang> rules.
  const HOME = (document.documentElement.lang || 'en').toLowerCase(),
    LANG = (new URLSearchParams(location.search).get('lang') || HOME).toLowerCase().replace(/[^a-z-]/g, ''),
    EXT = LANG === HOME ? '' : '.' + LANG;
  document.documentElement.lang = LANG;
  const load = (...n) => n.forEach((f) => document.write(`<script src="${f}${EXT}.js"><\/script>`)),
    pick = (o) => o[LANG] || o[LANG.slice(0, 2)] || Object.values(o)[0];
  // Words the parts write by themselves.
  const W = {
    pt: { now: 'agora', today: 'HOJE', message: 'Mensagem', source: 'Fonte', unit: 'REAIS', num: 'pt-BR' },
    en: { now: 'now', today: 'TODAY', message: 'Message', source: 'Source', num: 'en-US' },
    es: { now: 'ahora', today: 'HOY', message: 'Mensaje', source: 'Fuente', num: 'es' },
  }[LANG.slice(0, 2)] || { now: '', today: '', message: '', source: '', num: LANG };
  const el = (cls, parent, html, css) => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    if (css) d.style.cssText = css;
    (parent || stage).appendChild(d);
    return d;
  };
  const show = (e, o) => {
    e.style.opacity = o;
    e.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  };
  const icon = (d, c = 'currentColor', s = 48, w = 2) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  // Position inside an ancestor, ignoring transforms: safe to use as a camera target.
  const at = (n, root) => {
    let x = n.offsetWidth / 2,
      y = n.offsetHeight / 2;
    while (n && n !== root) {
      x += n.offsetLeft;
      y += n.offsetTop;
      n = n.offsetParent;
    }
    return { x, y };
  };

  /* one background for the whole video; mood 0 = day, 1 = night */
  function background(blobs) {
    const DAY = token('day', '#F6F7FB'),
      DUSK = token('dusk', '#5E6CB0'),
      NIGHT = token('night', '#10162D');
    const bg = el('', stage);
    bg.id = 'bg';
    const fl = el('', stage);
    fl.id = 'floor';
    const B = blobs.map((b) => [
      b,
      el(
        'blob',
        bg,
        null,
        `width:${b.w}px;height:${b.w}px;left:${b.x - b.w / 2}px;top:${b.y - b.w / 2}px;background:radial-gradient(closest-side,${b.c},transparent)`,
      ),
    ]);
    return (t, mood) => {
      const c = mood < 0.5 ? mix(DAY, DUSK, mood * 2) : mix(DUSK, NIGHT, mood * 2 - 1); // through dusk blue, never gray
      bg.style.background = c;
      fl.style.background = `linear-gradient(to bottom,transparent,${c} 25%)`;
      B.forEach(([b, d], i) => {
        d.style.transform = `translate(${Math.sin(t * 0.27 + i * 1.7) * 70}px,${Math.cos(t * 0.22 + i * 2.1) * 60}px)`;
        d.style.opacity = lerp(1, 0.75, mood);
      });
    };
  }

  /* camera: keys [t,x,y,scale]; the point x,y sits at the middle (540,cy) of the frame */
  function camera(node, keys, cy = 790) {
    return (t) => {
      let i = 0;
      while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
      const a = keys[i],
        b = keys[Math.min(i + 1, keys.length - 1)],
        p = a === b ? 0 : smooth(inv(t, a[0], b[0]));
      const s = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), p)),
        x = lerp(a[1], b[1], p),
        y = lerp(a[2], b[2], p);
      node.style.transform = `translate(${540 - x * s}px,${cy - y * s}px) scale(${s})`;
    };
  }

  /* captions = the voice, word by word */
  function captions(cues, delay, hide = () => false) {
    if (!cues.length) return () => {}; // no voice yet
    const HEAD = token('head', '#1B2240'),
      HOT = token('accent', '#2F5BEA'),
      HOTN = token('accent-night', '') || null;
    const cap = el('', stage);
    cap.id = 'cap';
    let cur = -1;
    return (t, mood) => {
      const v = t - delay;
      let i = -1;
      cues.forEach((c, k) => {
        if (v >= c.s - 0.1) i = k;
      });
      if (i < 0) i = 0;
      const c = cues[i];
      if (hide(c, i)) {
        show(cap, 0);
        return;
      }
      if (i !== cur) {
        cap.innerHTML = c.w.map((w) => `<span>${w[0]}</span>`).join(' ');
        cur = i;
      }
      show(
        cap,
        i === 0 ? 1 - inv(v, c.e + 0.25, c.e + 0.4) : inv(v, c.s - 0.1, c.s + 0.06) * (1 - inv(v, c.e + 0.25, c.e + 0.4)),
      );
      const night = mood > 0.3,
        ink = night ? '#FFFFFF' : HEAD,
        dim = night ? 'rgba(255,255,255,.42)' : alpha(HEAD, 0.36),
        hot = night ? HOTN || mix(HOT, '#FFFFFF', 0.6) : HOT;
      let a = -1;
      c.w.forEach((w, k) => {
        if (v >= w[1] - 0.03) a = k;
      });
      [...cap.children].forEach((s, k) => {
        s.style.color = k === a ? hot : k < a ? ink : dim;
        s.style.transform = k === a ? `translateY(${-7 * (1 - out(inv(v, c.w[k][1] - 0.03, c.w[k][1] + 0.2)))}px)` : 'none';
      });
    };
  }

  const SIG = `<svg width="33" height="24" viewBox="0 0 30 22" fill="currentColor"><rect y="14" width="5" height="8" rx="1"/><rect x="8" y="9" width="5" height="13" rx="1"/><rect x="16" y="4" width="5" height="18" rx="1"/><rect x="24" width="5" height="22" rx="1"/></svg><svg width="50" height="24" viewBox="0 0 48 23" fill="none"><rect x="1.2" y="1.2" width="40" height="20.6" rx="5" stroke="currentColor" stroke-width="2.2"/><rect x="5" y="5" width="28" height="13" rx="2" fill="currentColor"/><rect x="43.5" y="7.5" width="3.5" height="8" rx="1.7" fill="currentColor"/></svg>`;
  function phone(parent, { x, y, w, h }) {
    const d = el('phone', parent, null, `left:${x}px;top:${y}px;width:${w}px;height:${h}px`),
      scr = el('scr', d);
    const bar = el('sbar', scr, `<span>14:32</span><span class="i">${SIG}</span>`);
    el('punch', d);
    return {
      d,
      scr,
      h: h - 30,
      clock: (m) => {
        bar.firstChild.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`;
      },
    };
  }

  const ticks = `<svg width="36" height="22" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1.4 6.6l3.2 3.2L11 2M7.2 8l1.9 1.8L15.8 2"/></svg>`;
  /* WhatsApp chat. Messages stack from the bottom; opening the keyboard lifts them, as on the phone. */
  function whatsapp(ph, { name, avatar, day = W.today }) {
    const s = ph.scr;
    s.classList.add('wa');
    const hd = el(
      'hd',
      s,
      `${icon('<path d="M15 5l-7 7 7 7"/>', '#fff', 46, 2.4)}<div class="av">${avatar}</div><div class="nm"><b>${name}</b><i></i></div>
   <div class="ic"><svg width="46" height="46" viewBox="0 0 24 24" fill="#fff"><path d="M17 10.6V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.6l4 3.6v-10z"/></svg><svg width="40" height="46" viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.4.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.3a1 1 0 0 1 1 1 11 11 0 0 0 .55 3.4 1 1 0 0 1-.25 1z"/></svg></div>`,
    );
    const st = hd.querySelector('i'),
      chat = el('chat', s);
    el('day', chat, day);
    const bar = el('bar', s, '<div class="fd"></div><div class="go"></div>'),
      fd = bar.firstChild,
      go = bar.lastChild;
    const SEND =
        '<svg width="42" height="42" viewBox="0 0 24 24" fill="#fff"><path d="M3 20.5l18.5-8.5L3 3.5v6.6L15 12 3 13.9z"/></svg>',
      MIC =
        '<svg width="42" height="42" viewBox="0 0 24 24" fill="#fff"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z"/></svg>';
    const kb = el(
      'kb',
      s,
      ['qwertyuiop', 'asdfghjklç', '⇧zxcvbnm⌫']
        .map(
          (r) =>
            `<div>${[...r].map((k) => (k === '⇧' ? `<span class="g w">${icon('<path d="M12 5l7 8h-4v6H9v-6H5z"/>', '#1F2430', 38, 1.9)}</span>` : k === '⌫' ? `<span class="g w" data-k="del">${icon('<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7zM12.5 9.5l5 5m0-5l-5 5"/>', '#1F2430', 40, 1.9)}</span>` : `<span data-k="${k}">${k}</span>`)).join('')}</div>`,
        )
        .join('') +
        '<div><span class="g w">?123</span><span data-k=",">,</span><span class="sp" data-k=" "></span><span>.</span><span class="g w"></span></div>',
    );
    const keys = {};
    kb.querySelectorAll('[data-k]').forEach((k) => (keys[k.dataset.k] = k));
    let down = null,
      mode = null;
    const api = {
      hd,
      st,
      chat,
      bar,
      fd,
      message(side, html, time) {
        const row = el('row ' + side, chat),
          bb = el('bb', row, `${html}<span class="mt">${time}${side === 'out' ? `<span class="tk">${ticks}</span>` : ''}</span>`);
        const tk = bb.querySelector('.tk');
        let hh = 0;
        return {
          row,
          bb,
          tk,
          measure() {
            hh = bb.offsetHeight + 14;
          },
          set(p, read = 0) {
            const q = clamp((p - 0.3) / 0.7);
            row.style.height = hh * out(clamp(p * 2.2)) + 'px';
            show(bb, clamp(q * 3));
            bb.style.transform = `scale(${lerp(0.7, 1, spring(q))})`; // room first, then the bubble
            if (tk) tk.style.color = mix('#8696A0', '#34B7F1', clamp(read));
          },
        };
      },
      status(text, o = 1) {
        if (st.textContent !== text) st.textContent = text;
        st.style.opacity = o;
        st.previousSibling.style.transform = `translateY(${(1 - o) * 17}px)`;
      },
      keyboard(k) {
        const b = (1 - k) * 24 + k * 452;
        kb.style.bottom = (k - 1) * 452 + 'px';
        bar.style.bottom = b + 'px';
        chat.style.height = ph.h - 186 - 108 - b + 'px';
      },
      type(text, cursor, key) {
        fd.innerHTML = text
          ? `<b style="font-weight:500">${text}</b>${cursor ? '<s></s>' : ''}`
          : `${cursor ? '<s></s>' : ''}<em>${W.message}</em>`;
        const m = text ? SEND : MIC;
        if (m !== mode) go.innerHTML = mode = m;
        if (down) down.classList.remove('dn');
        down = key ? keys[key] : null;
        if (down) down.classList.add('dn');
      },
    };
    return api;
  }
  /* Text typed letter by letter from a, erased from b (seconds). Returns what to show now. */
  function typing(text, t, a, cps = 16, b = 1e9, ecps = 30) {
    if (t >= b) {
      const n = Math.max(0, text.length - Math.floor((t - b) * ecps));
      return { text: text.slice(0, n), key: n > 0 ? 'del' : null };
    }
    const f = (t - a) * cps,
      n = clamp(Math.floor(f) + 1, 0, text.length),
      ch = text[n - 1];
    return t < a
      ? { text: '', key: null }
      : { text: text.slice(0, n), key: f < text.length && f % 1 < 0.65 && ch ? ch.toLowerCase().normalize('NFD')[0] : null };
  }

  const push = (parent, { app, title, body, appName = document.documentElement.dataset.app || 'App', ok }) =>
    el(
      'push',
      parent,
      `<div class="ap">${app}</div><div><div class="k">${[appName, W.now].filter(Boolean).join(' · ')}</div><div class="h">${title}</div><div class="b">${body}</div></div>${ok ? `<div class="ok">${icon('<path d="M5 12.6l4.4 4.4L19 7.4"/>', '#fff', 50, 3.2)}</div>` : ''}`,
    );
  /* drop from above, with an optional exit */
  function drop(e, t, a, { y = 0, b = 1e9, from = -260 } = {}) {
    const p = spring(inv(t, a, a + 0.7)),
      q = into(inv(t, b, b + 0.3));
    show(e, inv(t, a, a + 0.14) * (1 - q));
    e.style.transform = `translateY(${y + lerp(from, 0, p) - q * 300}px) scale(${lerp(0.92, 1, p)})`;
  }
  function rise(e, t, a, b = 1e9, dist = 700) {
    const p = spring(inv(t, a, a + 0.75)),
      q = into(inv(t, b, b + 0.32));
    show(e, inv(t, a, a + 0.16) * (1 - inv(t, b + 0.12, b + 0.32)));
    e.style.transform = `translateY(${(1 - p) * dist + q * dist}px) scale(${lerp(0.94, 1, p)})`;
  }
  function tap(e, t, at) {
    show(e, inv(t, at - 0.4, at - 0.22) * (1 - inv(t, at + 0.18, at + 0.4)));
    e.style.transform = `translate(${(1 - out(inv(t, at - 0.4, at - 0.05))) * 70}px,${(1 - out(inv(t, at - 0.4, at - 0.05))) * 110}px) scale(${1 - 0.24 * Math.sin(Math.PI * inv(t, at - 0.09, at + 0.2))})`;
  }
  function confetti(n, colors) {
    const r = (i) => {
      const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
      return x - Math.floor(x);
    };
    const E = Array.from({ length: n }, (_, i) =>
      el('bit', stage, null, `background:${colors[i % colors.length]};${i % 3 ? '' : 'border-radius:50%;height:18px'}`),
    );
    return (t, a, end = 1e9) =>
      E.forEach((e, i) => {
        const u = t - a - r(i) * 0.4;
        if (u <= 0 || u > 3 || t > end) {
          show(e, 0);
          return;
        }
        const x = r(i + 99) * 1080 + Math.sin(u * 3 + i) * 36,
          y = -50 + u * (700 + r(i + 7) * 560) + u * u * 90;
        show(e, (1 - inv(u, 1.9, 2.7)) * (1 - inv(t, end - 0.25, end)));
        e.style.transform = `translate(${x}px,${y}px) rotate(${u * (200 + r(i + 3) * 300) * (i % 2 ? 1 : -1)}deg) scaleY(${0.35 + 0.65 * Math.abs(Math.cos(u * 6 + i))})`;
      });
  }
  function sprite(parent, dir, n, css) {
    const w = el('', parent, null, css),
      I = Array.from({ length: n }, (_, i) => {
        const m = new Image();
        m.src = `${dir}/${String(i).padStart(4, '0')}.png`;
        m.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;visibility:hidden';
        w.appendChild(m);
        return m;
      });
    let c = 0;
    return {
      w,
      show(f) {
        f = clamp(Math.floor(f), 0, n - 1);
        I[c].style.visibility = 'hidden';
        I[(c = f)].style.visibility = 'inherit';
      },
    };
  }

  /* Banknotes fanned from top to bottom, drawn in code (own design, not a copy of real money).
   place(i,slot,{x,y,r,o,s}): slot is the position in the pile and may be fractional, so the pile closes smoothly. */
  const NOTE = { 200: '#7C8794', 100: '#3F86B0', 50: '#C07B3E', 20: '#CC9C22', 10: '#C2544F', 5: '#7D63A8', 2: '#3E7FA6' };
  function cash(parent, values, { x = 220, y = 520, w = 640, step = 62, unit = W.unit || '', colors = NOTE } = {}) {
    const h = Math.round(w * 0.45),
      box = el(
        '',
        parent,
        null,
        `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h + step * (values.length - 1)}px`,
      );
    const notes = values.map((v, i) => {
      const c = colors[v] || '#3E8E68',
        d = mix(c, '#0B1626', 0.42),
        l = mix(c, '#FFFFFF', 0.8),
        m = mix(c, '#FFFFFF', 0.58);
      const waves = Array.from(
        { length: 9 },
        (_, k) =>
          `<path d="M0 ${40 + k * 28}Q110 ${4 + k * 28} 215 ${46 + k * 26}T430 ${36 + k * 28}T640 ${50 + k * 26}" stroke="${c}" stroke-opacity=".28" stroke-width="2"/>`,
      ).join('');
      return el(
        'note',
        box,
        `<svg width="${w}" height="${h}" viewBox="0 0 640 288"><rect width="640" height="288" rx="14" fill="${l}"/><rect x="0" width="150" height="288" rx="14" fill="${m}"/><rect x="430" width="26" height="288" fill="${c}" opacity=".55"/><g fill="none">${waves}</g><rect x="13" y="13" width="614" height="262" rx="8" fill="none" stroke="${d}" stroke-opacity=".35" stroke-width="3"/><circle cx="318" cy="150" r="80" fill="${m}" stroke="${d}" stroke-opacity=".45" stroke-width="4"/><path d="M318 208v-66M318 176c-34 0-46-22-46-50 30 0 46 18 46 50zM318 160c32 0 44-20 44-46-28 0-44 16-44 46z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><g fill="${d}" font-family="F,sans-serif" font-weight="700"><text x="30" y="66" font-size="58" letter-spacing="-2">${v}</text><text x="612" y="58" font-size="40" text-anchor="end">${v}</text><text x="612" y="254" font-size="92" letter-spacing="-4" text-anchor="end">${v}</text><text x="32" y="252" font-size="25" letter-spacing="3">${unit}</text></g></svg>`,
      );
    });
    const j = (i, k) => {
      const q = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
      return q - Math.floor(q) - 0.5;
    };
    return {
      box,
      notes,
      values,
      w,
      h,
      step,
      place(i, slot, { x = 0, y = 0, r = 0, o = 1, s = 1 } = {}) {
        const e = notes[i];
        show(e, o);
        e.style.zIndex = i;
        e.style.transform = `translate(${j(i, 1) * 26 + x}px,${slot * step + y}px) rotate(${j(i, 2) * 3.4 + r}deg) scale(${s})`;
      },
    };
  }

  /* Pieces for documentary, explainer and data videos */
  // A photo or drawing in a frame, with a slow move inside and the credit on it. set(p): p goes 0..1 while it is on screen.
  function photo(
    parent,
    { src, html, credit = '', x = 90, y = 230, w = 900, h = 1120, from = [0, 0, 1.06], to = [0, -30, 1.18] },
  ) {
    const e = el(
        'photo',
        parent,
        html ? `<div class="in">${html}</div>` : `<img class="in" src="${src}">`,
        `left:${x}px;top:${y}px;width:${w}px;height:${h}px`,
      ),
      i = e.firstChild;
    if (credit) el('credit', e, credit);
    return {
      e,
      set(p) {
        const k = smooth(clamp(p));
        i.style.transform = `translate(${lerp(from[0], to[0], k)}px,${lerp(from[1], to[1], k)}px) scale(${lerp(from[2], to[2], k)})`;
      },
    };
  }
  // A number that counts up, what it means and where it came from. Without a source, do not use it.
  function figure(parent, { value, label, source, format = (v) => Math.round(v).toLocaleString(W.num), y = 460 }) {
    const e = el('figure', parent, `<b></b><p>${label}</p><i>${[W.source, source].filter(Boolean).join(': ')}</i>`, `top:${y}px`),
      b = e.firstChild,
      s = e.lastChild;
    return {
      e,
      set(t, a, d = 1.1) {
        const p = spring(inv(t, a, a + 0.6));
        show(e, inv(t, a, a + 0.15));
        b.textContent = format(value * out(inv(t, a, a + d)));
        e.style.transform = `translateY(${(1 - p) * 80}px)`;
        show(s, inv(t, a + 0.5, a + 0.8));
      },
    };
  }
  // Dates on a line; go(k) walks to point k (fractional while moving).
  function timeline(parent, points, { y = 300, gap = 430 } = {}) {
    const e = el('tline', parent, '<div class="rail"><s></s></div>', `top:${y}px`),
      rail = e.firstChild,
      fill = rail.firstChild;
    rail.style.height = gap * (points.length - 1) + 'px';
    const P = points.map(([d, x], i) => el('pt', rail, `<u></u><b>${d}</b><p>${x}</p>`, `top:${i * gap}px`));
    return {
      e,
      go(k) {
        rail.style.transform = `translateY(${-Math.max(0, k - 1) * gap}px)`;
        fill.style.height = k * gap + 'px';
        P.forEach((n, i) => {
          const o = clamp(1 - Math.abs(i - k) * 0.55, 0.28, 1);
          n.style.opacity = k < i - 0.98 ? 0 : o;
          n.firstChild.style.transform = `scale(${lerp(0.55, 1, clamp(1 - Math.abs(i - k)))})`;
        });
      },
    };
  }

  async function run({ total, setup, seek, audio = `preview${EXT}.mp3` }) {
    await Promise.all(
      [...document.images].map((i) =>
        i.decode().catch(() => {
          throw Error('image ' + i.src);
        }),
      ),
    );
    await Promise.all(
      [500, 600, 700].map((w) => document.fonts.load(`${w} 40px F`).then(() => document.fonts.load(`${w} 40px S`))),
    );
    await document.fonts.ready;
    setup && setup();
    await document.fonts.ready;
    const fps = +token('fps', 0),
      draw = seek;
    if (fps) seek = (t) => draw(Math.floor(t * fps + 1e-6) / fps); // a style may ask for fewer poses, like stop motion
    window.TOTAL = total;
    window.seek = seek;
    seek(0);
    window.READY = true;
    // Watching by hand: the review player. The render never loads it (open with #player to photograph it).
    if (navigator.webdriver && location.hash !== '#player') return;
    const base = [...document.scripts]
      .map((x) => x.src)
      .find((x) => /motor\.js$/.test(x))
      .replace(/motor\.js$/, '');
    const add = (src) =>
      new Promise((ok) => {
        const x = document.createElement('script');
        x.src = src;
        x.onload = x.onerror = ok;
        document.head.appendChild(x);
      });
    await add(`info${EXT}.js`);
    await add(base + 'player.js');
    window.PLAYER && window.PLAYER({ stage, total, seek, audio });
  }
  return {
    lang: LANG,
    load,
    pick,
    locale: W.num,
    token,
    alpha,
    clamp,
    inv,
    lerp,
    smooth,
    out,
    into,
    spring,
    mix,
    stage,
    el,
    show,
    icon,
    at,
    background,
    camera,
    captions,
    phone,
    whatsapp,
    typing,
    push,
    drop,
    rise,
    tap,
    confetti,
    sprite,
    cash,
    photo,
    figure,
    timeline,
    run,
  };
})();
