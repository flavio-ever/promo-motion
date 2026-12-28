// Time. A person is a list of keys, each with its moment `t`:
//   set:   {t, turn, lean, bow, tilt, nod, headTurn, look:[x,y], crouch, kneel, sit:height, lie:1|-1, talk, face, a, b, arms, d}
//   go:    {t, walk:x} {t, run:x, leap:x} or any gait, {t, jump:height, to:x}, {t, x:… } to appear somewhere else
//   do:    {t, do:'wave', for:seconds, hand:'a'|'b'} a ready-made movement
//   touch: {t, grab:prop, hand} {t, put:prop, on:{x,y}} {t, drop:prop} {t, throw:prop, v:[vx,vy]} {t, hit:force, from:-1|1, on:'chest'|'head'}
//   wear:  {t, wear:{…look}, d} {t, layer:'clothes'|'body'|'muscle'|'bones'|'xray', d}
// a is the hand on the left of the screen, b the one on the right. x and y are stage pixels; the rest is in the body's own units.
Object.assign(
  M.people,
  (() => {
    const { clamp, inv, lerp, smooth, spring } = M,
      { sin, cos, sqrt, abs, PI, min, max, exp } = Math,
      D = M.people,
      { LIMIT, pick, v3 } = D,
      { add } = v3;

    // Hands. at: [out, up, forward] from the shoulder in arm lengths; or point(r, side): a place on the body. pole: where the elbow points.
    D.add('hands', {
      rest: { at: [0.045, -0.965, 0.14], pole: [0.7, 0, -1], hand: 'relax', gait: 0.62 },
      run: { at: [0.08, -0.42, 0.3], pole: [0.35, -0.5, -1], hand: 'fist', gait: 0.95, pump: 0.5 },
      wave: { at: [0.5, 0.5, 0.3], pole: [0.9, -0.8, -0.1], hand: 'open', swing: 0.17 },
      up: { at: [0.42, 0.86, 0.12], pole: [1, 0.1, 0], hand: 'fist', swing: 0.03, rate: 8 },
      cheer: { at: [0.5, 0.8, 0.1], pole: [1, 0.1, 0], hand: 'open', swing: 0.05, rate: 8 },
      open: { at: [0.5, -0.34, 0.5], pole: [0.7, -1, -0.4], hand: 'open' },
      shrug: { at: [0.62, -0.16, 0.42], pole: [0.4, -1, -0.2], hand: 'open' },
      point: { at: [0.72, 0.2, 0.55], pole: [0.6, -1, 0], hand: 'point' },
      me: { point: (r, s) => r.on(0.72, s * 6, 8), pole: [1, -0.8, 0.1], hand: 'point' },
      thumb: { at: [0.34, 0.02, 0.6], pole: [0.5, -1, -0.2], hand: 'thumb' },
      stop: { at: [0.1, 0.12, 0.88], pole: [0.7, -1, 0], hand: 'open' },
      hold: { at: [0.12, -0.34, 0.6], pole: [0.7, -1, -0.3], hand: 'grip' },
      hang: { at: [0.12, -0.96, 0.1], pole: [0.7, 0, -1], hand: 'grip', gait: 0.25 },
      show: { at: [0.36, 0.12, 0.62], pole: [0.6, -1, -0.2], hand: 'grip' },
      lift: { at: [0.16, 0.84, 0.3], pole: [1, -0.2, 0.2], hand: 'grip' },
      drink: { point: (r, s) => r.face(s * 10, -46, 24), pole: [0.9, -1, 0.1], hand: 'grip' },
      carry: {
        point: (r, s, P) => {
          const w = P.two || 70,
            z = abs(sin(r.th));
          return add(add(r.on(0.3, 0, lerp(48, w, z)), r.X, s * (w + 2) * (1 - 0.3 * z)), r.up, -14 - 18 * z);
        },
        pole: [1, -0.7, -0.3],
        hand: 'grip',
      },
      push: { at: [-0.02, 0.0, 0.86], pole: [0.6, -1, 0], hand: 'open' },
      windup: { at: [0.55, 0.5, -0.5], pole: [1, 0.4, -0.4], hand: 'grip' },
      throw: { at: [0.0, 0.3, 0.92], pole: [0.8, -0.4, 0], hand: 'open' },
      clap: {
        point: (r, s, P) => add(r.on(0.62, 0, 46), r.X, s * (4 + 44 * abs(sin(P.t * 9)))),
        pole: [1, -0.7, 0],
        hand: 'open',
      },
      type: {
        point: (r, s, P) => add(add(r.on(0.34, 0, 64), r.X, s * 26), [0, 1, 0], 3 * sin(P.t * 21 + s * 2)),
        pole: [1, -0.8, -0.2],
        hand: 'relax',
      },
      salute: { point: (r, s) => r.face(s * 52, 22, 14), pole: [1, -0.1, 0.1], hand: 'relax' },
      hip: { point: (r, s) => r.on(0.13, s * 78, 10), pole: [1, 0.1, -0.5], hand: 'fist' },
      back: { point: (r, s) => r.on(0.22, 180 - s * 14, 12), pole: [1, 0, -0.6], hand: 'relax' },
      heart: { point: (r, s) => r.on(0.68, -s * 14, 10), pole: [0.8, -1, 0.1], hand: 'relax' },
      belly: { point: (r, s) => r.on(0.3, s * 12, 10), pole: [1, -0.4, -0.1], hand: 'relax' },
      crossed: { point: (r, s) => add(r.on(0.5, -s * 30, 16 + s * 7), r.up, s * 7), pole: [1, -0.5, 0.1], hand: 'relax' },
      think: { point: (r, s) => r.face(s * 12, -52, 12), pole: [0.5, -1, 0.4], hand: 'fist' },
      ear: { point: (r, s) => r.face(s * 84, -14, 14), pole: [0.9, -0.8, -0.2], hand: 'grip' },
      head: { point: (r, s) => r.face(s * 62, 46, 16), pole: [1, 0.4, -0.2], hand: 'open' },
      eyes: { point: (r, s) => r.face(s * 18, 2, 14), pole: [1, -0.7, 0.2], hand: 'relax' },
      mouth: { point: (r, s) => r.face(s * 6, -36, 14), pole: [0.7, -1, 0.2], hand: 'relax' },
      lap: {
        point: (r, s) => {
          const i = s < 0 ? 0 : 1;
          return add(r.hipJ[i], v3.sub(r.leg[i].mid, r.hipJ[i]), 0.72);
        },
        pole: [0.9, -0.4, -0.6],
        hand: 'relax',
      },
      floor: {
        point: (r, s) => {
          const f = r.foot[s < 0 ? 0 : 1].at;
          return [f[0] + r.F[0] * 60 + s * 10 * r.X[0], r.P.base + 20, f[2] + 60];
        },
        pole: [0.8, -0.2, -0.4],
        hand: 'relax',
      },
    });
    // Gaits. T: seconds per step. step: its length in legs. fly: part of the step with both feet in the air (negative: both on the floor).
    D.add('gaits', {
      walk: { T: 0.43, step: 0.62, fly: -0.1, lift: 0.07, bow: 4, turn: 64, arms: 'rest' },
      stroll: { T: 0.56, step: 0.5, fly: -0.14, lift: 0.05, bow: 1, turn: 50, arms: 'rest' },
      hurry: { T: 0.33, step: 0.72, fly: -0.04, lift: 0.09, bow: 10, turn: 68, arms: 'rest' },
      run: { T: 0.29, step: 1.12, fly: 0.42, lift: 0.26, air: 20, bow: 15, crouch: 0.22, turn: 70, arms: 'run' },
      tired: { T: 0.62, step: 0.4, fly: -0.18, lift: 0.03, bow: 18, nod: 12, turn: 58, arms: 'rest' },
      sneak: { T: 0.6, step: 0.48, fly: -0.1, lift: 0.16, bow: 16, crouch: 0.55, turn: 62, arms: 'hold' },
      march: { T: 0.4, step: 0.55, fly: -0.1, lift: 0.24, bow: -2, turn: 62, arms: 'rest' },
    });
    // Ready-made movements: a function of the key that returns more keys. k.for is how long it lasts; h and o are the hand and the other one.
    const both = (t, x) => ({ t, arms: x }),
      rep = (t, n, d, f) => Array.from({ length: n }, (_, i) => f(t + i * d, i)).flat();
    D.add('moves', {
      wave: ({ t, h, for: d = 1.6 }) => [
        { t, [h]: 'wave', face: 'happy', tilt: h === 'b' ? 5 : -5 },
        { t: t + d, [h]: 'rest', tilt: 0, face: 'smile' },
      ],
      point: ({ t, h, for: d = 1.4 }) => [
        { t, [h]: 'point', headTurn: h === 'b' ? 28 : -28 },
        { t: t + d, [h]: 'rest', headTurn: 0 },
      ],
      thumbsup: ({ t, h, for: d = 1.4 }) => [
        { t, [h]: 'thumb', face: 'wink', d: 0.35 },
        { t: t + d, [h]: 'rest', face: 'smile' },
      ],
      clap: ({ t, for: d = 1.6 }) => [
        { t, arms: 'clap', face: 'happy', d: 0.25 },
        { t: t + d, arms: 'rest' },
      ],
      celebrate: ({ t, for: d = 1.5 }) => [
        { t, arms: 'cheer', face: 'laugh', jump: 90 },
        { t: t + d, arms: 'rest', face: 'happy' },
      ],
      dance: ({ t, for: d = 3 }) => [
        { t, face: 'happy' },
        ...rep(t, Math.round(d / 0.45), 0.45, (q, i) => [
          { t: q, lean: i % 2 ? 9 : -9, tilt: i % 2 ? -8 : 8, a: i % 2 ? 'up' : 'hip', b: i % 2 ? 'hip' : 'up', d: 0.4 },
          { t: q, crouch: 0.35, d: 0.2 },
          { t: q + 0.22, crouch: 0, d: 0.2 },
        ]),
        { t: t + d, lean: 0, tilt: 0, arms: 'rest' },
      ],
      yes: ({ t }) => [
        ...rep(t, 3, 0.3, (q) => [
          { t: q, nod: 16, d: 0.15 },
          { t: q + 0.15, nod: -3, d: 0.15 },
        ]),
        { t: t + 0.9, nod: 0, d: 0.2 },
      ],
      no: ({ t }) => [
        { t, face: 'doubt' },
        ...rep(t, 3, 0.36, (q) => [
          { t: q, headTurn: -26, d: 0.2 },
          { t: q + 0.18, headTurn: 26, d: 0.2 },
        ]),
        { t: t + 1.1, headTurn: 0, d: 0.25 },
      ],
      think: ({ t, h, o, for: d = 2 }) => [
        { t, [h]: 'think', [o]: 'belly', face: 'thinking', tilt: h === 'b' ? 6 : -6 },
        { t: t + d, arms: 'rest', tilt: 0, face: 'neutral' },
      ],
      shrug: ({ t, for: d = 1.3 }) => [
        { t, arms: 'shrug', face: 'doubt', tilt: 7 },
        { t: t + d, arms: 'rest', tilt: 0 },
      ],
      idea: ({ t, h, for: d = 1.4 }) => [
        { t, [h]: 'up', face: 'amazed', nod: -6, d: 0.3 },
        { t: t + d, [h]: 'rest', nod: 0, face: 'happy' },
      ],
      facepalm: ({ t, h, for: d = 1.6 }) => [
        { t, [h]: 'eyes', face: 'sad', nod: 12 },
        { t: t + d, [h]: 'rest', nod: 0 },
      ],
      despair: ({ t, for: d = 1.8 }) => [
        { t, arms: 'head', face: 'scared', bow: 8, crouch: 0.15 },
        { t: t + d, arms: 'rest', bow: 0, crouch: 0 },
      ],
      cry: ({ t, for: d = 2 }) => [
        { t, arms: 'eyes', face: 'cry', nod: 14, bow: 10 },
        { t: t + d, arms: 'rest', nod: 0, bow: 0, face: 'sad' },
      ],
      crossarms: ({ t, for: d = 2 }) => [
        { t, arms: 'crossed', face: 'doubt' },
        { t: t + d, arms: 'rest' },
      ],
      call: ({ t, h, for: d = 2.4 }) => [
        { t, [h]: 'ear', tilt: h === 'b' ? 7 : -7, talk: 0.8 },
        { t: t + d, [h]: 'rest', tilt: 0, talk: 0 },
      ],
      text: ({ t, h, for: d = 2.4 }) => [
        { t, [h]: 'hold', nod: 14, look: [0, 0.7], face: 'focused' },
        { t: t + d, [h]: 'rest', nod: 0, look: [0, 0] },
      ],
      drink: ({ t, h, for: d = 1.4 }) => [
        { t, [h]: 'drink', nod: -8 },
        { t: t + d, [h]: 'hold', nod: 0, face: 'smile' },
      ],
      bow: ({ t, for: d = 0.9 }) => [
        { t, bow: 42, nod: 8, d: 0.5 },
        { t: t + d, bow: 0, nod: 0 },
      ],
      crouch: ({ t, for: d = 1.2 }) => [
        { t, crouch: 1.05, bow: 26, arms: 'open', d: 0.4 },
        { t: t + d, crouch: 0, bow: 0, arms: 'rest' },
      ],
      kneel: ({ t, for: d = 2 }) => [
        { t, kneel: 1, d: 0.6 },
        { t: t + d, kneel: 0 },
      ],
      sit: ({ t, k }) => [
        { t, sit: k.height || 185, arms: 'lap', bow: 14, d: 0.75 },
        { t: t + 0.6, bow: 0 },
      ],
      stand: ({ t }) => [
        { t, bow: 24, d: 0.3 },
        { t: t + 0.18, sit: 0, arms: 'rest', d: 0.6 },
        { t: t + 0.45, bow: 0 },
      ],
      lookaround: ({ t }) => [
        { t, headTurn: -48, look: [-1, 0], d: 0.4 },
        { t: t + 0.8, headTurn: 48, look: [1, 0], d: 0.5 },
        { t: t + 1.7, headTurn: 0, look: [0, 0] },
      ],
      stretch: ({ t, for: d = 1.5 }) => [
        { t, arms: 'cheer', face: 'sleepy', nod: -10, bow: -8, d: 0.7 },
        { t: t + d, arms: 'rest', nod: 0, bow: 0 },
      ],
      sneeze: ({ t, h }) => [
        { t, nod: -12, face: 'sleepy', d: 0.4 },
        { t: t + 0.5, nod: 24, bow: 18, [h]: 'mouth', face: 'hurt', d: 0.14 },
        { t: t + 1.1, nod: 0, bow: 0, [h]: 'rest', face: 'neutral' },
      ],
      faint: ({ t, k }) => [
        { t, face: 'dizzy', tilt: 10, lean: 4, d: 0.4 },
        { t: t + 0.5, lie: k.to || 1, face: 'asleep', arms: 'open', d: 0.75 },
      ],
      getup: ({ t }) => [{ t, lie: 0, face: 'dizzy', arms: 'rest', d: 0.9 }],
      sleep: ({ t, k }) => [
        { t, lie: k.to || 1, face: 'asleep', d: 0.9 },
        { t, a: 'rest', b: 'belly' },
      ],
      push: ({ t, for: d = 2 }) => [
        { t, arms: 'push', bow: 24, crouch: 0.2, face: 'focused', d: 0.35 },
        { t: t + d, arms: 'rest', bow: 0, crouch: 0 },
      ],
      type: ({ t, for: d = 2.4 }) => [
        { t, arms: 'type', nod: 12, face: 'focused', d: 0.35 },
        { t: t + d, arms: 'rest', nod: 0 },
      ],
      knock: ({ t, h }) => [
        { t, [h]: 'stop', d: 0.3 },
        ...rep(t + 0.3, 3, 0.2, (q) => [
          { t: q, [h]: 'hold', d: 0.1 },
          { t: q + 0.1, [h]: 'stop', d: 0.08 },
        ]),
        { t: t + 1.1, [h]: 'rest' },
      ],
      kick: ({ t, k }) => [
        { t, lean: (k.to || 1) * -9, d: 0.25 },
        { t: t + 0.22, foot: k.to || 1, d: 0.5 },
        { t: t + 0.6, lean: 0 },
      ],
    });

    const NUM = {
        turn: 0,
        lean: 0,
        bow: 0,
        tilt: 0,
        nod: 0,
        headTurn: 0,
        crouch: 0,
        talk: 0,
        lookX: 0,
        lookY: 0,
        sit: 0,
        kneel: 0,
        lie: 0,
      },
      G = 2600;
    const hands = (k) => {
      const o = {};
      for (const n of ['a', 'b']) if (k[n] ?? k.arms) o[n] = k[n] ?? k.arms;
      return o;
    };
    function expand(K, out = [], deep = 0) {
      if (deep > 6) throw Error('people: a movement calls itself');
      for (const k of K) {
        if (k.do) {
          const h = k.hand || 'b',
            f = pick('moves', k.do);
          const o = f({ t: k.t, for: k.for, h, o: h === 'b' ? 'a' : 'b', k });
          expand(o, out, deep + 1);
          const { do: _, for: __, hand, to, height, ...more } = k;
          if (Object.keys(more).length > 1) out.push(more);
        } else out.push(k);
      }
      return out;
    }

    function timeline(L, K, { x: x0, y: y0, s, place: W }) {
      const B = L.B,
        legL = B.leg[0] + B.leg[1],
        young = L.body === 'child' ? 0.78 : L.body === 'teen' ? 0.9 : 1,
        climb = legL * s * 0.42,
        mg = B.sh * 0.62 * s,
        k0 = expand(K)
          .map((k, i) => ({ ...k, i }))
          .sort((a, b) => a.t - b.t || a.i - b.i),
        walks = [],
        jumps = [],
        hits = [],
        kicks = [],
        num = {},
        arm = [[], []],
        face = [],
        looks = [],
        grabs = [],
        notes = [];
      const gr = (x, y) => (W ? W.ground(x, y, climb, y0) : y0),
        h = (y) => (y0 - y) / s; // ground in pixels; height in units above y0
      let x = x0,
        gy = gr(x0, W ? -1e9 : y0);
      if (W) gy = W.ground(x0, 1e9, 1e9, y0);
      const put = (n, t, v, d) => (num[n] ??= []).push({ t, v, d }),
        gest = (i, t, g, d) =>
          arm[i].push({ t, g: typeof g === 'function' || Array.isArray(g) ? { to: g, hand: 'open' } : g, d });
      walks.push({ t0: -1e9, t1: -1e9, x0: x, x1: x, g: h(gy) });
      for (const k of k0) {
        const d = k.d ?? 0.5;
        if (k.x != null) {
          x = k.x;
          gy = W ? W.ground(x, 1e9, 1e9, y0) : y0;
          if (k.t <= 0) walks.length = 0;
          walks.push({ t0: walks.length ? k.t : -1e9, t1: walks.length ? k.t : -1e9, x0: x, x1: x, g: h(gy) });
        }
        if (k.look) {
          put('lookX', k.t, k.look[0], 0.12);
          put('lookY', k.t, k.look[1], 0.12);
        }
        if (k.sit != null) {
          put('sit', k.t, k.sit ? 1 : 0, k.d ?? 0.7);
          if (k.sit) L.seat = k.sit === true ? 185 : k.sit;
        }
        for (const n in NUM) if (k[n] != null && n !== 'sit') put(n, k.t, +k[n], n === 'talk' ? 0.1 : d);
        const H = hands(k);
        if (H.a) gest(0, k.t, H.a, d);
        if (H.b) gest(1, k.t, H.b, d);
        if (k.face) face.push({ t: k.t, f: pick('faces', k.face) });
        if (k.wear || k.layer) looks.push({ t: k.t, d: k.d ?? 0.7, wear: k.wear, layer: k.layer });
        if (k.hit) hits.push({ t: k.t, f: min(1.6, k.hit), dir: k.from === 1 ? -1 : 1, on: k.on || 'chest' });
        if (k.foot) kicks.push({ t: k.t, dir: k.foot });
        if (k.grab) {
          const p = k.grab,
            i = p.def.two ? 2 : k.hand === 'a' ? 0 : 1,
            tk = k.t,
            wh = () => p.spot(tk - 0.001),
            tall = () => (y0 - wh().y) / s - h(gy),
            low = () => tall() < legL * 0.8;
          const L2 = p.def.two ? [0, 1] : [i];
          const sp = wh(),
            side = (lastTurn(tk) * PI) / 180,
            to = (j) => () => {
              const q = p.spot(tk - 0.001),
                w = p.def.two ? (j ? 1 : -1) * p.def.two * p.s * 0.96 : 0;
              return [
                q.x + w * cos(side),
                q.y + (w ? p.def.base * p.s * (low() ? -0.15 : 0.42) * abs(sin(side)) : 0),
                w ? 50 - (w / s) * sin(side) * 0.6 : 64,
              ];
            };
          if (sp) {
            for (const j of L2)
              gest(
                j,
                tk - (low() ? 0.52 : 0.4),
                { to: to(j), hand: p.def.two ? 'relax' : 'open', pole: [0.8, -0.5, -0.3] },
                low() ? 0.5 : 0.4,
              );
            if (low()) {
              const dp = 1 - clamp(tall() / (legL * 0.8));
              put('bow', tk - 0.5, lerp(24, 78, dp), 0.42);
              put('crouch', tk - 0.5, lerp(0.4, 1.6, dp), 0.42);
              const up = p.def.weight > 0.5 ? 1.1 : 0.55;
              put('bow', tk + 0.06, p.def.weight > 0.5 ? -6 : 0, up);
              put('crouch', tk + 0.06, 0, up);
            } else if (p.def.weight > 0.5) put('bow', tk + 0.06, -6, 0.5);
          }
          for (const j of L2) gest(j, tk + 0.02, p.def.two ? 'carry' : k.as || (p.def.hang ? 'hang' : 'hold'), 0.45);
          grabs.push({ t: tk, p, hand: i, l0: !!sp && low() });
        }
        if (k.put) {
          const p = k.put,
            g = [...grabs].reverse().find((q) => q.p === p && q.end == null);
          if (!g) notes.push(`${k.t}s: ${p.kind} is not in the hands to put down`);
          else {
            const o = k.on || {},
              X = o.x ?? x + (Math.sign(lastTurn(k.t)) || 0) * ((p.def.two || 30) * p.s * 1.1 + B.hip * s * 1.1),
              Y = o.y ?? (W ? W.ground(X, gy, climb, y0) : y0),
              q = { x: X, y: Y - p.def.base * p.s },
              low = (y0 - q.y) / s - h(gy) < legL * 0.8;
            g.end = k.t;
            g.spot = q;
            g.l1 = low;
            g.v = [0, 0];
            for (const j of g.hand === 2 ? [0, 1] : [g.hand]) {
              gest(
                j,
                k.t - 0.6,
                {
                  to: [
                    q.x + (p.def.two ? (j ? 1 : -1) * p.def.two * p.s * 0.96 * cos((lastTurn(k.t) * PI) / 180) : 0),
                    q.y + (p.def.two ? p.def.base * p.s * (low ? -0.15 : 0.42) * abs(sin((lastTurn(k.t) * PI) / 180)) : 0),
                    p.def.two ? 50 - (((j ? 1 : -1) * p.def.two * p.s) / s) * 0.6 * sin((lastTurn(k.t) * PI) / 180) : 64,
                  ],
                  hand: 'grip',
                  pole: [0.8, -0.5, -0.3],
                },
                0.6,
              );
              gest(j, k.t + 0.12, 'rest', 0.5);
            }
            if (low) {
              const dp = 1 - clamp(((y0 - q.y) / s - h(gy)) / (legL * 0.8));
              put('bow', k.t - 0.6, lerp(24, 78, dp), 0.5);
              put('crouch', k.t - 0.6, lerp(0.4, 1.6, dp), 0.5);
            }
            put('bow', k.t + 0.12, 0, 0.5);
            put('crouch', k.t + 0.12, 0, 0.5);
          }
        }
        const lose = k.drop || k.throw;
        if (lose) {
          const g = [...grabs].reverse().find((q) => q.p === lose && q.end == null);
          if (!g) notes.push(`${k.t}s: ${lose.kind} is not in the hands to ${k.drop ? 'drop' : 'throw'}`);
          else {
            g.end = k.t;
            g.v = k.throw ? k.v || [900, -700] : [0, 0];
            g.on = k.at;
            for (const j of g.hand === 2 ? [0, 1] : [g.hand]) {
              if (k.throw) {
                gest(j, k.t - 0.4, 'windup', 0.3);
                gest(j, k.t - 0.1, 'throw', 0.16);
                gest(j, k.t + 0.35, 'rest', 0.5);
              } else {
                gest(j, k.t, { ...pick('hands', g.hand === 2 ? 'carry' : 'hold'), hand: 'open' }, 0.1);
                gest(j, k.t + 0.2, 'rest', 0.5);
              }
            }
            if (g.p.def.weight > 0.5) put('bow', k.t, 0, 0.4);
          }
        }
        if (k.jump) {
          const a = h(gy),
            x1 =
              k.to != null
                ? W
                  ? clamp(k.to, W.left != null ? W.left + mg : -1e9, W.right != null ? W.right - mg : 1e9)
                  : k.to
                : x,
            g1 = W ? W.ground(x1, gy, k.jump * s, y0) : y0,
            b = h(g1);
          let ap = max(a, b) + min(k.jump, legL * 1.1),
            bonk = false;
          if (W && W.ceiling != null) {
            const lim = h(W.ceiling) - L.H - 2;
            if (ap > lim) {
              ap = max(a + 4, b, lim);
              bonk = true;
            }
          }
          const up = sqrt((2 * (ap - a)) / G),
            dn = sqrt((2 * max(2, ap - b)) / G),
            j = { t: k.t, pre: 0.26, a, b, ap, up, T: up + dn, x0: x, x1 };
          jumps.push(j);
          if (bonk) hits.push({ t: k.t + 0.26 + up, f: 0.7, dir: 1, on: 'top' });
          if (x1 !== x) {
            put('turn', k.t, Math.sign(x1 - x) * 58, 0.24);
            put('turn', k.t + j.pre + j.T + 0.2, k.then ?? 0, 0.4);
          }
          walks.push({ t0: k.t + j.pre + j.T, t1: k.t + j.pre + j.T, x0: x1, x1, g: b });
          x = x1;
          gy = g1;
        }
        const gn = Object.keys(D.gaits).find((n) => k[n] != null) || (k.go != null && (k.gait || 'walk'));
        if (gn) {
          const w = walkPlan(k, gn, k[gn] ?? k.go);
          x = w.x1;
          gy = w.gy;
        }
      }
      function walkPlan(k, gn, to) {
        const g = pick('gaits', gn),
          sl0 = min(0.85 * (g.fly > 0 ? 2 : 1), k.step ?? g.step) * legL,
          T = (k.pace ?? g.T) * young,
          LL = legL * 1.9,
          lp = [].concat(k.leap ?? []);
        if (W) {
          const q = W.reach(x, to, gy, climb, mg, (p) => lp.some((l) => abs(p - l) < LL * s * 0.62), y0);
          if (q.wall || abs(q.x - to) > 1)
            notes.push(`${k.t}s: stops at x ${Math.round(q.x)}, before ${q.wall ? 'something too high to step on' : 'the wall'}`);
          to = q.x;
        }
        const Dd = (to - x) / s,
          dir = Math.sign(Dd) || 1,
          Ds = abs(Dd),
          st = [];
        let pos = 0,
          t = 0,
          cy = gy;
        const push = (len, T2, over, air) => {
          const p1 = pos + len;
          cy = gr(x + dir * p1 * s, cy);
          st.push({ p0: pos, p1, t0: t, t1: t + T2, over, air, sl: len, g: h(cy) });
          pos = p1;
          t += T2;
        };
        const even = (d) => {
          if (d < 8) return;
          const n = max(1, Math.round(d / sl0));
          for (let i = 0; i < n; i++) push(d / n, T * (st.length || g.fly <= 0 ? 1 : 1.1), g.fly * T, g.air || 0);
        };
        for (const l of lp.map((l) => abs(l - x) / s).sort((a, b) => a - b)) {
          const a = l - LL / 2;
          if (a < pos + sl0 * 0.5 || l + LL / 2 > Ds) {
            notes.push(
              `${k.t}s: no room to leap at x ${Math.round(x + dir * l * s)}; it needs ${Math.round(LL * s * 0.5 + sl0 * s)}px before and ${Math.round(LL * s * 0.5)}px after`,
            );
            continue;
          }
          even(a - pos);
          push(LL, 0.66 * sqrt(young), 0.52 * sqrt(young), k.height ?? 105 * (legL / 368));
        }
        even(Ds - pos);
        if (!st.length) return { x1: x, gy };
        const n = st.length,
          end = t + T * 0.62,
          c = g.fly > 0 ? 0.36 : 0.5,
          N = [
            [0, 0, h(gy)],
            ...st.map((q, i) => [q.t1, q.p1 - q.sl * c, min(q.g, i ? st[i - 1].g : h(gy))]),
            [end, Ds, st[n - 1].g],
          ];
        const w = { t0: k.t, t1: k.t + end, x0: x, x1: to, g: st[n - 1].g, g0: h(gy), st, N, n, dir, gait: g, D: Ds, T, gy: cy };
        walks.push(w);
        const tn = k.t;
        put('turn', tn - 0.12, k.turn ?? dir * g.turn, 0.34);
        put('bow', tn, g.bow || 0, 0.3);
        put('turn', tn + end - T * 0.5, k.then ?? 0, 0.42);
        put('bow', tn + end - T * 0.5, 0, 0.4);
        for (const q of ['nod', 'crouch'])
          if (g[q]) {
            put(q, tn, g[q], 0.3);
            put(q, tn + end - T * 0.5, 0, 0.35);
          }
        if (g.arms !== 'rest')
          for (const i of [0, 1])
            if (!busy(i, tn)) {
              gest(i, tn, g.arms, 0.3);
              gest(i, tn + end - T * 0.4, 'rest', 0.4);
            }
        return w;
      }
      function lastTurn(t) {
        let v = 0;
        for (const q of num.turn || []) if (q.t <= t) v = q.v;
        return v;
      }
      function busy(i, t) {
        return (
          grabs.some((q) => (q.hand === i || q.hand === 2) && (q.end == null || q.end > t)) ||
          ([...arm[i]].reverse().find((q) => q.t <= t && q.g !== 'rest') !== undefined &&
            arm[i].filter((q) => q.t <= t).pop().g !== 'rest')
        );
      }
      const sortT = (a) => a.sort((p, q) => p.t - q.t);
      Object.values(num).forEach(sortT);
      arm.forEach(sortT);
      sortT(grabs);
      sortT(looks);
      const run = (K2, v, t) => {
        for (const k of K2 || []) {
          if (t < k.t && k.t > 0) break;
          v = lerp(v, k.v, k.d && k.t > 0 ? spring(inv(t, k.t, k.t + k.d)) : 1);
        }
        return v;
      };
      const seed = (L.seed ?? L.H + L.hair.length * 7 + (+L.skin || 3) * 3.1) % 10;
      // position between nodes, without a jerk: a curve through them
      const curve = (N, c, t) => {
        let i = 0;
        while (i < N.length - 2 && t > N[i + 1][0]) i++;
        const [a, b] = [N[i], N[i + 1]],
          dt = b[0] - a[0],
          f = clamp((t - a[0]) / dt),
          m = (j) => (j <= 0 || j >= N.length - 1 ? 0 : (N[j + 1][c] - N[j - 1][c]) / (N[j + 1][0] - N[j - 1][0])),
          f2 = f * f,
          f3 = f2 * f;
        return (
          (2 * f3 - 3 * f2 + 1) * a[c] + (f3 - 2 * f2 + f) * dt * m(i) + (3 * f2 - 2 * f3) * b[c] + (f3 - f2) * dt * m(i + 1)
        );
      };
      const at = (t) => {
        const P = {
          t,
          s,
          y0,
          seat: L.seat || 0,
          hip: [0, 0],
          air: 0,
          squash: 0,
          stride: [0, 0],
          fling: [
            [0, 0, 0],
            [0, 0, 0],
          ],
        };
        for (const n in NUM) P[n] = run(num[n], NUM[n], t);
        let w = walks[0];
        for (const q of walks) if (t >= q.t0) w = q;
        let u = t - w.t0;
        P.px = w.x1;
        P.base = w.g;
        P.feet = [0, 1].map(() => ({ x: 0, y: w.g, pitch: 0, on: true }));
        // footprints: a foot stays where it landed until its next step, so it never slides
        if (w.st && u < w.t1 - w.t0) {
          const { st, N, n, dir, gait: g, T } = w,
            bx = curve(N, 1, u);
          P.base = curve(N, 2, u);
          P.px = w.x0 + dir * bx * s;
          P.moving = 1;
          for (const q of st)
            if (q.over > 0 && u > q.t1 - q.over && u < q.t1) {
              const e = (u - q.t1 + q.over) / q.over;
              P.air = 4 * q.air * e * (1 - e);
            }
          P.feet = [0, 1].map((i) => {
            const mine = (k) => k >= 1 && (k + (dir > 0 ? 0 : 1)) % 2 === i;
            let last = 0,
              lg = w.g0,
              sw = null,
              since = 9;
            for (let k = 1; k <= n + 1; k++)
              if (mine(k)) {
                const q = k <= n ? st[k - 1] : { p1: w.D, t0: st[n - 1].t1, t1: w.t1 - w.t0, g: st[n - 1].g },
                  pv = k > 1 ? st[k - 2].over : 0,
                  a = k > 1 ? q.t0 - pv : 0.02,
                  b = q.t1;
                if (u >= b) {
                  last = q.p1;
                  lg = q.g;
                  since = u - b;
                } else {
                  if (u > a) sw = { k, e: (u - a) / (b - a), to: q.p1, g: q.g, first: k <= 2 && last === 0 };
                  else if (a - u < T * 0.34 && last < w.D) sw = { off: 1 - (a - u) / (T * 0.34) };
                  break;
                }
              }
            const toe = B.R * 0.2;
            if (!sw || sw.off != null) {
              const o = sw ? smooth(sw.off) : 0,
                land = last > 0 ? 1 - inv(since, 0, 0.16) : 0;
              return { x: dir * (last - bx + o * toe), y: lg, pitch: o * 0.62 - land * 0.22, on: true };
            }
            const e = sw.e,
              z = e < 0.5 ? 2 * e * e * (1.15 - 0.3 * e) : 1 - 2 * (1 - e) ** 2,
              rise = max(0, sw.g - lg),
              y =
                lerp(lg, sw.g, smooth(clamp(e * 1.5))) +
                sin(PI * (g.fly > 0 ? e ** 0.7 : e)) ** 1.2 * (legL * g.lift + rise * 0.35) +
                P.air;
            return {
              x: dir * (lerp(last + toe * (sw.first ? 0.4 : 1) * (1 - e), sw.to, clamp(z)) - bx),
              y,
              pitch: lerp(g.fly > 0 ? 1 : 0.62, -0.24, smooth(clamp(e * 1.15))),
              on: false,
            };
          });
          P.stride = [1, 0].map((i) => clamp((P.feet[i].x * dir) / legL, -0.6, 0.6));
        }
        // jump: gathers, flies on a parabola, lands and absorbs
        for (const j of jumps) {
          const c = t - j.t;
          if (c < 0 || c > j.pre + j.T + 1.1) continue;
          if (c < j.pre) P.crouch += 0.62 * smooth(c / j.pre);
          else if (c < j.pre + j.T) {
            const e = c - j.pre,
              q = e / j.T,
              far = (j.x1 - j.x0) / s;
            P.crouch += 0.62 * (1 - smooth(inv(e, 0, 0.12)));
            P.base = e < j.up ? j.a : j.b;
            const Y = e < j.up ? j.ap - (G / 2) * (j.up - e) ** 2 : j.ap - (G / 2) * (e - j.up) ** 2;
            P.air = Y - P.base;
            P.px = lerp(j.x0, j.x1, q);
            const tk = sin(PI * q),
              dd = Math.sign(far);
            P.feet = [0, 1].map((i) => ({
              x: dd * tk * (i ? 1 : -1) * (dd > 0 ? 1 : -1) * legL * 0.2,
              y: Y + tk * (far ? 34 : 26 + i * 16),
              pitch: 0.5 * tk * (1 - q) * 2 - 0.2 * q,
              on: false,
            }));
            P.stride = [-tk * 0.4, tk * 0.4];
          } else {
            const e = c - j.pre - j.T;
            P.crouch += 0.7 * exp(-6.5 * e) * sin(min(e * 16, PI / 2)) * cos(max(0, e - 0.1) * 5.5);
            P.squash += 0.035 * exp(-9 * e) * sin(min(e * 26, PI));
          }
        }
        for (const q of kicks) {
          const e = t - q.t;
          if (e < 0 || e > 0.62) continue;
          const i = q.dir > 0 ? 1 : 0,
            z =
              e < 0.16
                ? -smooth(e / 0.16) * 0.35
                : lerp(-0.35, 0.72, smooth(inv(e, 0.16, 0.28))) * (1 - smooth(inv(e, 0.36, 0.62)));
          P.feet[i] = { x: q.dir * z * legL, y: P.feet[i].y + abs(z) * legL * 0.42, pitch: -z * 0.5, on: false };
        }
        // blow: the trunk gives way, the head whips behind it, the arms fly, and it all settles
        let hurt = false;
        for (const q of hits) {
          const e = t - q.t;
          if (e < 0 || e > 2.4) continue;
          const wv = (w2, k, l = 0) => (e < l ? 0 : exp(-k * (e - l)) * sin(w2 * (e - l))),
            hd = q.on === 'head',
            f = q.f;
          if (e < 0.75 && f > 0.3) hurt = true;
          P.squash += f * 0.05 * wv(20, 9);
          if (q.on === 'top') {
            P.crouch += f * 0.3 * wv(9, 5);
            P.nod += f * 20 * wv(10, 5);
            continue;
          }
          P.lean += q.dir * f * (hd ? 17 : 38) * wv(7.4, 3);
          P.hip[0] += q.dir * f * 66 * wv(5.8, 2.9);
          P.tilt += -q.dir * f * (hd ? -34 : 20) * wv(10, 3.8, hd ? 0 : 0.03);
          P.crouch += f * 0.24 * wv(6.4, 3.8);
          P.fling = P.fling.map((v) =>
            add(v, [-q.dir * f * 100 * wv(8, 3.6, 0.02), f * 90 * wv(7.4, 3.5), f * 55 * wv(7.4, 3.6)]),
          );
        }
        ['a', 'b'].forEach((n, i) => {
          let A = [{ g: 'rest', k: 1 }];
          for (const k of arm[i]) {
            if (t < k.t && k.t > 0) break;
            A.push({ g: k.g, k: k.t > 0 ? spring(inv(t, k.t, k.t + k.d)) : 1 });
          }
          let c = 0;
          A.forEach((q, j) => {
            if (q.k === 1) c = j;
          });
          P[n] = A.slice(c);
        });
        let f = D.faces.smile;
        for (const k of face) if (t >= k.t || k.t <= 0) f = k.f;
        P.f = hurt ? D.faces.hurt : f;
        P.held = grabs.filter(
          (q) => t >= q.t && (q.end == null || t < q.end) && (!q.p.holder || !q.p.holder(t) || q.p.holder(t).g === q),
        );
        P.two = (P.held.find((q) => q.hand === 2) || { p: { def: {}, s: 1 } }).p;
        P.two = P.two.def.two ? (P.two.def.two * P.two.s) / s : 0;
        P.breath = sin(t * 2.1 + seed) * 2.4;
        P.tilt += sin(t * 1.1 + seed * 2);
        P.lean += sin(t * 0.9 + seed) * 0.5;
        const bl = (t + seed * 0.7) % 3.4;
        P.blink = bl < 0.12 ? 1 : 0;
        P.mouth = P.talk ? P.talk * [0.15, 0.8, 0.4, 1, 0.05, 0.6][Math.floor(t * 9 + seed) % 6] : 0;
        if (W) {
          if (W.ceiling != null) {
            P.top = (y0 - W.ceiling) / s;
            const room = P.top - P.base - P.air,
              need = L.H - room;
            if (need > 0 && !P.lie && !P.sit) {
              P.crouch += min(1.1, need / (legL * 0.36));
              P.bow += clamp((need / B.torso) * 45, 0, 50);
              P.nod -= 6;
            }
          }
          if (W.left != null) P.xl = (W.left - P.px) / s;
          if (W.right != null) P.xr = (W.right - P.px) / s;
        }
        for (const n in LIMIT) P[n] = clamp(P[n], ...LIMIT[n]);
        return P;
      };
      return { at, notes, looks, grabs, walks, end: max(0, ...k0.map((k) => k.t), ...walks.map((q) => q.t1)) };
    }
    return { timeline, expand };
  })(),
);
