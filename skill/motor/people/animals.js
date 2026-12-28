// Animals: the same ideas as people (bones that keep their length, feet that stay where they land, a flat drawing on top), on four legs
// or two and wings. M.animal(parent, look, keys, {x,y,s}) or W.animal(look, keys, {x}). Units are the ones of people, so sizes match.
//   go:   {t, walk|trot|run|hop:x} {t, jump:height, to:x, y} {t, fly:[x,y]} (birds) {t, x} to appear somewhere else
//   set:  {t, turn, headTurn, nod, sit, lie, wag, mouth, ears, face:'open'|'happy'|'asleep'|'angry', d}
//   do:   {t, do:'bark'|'eat'|'shake'|'sniff'|'sleep'|'beg', for:seconds}      touch: {t, grab:prop} (in the mouth) {t, drop:prop}
Object.assign(
  M,
  (() => {
    const { clamp, inv, lerp, smooth, spring } = M,
      D = M.people,
      { ik, proj, pick, v3, place } = D,
      { add, sub, mul, dot, unit } = v3,
      { f1, pt, mix2, shade, light, circle, oval, rod, curve, open, line, poly, mk, sheet, brush } = M.draw2d,
      { sin, cos, abs, PI, min, max, hypot, sqrt, atan2 } = Math,
      rad = PI / 180;
    // h: height of the shoulder. len: from hip to shoulder. rc, rm, rh: radius of chest, belly and hip. neck: [length, degrees up, radius].
    // R: head. muz: [length, radius at the face, at the nose, drop]. leg: [radius at the top, at the foot]. tail: [length, thick, thin, degrees up, curl].
    D.animals = {
      dog: {
        h: 150,
        len: 128,
        rc: 50,
        rm: 42,
        rh: 41,
        neck: [62, 62, 33],
        R: 54,
        muz: [27, 30, 24, -15],
        droop: 6,
        ear: 'flop',
        tail: [92, 12, 7, 58, 0.9],
        leg: [27, 13],
        paw: 19,
        wide: 22,
        colors: { coat: '#D0904F', second: '#FBEBD0', nose: '#2B2230', ear: '#8F5A2E' },
      },
      puppy: {
        h: 88,
        len: 78,
        rc: 37,
        rm: 34,
        rh: 33,
        neck: [36, 66, 25],
        R: 49,
        muz: [15, 24, 20, -15],
        droop: 6,
        ear: 'flop',
        tail: [46, 9, 6, 60, 0.9],
        leg: [19, 12],
        paw: 16,
        wide: 16,
        colors: { coat: '#EFD9B4', second: '#FFFFFF', nose: '#2B2230', ear: '#C99B62' },
      },
      cat: {
        h: 98,
        len: 104,
        rc: 35,
        rm: 34,
        rh: 36,
        neck: [42, 60, 23],
        R: 46,
        muz: [5, 19, 15, -15],
        droop: 4,
        ear: 'point',
        tail: [124, 10, 9, 66, 1.3],
        leg: [19, 10],
        paw: 14,
        wide: 14,
        whiskers: 1,
        colors: { coat: '#8E96A8', second: '#FFFFFF', nose: '#E58C96' },
      },
      rabbit: {
        h: 54,
        len: 46,
        rc: 32,
        rm: 39,
        rh: 43,
        neck: [34, 62, 20],
        R: 37,
        muz: [4, 17, 14, -12],
        droop: 2,
        ear: 'long',
        tail: [13, 15, 14, 30, 0],
        leg: [18, 10],
        paw: 13,
        wide: 15,
        whiskers: 1,
        colors: { coat: '#D9CDBF', second: '#FFFFFF', nose: '#E58C96' },
      },
      horse: {
        h: 372,
        len: 232,
        rc: 92,
        rm: 86,
        rh: 90,
        neck: [186, 56, 48],
        R: 64,
        muz: [86, 46, 37, -6],
        droop: 36,
        ear: 'point',
        earSize: 0.66,
        tail: [218, 20, 30, -66, 0.35],
        leg: [46, 16],
        paw: 24,
        hoof: 1,
        wide: 36,
        mane: 1,
        colors: { coat: '#A5673F', second: '#F3DFC8', nose: '#6B4630', mane: '#4A2C22', hoof: '#3A2E2C' },
      },
      cow: {
        h: 286,
        len: 236,
        rc: 100,
        rm: 108,
        rh: 98,
        neck: [96, 38, 62],
        R: 72,
        muz: [46, 54, 50, -14],
        droop: 20,
        ear: 'side',
        horns: 1,
        tail: [176, 8, 7, -80, 0.1],
        tuft: 1,
        leg: [42, 19],
        paw: 25,
        hoof: 1,
        wide: 42,
        pattern: 'patches',
        colors: { coat: '#FFFFFF', second: '#F6BDB2', nose: '#C98078', patch: '#4A4350', hoof: '#5B4A44' },
      },
      bird: {
        h: 36,
        len: 22,
        rc: 31,
        rm: 29,
        rh: 22,
        neck: [25, 66, 20],
        R: 26,
        beak: [15, 8],
        wings: 70,
        tail: [38, 7, 11, -6, 0],
        leg: [4, 3],
        paw: 11,
        wide: 9,
        birdFoot: 1,
        colors: { coat: '#4C9BD6', second: '#FBEBD0', nose: '#F2A33C', wing: '#2F74AE', leg: '#D98A3A' },
      },
    };
    // Phases of the four feet (front left, front right, hind left, hind right), part of the cycle on the floor, stride in heights, lift.
    const GAIT = {
      walk: { f: [0.25, 0.75, 0, 0.5], on: 0.64, T: 0.72, k: 1.12, lift: 0.13, bob: 0.012 },
      trot: { f: [0.5, 0, 0, 0.5], on: 0.46, T: 0.5, k: 2, lift: 0.22, bob: 0.05 },
      run: { f: [0.44, 0.56, 0, 0.12], on: 0.28, T: 0.42, k: 3.3, lift: 0.34, bob: 0.14, pitch: 7 },
      hop: { f: [0.5, 0.56, 0, 0.03], on: 0.34, T: 0.42, k: 2.6, lift: 0.4, bob: 0.4, pitch: 10 },
    };
    const MOVES = {
      bark: ({ t, for: d = 1 }) =>
        Array.from({ length: max(1, Math.round(d / 0.34)) }, (_, i) => [
          { t: t + i * 0.34, mouth: 1, nod: -12, d: 0.07 },
          { t: t + i * 0.34 + 0.14, mouth: 0, nod: 0, d: 0.1 },
        ]).flat(),
      eat: ({ t, for: d = 2 }) => [
        { t, nod: 62, d: 0.5 },
        ...Array.from({ length: Math.round((d - 0.6) / 0.26) }, (_, i) => [
          { t: t + 0.5 + i * 0.26, mouth: 0.5, d: 0.1 },
          { t: t + 0.63 + i * 0.26, mouth: 0, d: 0.1 },
        ]).flat(),
        { t: t + d, nod: 0, mouth: 0, d: 0.5 },
      ],
      sniff: ({ t, for: d = 1.4 }) => [
        { t, nod: 44, d: 0.4 },
        { t: t + d * 0.5, headTurn: 14, d: 0.3 },
        { t: t + d, nod: 0, headTurn: 0, d: 0.4 },
      ],
      shake: ({ t }) => [
        ...Array.from({ length: 7 }, (_, i) => ({ t: t + i * 0.09, headTurn: i % 2 ? 26 : -26, d: 0.09 })),
        { t: t + 0.66, headTurn: 0, d: 0.15 },
      ],
      sleep: ({ t }) => [{ t, lie: 1, face: 'asleep', nod: 26, wag: 0, d: 0.7 }],
      beg: ({ t }) => [{ t, sit: 1, nod: -14, wag: 1, face: 'happy', d: 0.5 }],
    };
    const NUM = { turn: 78, headTurn: 0, nod: 0, sit: 0, lie: 0, wag: 0.25, mouth: 0, ears: 0 };
    let uid = 0;
    function animal(parent, look = {}, play = [], { x = 540, y, s = 1, world = null } = {}) {
      y ??= world ? world.floor : 1300;
      const kind = look.kind || 'dog',
        K = pick('animals', kind),
        L = { ...K, ...look, colors: { ...K.colors, ...look.colors } },
        c = Object.fromEntries(Object.entries(L.colors).map(([k, v]) => [k, D.dye('cloth', v)])),
        h = L.h,
        W = world,
        [box, svg] = sheet(parent, 'animal art'),
        shadow = mk('ellipse', svg, { fill: '#1B1838', opacity: 0.14 }),
        g = mk('g', svg),
        id = 'an' + ++uid,
        clip = mk('path', mk('clipPath', mk('defs', svg), { id })),
        b = brush(g, ['tail', 'leg0', 'leg1', 'leg2', 'leg3', 'wing0', 'body', 'wing1', 'coat', 'neck', 'head', 'held0']),
        bird = !!L.wings;
      let segs,
        num,
        faces,
        jumps,
        flies,
        grabs,
        notes,
        cache = new Map(),
        Ks = [...play];
      const gr = (x, y1) => (W ? W.ground(x, y1 ?? 1e9, y1 == null ? 1e9 : h * 0.55 * s, y) : y);
      // distance after u seconds: speeds up, keeps the pace, slows down
      const ride = (q, u) => {
        const { D: d, v, r } = q,
          T = d / v + r;
        if (u <= 0) return 0;
        if (u >= T) return d;
        return u < r ? (v * u * u) / 2 / r : u > T - r ? d - (v * (T - u) ** 2) / 2 / r : v * (u - r / 2);
      };
      function plan() {
        segs = [];
        num = {};
        faces = [];
        jumps = [];
        flies = [];
        grabs = [];
        notes = [];
        let px = x,
          py = gr(x);
        const put = (n, t, v, d = 0.4) => (num[n] ??= []).push({ t, v, d }),
          L0 = [];
        for (const k of Ks) {
          if (k.do) {
            const f = MOVES[k.do];
            if (!f) throw Error(`animals: no "${k.do}". There is: ${Object.keys(MOVES).join(', ')}`);
            L0.push(...f(k));
          } else L0.push(k);
        }
        segs.push({ t0: -1e9, x0: px, x1: px, y1: py, D: 0 });
        for (const k of L0.map((k, i) => ({ ...k, i })).sort((a, z) => a.t - z.t || a.i - z.i)) {
          if (k.x != null) {
            px = k.x;
            py = k.y ?? gr(px);
            if (k.t <= 0) segs.length = 0;
            segs.push({ t0: segs.length ? k.t : -1e9, x0: px, x1: px, y1: py, D: 0 });
          }
          for (const n in NUM) if (k[n] != null) put(n, k.t, +k[n], k.d);
          if (k.face) faces.push({ t: k.t, f: k.face });
          if (k.grab) grabs.push({ t: k.t, p: k.grab, hand: 0 });
          if (k.drop) {
            const q = grabs.findLast((q) => q.p === k.drop && q.end == null);
            if (q) {
              q.end = k.t;
              q.v = k.v || [0, 0];
            }
          }
          const gn = Object.keys(GAIT).find((n) => k[n] != null);
          if (gn) {
            let to = k[gn];
            if (W) {
              const q = W.reach(px, to, py, h * 0.55 * s, (L.len / 2 + L.rc) * s, () => false, y);
              if (abs(q.x - to) > 1) notes.push(`${k.t}s: the ${kind} stops at x ${Math.round(q.x)}`);
              to = q.x;
            }
            const G = GAIT[gn],
              T = G.T * sqrt(h / 200) * (k.pace || 1),
              v = (G.k * h * (bird ? 1.8 : 1) * s) / T,
              d = abs(to - px),
              r = min(0.32, d / v);
            const q = { t0: k.t, x0: px, x1: to, dir: Math.sign(to - px) || 1, D: d, v, r, G, T, y0: py, y1: gr(to, py) };
            q.end = k.t + d / v + r;
            segs.push(q);
            put('turn', k.t - 0.1, k.turn ?? q.dir * 82, 0.25);
            if (k.then != null) put('turn', q.end, k.then, 0.35);
            px = to;
            py = q.y1;
          }
          if (k.jump) {
            const to = k.to ?? px,
              g1 = k.y ?? gr(to),
              up = sqrt((2 * max(k.jump * s, py - g1 + k.jump * s * 0.4)) / (2600 * s)),
              top = py - 1300 * s * up * up,
              dn = sqrt((2 * max(4, g1 - top)) / (2600 * s)),
              j = { t: k.t, pre: 0.2, up, T: up + dn, x0: px, x1: to, y0: py, y1: g1, top };
            jumps.push(j);
            if (to !== px) put('turn', k.t, Math.sign(to - px) * 82, 0.2);
            segs.push({ t0: k.t + j.pre + j.T, x0: to, x1: to, y1: g1, D: 0, on: k.y != null });
            px = to;
            py = g1;
          }
          if (k.fly) {
            const [X, Y] = k.fly,
              d = hypot(X - px, Y - py),
              T = k.for || max(0.7, d / (620 * sqrt(s)));
            flies.push({ t: k.t, T, x0: px, y0: py, x1: X, y1: Y });
            put('turn', k.t, Math.sign(X - px) * 76 || 76, 0.2);
            segs.push({ t0: k.t + T, x0: X, x1: X, y1: Y, D: 0 });
            px = X;
            py = Y;
          }
        }
        Object.values(num).forEach((a) => a.sort((p, q) => p.t - q.t));
        cache.clear();
        api.notes = notes;
        api.grabs = grabs;
        for (const q of grabs) q.p.owners.add(api);
        return api;
      }
      const run = (n, t) => {
        let v = NUM[n];
        for (const k of num[n] || []) {
          if (t < k.t && k.t > 0) break;
          v = lerp(v, k.v, k.t > 0 ? spring(inv(t, k.t, k.t + k.d)) : 1);
        }
        return v;
      };
      function solve(t) {
        const P = { t, s, y0: y };
        for (const n in NUM) P[n] = run(n, t);
        let q = segs[0];
        for (const z of segs) if (t >= z.t0) q = z;
        const u = t - q.t0,
          G = q.G,
          T = q.T;
        P.px = q.dir ? q.x0 + q.dir * ride(q, u) : q.x1;
        let air = 0,
          pitch = 0,
          tuck = 0,
          flap = null;
        P.speed = q.D && u < q.end - q.t0 ? 1 : 0;
        const th = P.turn * rad,
          F = [sin(th), 0, cos(th)],
          X = [cos(th), 0, -sin(th)],
          fx = F[0] || 1e-3,
          half = L.len / 2,
          flat = (o, f) => add(mul(X, o), F, f);
        const gy = (px) => (y - gr(px, q.y0 ?? q.y1)) / s,
          soft = (px) => {
            let a = 0;
            for (let i = -2; i <= 2; i++) a += gy(px + i * h * 0.16 * s);
            return a / 5;
          };
        let base = q.G || (W && !flies.length && !q.on) ? 0 : (y - q.y1) / s,
          gF = 0,
          gH = 0;
        if (q.G || (W && !flies.length && !q.on)) {
          gF = soft(P.px + F[0] * half * s);
          gH = soft(P.px - F[0] * half * s);
        } else gF = gH = base;
        // feet: planted where the body passes in the middle of their time on the floor
        const foot = [0, 1, 2, 3].map((i) => {
          const sd = i % 2 ? 1 : -1,
            fr = i < 2,
            o = flat(sd * L.wide, bird ? 0 : (fr ? 1 : -1) * half * (fr ? 1.02 : 0.96)),
            rest = { at: [o[0], q.G ? gy(P.px + o[0] * s) : fr ? gF : gH, o[2]], up: 0, pitch: 0 };
          if (!q.G) return rest;
          const ph = u / T - G.f[i],
            n = Math.floor(ph),
            e = ph - n,
            mid = (n + G.on / 2 + G.f[i]) * T,
            A = q.x0 + q.dir * ride(q, mid),
            Z = q.x0 + q.dir * ride(q, mid + T),
            lx = (v) => (v - P.px) / s + o[0],
            ya = gy(A + o[0] * s),
            yz = gy(Z + o[0] * s);
          if (e < G.on) return { at: [lx(A), ya, o[2]], up: 0, pitch: 0 };
          const k = (e - G.on) / (1 - G.on),
            z = smooth(k),
            go = clamp(abs(Z - A) / (h * 0.3 * s));
          return {
            at: [lx(lerp(A, Z, z)), lerp(ya, yz, smooth(clamp(k * 1.5))) + sin(PI * k) * h * G.lift * go, o[2]],
            up: sin(PI * k) * go,
            pitch: (1 - k) * go,
          };
        });
        if (q.G && P.speed) {
          const c = (u / T) * 2 * PI,
            go = min(1, u / 0.3, (q.end - t) / 0.3);
          air = h * G.bob * go * (G.pitch ? max(0, sin(c - 0.9)) : abs(sin(c)));
          pitch = (G.pitch || 0) * sin(c + 0.6) * go;
        }
        for (const j of jumps) {
          const e = t - j.t;
          if (e < 0 || e > j.pre + j.T + 0.5) continue;
          if (e < j.pre) air -= h * 0.2 * smooth(e / j.pre);
          else if (e < j.pre + j.T) {
            const f = e - j.pre,
              Y = j.top + 1300 * s * (f - j.up) ** 2,
              z = f / j.T;
            P.px = lerp(j.x0, j.x1, z);
            gF = gH = (y - Y) / s;
            tuck = sin(PI * z);
            pitch = lerp(16, -14, z);
            for (let i = 0; i < 4; i++) {
              const o = flat((i % 2 ? 1 : -1) * L.wide, bird ? 0 : (i < 2 ? 1 : -1) * half * (1 + 0.35 * tuck));
              foot[i] = { at: [o[0], gF + h * 0.22 * tuck, o[2]], up: tuck, pitch: tuck };
            }
          } else {
            const f = e - j.pre - j.T;
            air -= h * 0.18 * Math.exp(-7 * f) * cos(f * 9);
          }
        }
        for (const f of flies) {
          const e = t - f.t;
          if (e < 0 || e > f.T) continue;
          const z = smooth(e / f.T);
          P.px = lerp(f.x0, f.x1, z);
          const Y = lerp(f.y0, f.y1, z) - sin(PI * z) * 70 * s;
          gF = gH = (y - Y) / s;
          flap = sin(e * 34);
          tuck = min(1, e * 6, (f.T - e) * 5);
          pitch = 14 * tuck;
          for (let i = 0; i < 4; i++) {
            const o = flat((i % 2 ? 1 : -1) * L.wide, -10 * tuck);
            foot[i] = { at: [o[0], gF + h * 0.55 * tuck, o[2]], up: tuck, pitch: tuck };
          }
        }
        const br = sin(t * 2.3 + h) * 1.4,
          sit = P.sit * (1 - (P.speed ? 1 : 0)),
          lie = P.lie,
          up = [0, 1, 0];
        let S = add(flat(0, half), [0, gF + h + air + br * 0.5, 0]),
          H = add(flat(0, -half), [0, gH + h * (L.rh > L.rc ? 0.92 : 0.97) + air, 0]);
        S = add(S, [0, sin(pitch * rad) * half, 0]);
        H = add(H, [0, -sin(pitch * rad) * half, 0]);
        if (sit)
          ((H = mix(H, add(flat(0, -half * 0.35), [0, gH + L.rh * 0.95, 0]), sit)),
            (S = mix(S, add(flat(0, half * 0.78), [0, gF + h * 1.04 + br * 0.5, 0]), sit)));
        if (lie)
          ((S = mix(S, add(flat(0, half), [0, gF + L.rc * 0.95 + br * 0.5, 0]), lie)),
            (H = mix(H, add(flat(0, -half), [0, gH + L.rh * 0.95, 0]), lie)));
        const ax = unit(sub(S, H)),
          r = { P, L, th, F, X, S, H, ax, foot, flap, tuck, sit, lie, base: (gF + gH) / 2, up };
        r.leg = foot.map((f, i) => {
          const fr = i < 2,
            sd = i % 2 ? 1 : -1;
          let a = add(fr ? S : H, X, sd * L.wide * (fr ? 0.9 : 1)),
            e = add(f.at, [0, L.paw * 0.55, 0]);
          const lead = dot(sub(e, a), F),
            len_ = h - L.paw * 0.55;
          if (!bird && !sit && !lie) a = add(a, F, clamp(lead * 0.42, -L.rc * 0.45, L.rc * 0.45));
          if (bird) a = add(mix(H, S, 0.45), add(mul(X, sd * L.wide), [0, -L.rm * 0.7, 0]));
          if (sit && !fr) e = mix(e, add(add(H, flat(sd * L.wide * 1.5, h * 0.34)), [0, gH + L.paw * 0.55 - H[1], 0]), sit);
          if (lie)
            e = mix(
              e,
              add(add(fr ? S : H, flat(sd * L.wide * (fr ? 0.8 : 1.7), fr ? h * 0.44 + L.rc * 0.4 : h * 0.3)), [
                0,
                (fr ? gF : gH) + L.paw * 0.55 - (fr ? S : H)[1],
                0,
              ]),
              lie,
            );
          if (fr || bird) {
            const l = bird ? h * 0.52 : len_ * 0.507,
              k = ik(a, e, l, l, lie ? [0, 1, 0] : add(mul(F, bird || L.hoof ? 1 : -1), [0, -0.1, 0]));
            return { a, mid: k.mid, end: k.end, hock: k.end };
          }
          const m = h * 0.28,
            an = (0.24 + f.pitch * 0.6) * (1 - lie) + (sit || lie ? 1.15 * max(sit, lie) : 0),
            hock = add(e, add(mul(F, -sin(an) * m), [0, cos(an) * m, 0])),
            l = (h * (L.rh > L.rc ? 0.92 : 0.97) - L.paw * 0.55 - m * 0.97) * 0.512,
            k = ik(a, hock, l, l, add(F, [0, 0.1, 0]));
          return { a, mid: k.mid, hock: k.end, end: add(e, sub(k.end, hock)) };
        });
        // neck and head: the body's pitch barely reaches the head
        const na = (L.neck[1] - P.nod * 1.15 - lie * 8 + (q.G && G.pitch ? -10 : 0)) * rad,
          hy = (P.turn + P.headTurn) * rad,
          Fh = [sin(hy), 0, cos(hy)],
          nf = unit(add(F, Fh, 0.6));
        r.N = add(S, add(mul(F, L.rc * 0.35), [0, L.rc * 0.35, 0]));
        r.C = add(r.N, add(mul(nf, cos(na) * L.neck[0]), [0, sin(na) * L.neck[0], 0]));
        const floor = gF + L.R * 0.9;
        if (r.C[1] < floor) r.C[1] = floor;
        const np = -(P.nod * 0.75 + (L.droop || 0)) * rad;
        r.f = unit(add(mul(Fh, cos(np)), [0, sin(np), 0]));
        r.hx = [cos(hy), 0, -sin(hy)];
        r.hu = unit(
          [r.hx[1] * r.f[2] - r.hx[2] * r.f[1], r.hx[2] * r.f[0] - r.hx[0] * r.f[2], r.hx[0] * r.f[1] - r.hx[1] * r.f[0]].map(
            (v) => -v,
          ),
        );
        r.on = (q, l, k = 1) =>
          add(
            r.C,
            add(add(mul(r.f, cos(q * rad) * cos(l * rad)), mul(r.hx, sin(q * rad) * cos(l * rad))), mul(r.hu, sin(l * rad))),
            L.R * k,
          );
        r.nose = L.muz ? add(add(r.C, r.f, L.R * 0.6 + L.muz[0]), r.hu, L.muz[3]) : add(r.C, r.f, L.R + L.beak[0]);
        r.jaw = L.muz ? add(r.nose, r.hu, -L.muz[2] * 1.1) : r.nose;
        let fc = 'open';
        for (const k of faces) if (t >= k.t || k.t <= 0) fc = k.f;
        P.face = fc;
        P.blink = (t + h * 0.13) % 3.7 < 0.12;
        return r;
      }
      const mix = (a, z, k) => add(a, sub(z, a), k);
      const api = {
        box,
        L,
        y,
        s,
        kind,
        plan,
        add(k) {
          Ks = [...Ks, ...k];
          return plan();
        },
        pose(t) {
          const k = Math.round(t * 6000);
          let r = cache.get(k);
          if (!r) {
            if (cache.size > 400) cache.clear();
            cache.set(k, (r = solve(k / 6000)));
          }
          return r;
        },
        // 'head', 'back', 'mouth', 'top' of the animal on the stage: to pet it, ride it, or put a bubble there
        at(t, part = 'mouth') {
          const r = api.pose(t),
            p = proj(
              part === 'head'
                ? add(r.C, r.hu, L.R * 0.8)
                : part === 'top'
                  ? add(r.C, r.hu, L.R * 2.2)
                  : part === 'back'
                    ? add(mix(r.H, r.S, 0.5), [0, L.rm, 0])
                    : r.jaw,
            ),
            n = proj(r.C);
          return { x: r.P.px + p[0] * s, y: y + p[1] * s, z: p[2], angle: 0 };
        },
        draw(t, o = 1) {
          M.show(box, o);
          if (o <= 0.001) return;
          const r = api.pose(t),
            P = r.P,
            b4 = api.pose(t - 0.09),
            Q = proj,
            sz = sin(r.th),
            cz = cos(r.th),
            coat = c.coat,
            sec = c.second,
            E = [];
          g.setAttribute('transform', `translate(${f1(P.px)} ${y}) scale(${s})`);
          const alt = max(0, min(...r.foot.map((f) => f.at[1])) - (y - gr(P.px, y - r.base * s + 20)) / s),
            fw = (L.len * 0.5 * abs(sz) + L.rc * 1.15) * s;
          shadow.setAttribute('cx', f1(P.px));
          shadow.setAttribute('cy', f1((bird && flies.length ? y - (r.base - alt) * s : gr(P.px, y - r.base * s)) + 4 * s));
          shadow.setAttribute('rx', f1(fw));
          shadow.setAttribute('ry', f1(min(fw * 0.16, 26 * s)));
          shadow.setAttribute('opacity', (0.14 * (1 - min(0.9, alt / 300))).toFixed(3));
          // legs: the pair on the far side is darker
          r.leg.forEach((k, i) => {
            if (bird && i < 2) return b.put('leg' + i, []);
            const near = (i % 2 ? 1 : -1) * -sz >= -0.01,
              dk = near || abs(sz) < 0.3 ? 0 : 0.15,
              cl = shade(coat, dk),
              a = Q(k.a),
              m = Q(k.mid),
              hk = Q(k.hock),
              e = Q(k.end),
              [R0, R1] = L.leg,
              fr = i < 2,
              dir = [sz, 0.09 * cz],
              toe = [e[0] + dir[0] * L.paw * 0.62, e[1] + L.paw * 0.12 + max(0, cz) * L.paw * 0.2],
              sock = L.socks ? shade(sec, dk) : null;
            if (bird) {
              const lc = shade(c.leg, dk),
                t0 = (q) => [e[0] + sin(r.th + q) * L.paw, e[1] + 4 + cos(r.th + q) * 3];
              return b.put('leg' + i, [
                [
                  line([a, m, e]) +
                    [-0.6, 0, 0.6].map((q) => line([e, t0(q)])).join('') +
                    line([e, [e[0] - sz * L.paw * 0.6, e[1] + 4]]),
                  lc,
                  { stroke: 3.6 },
                ],
              ]);
            }
            const foot_ = L.hoof
              ? [
                  poly([
                    [e[0] - R1 * 0.8, e[1] - L.paw * 0.5],
                    [e[0] + R1 * 0.8, e[1] - L.paw * 0.5],
                    [e[0] + R1 * 1.05 + sz * 5, e[1] + L.paw * 0.52],
                    [e[0] - R1 * 1.05 + sz * 2, e[1] + L.paw * 0.52],
                  ]),
                  shade(c.hoof, dk),
                ]
              : [rod(e, toe, L.paw * 0.55, L.paw * 0.5), sock || cl];
            b.put(
              'leg' + i,
              fr
                ? [
                    [rod(a, m, R0 * 1.12, R1 * 1.28) + rod(m, e, R1 * 1.22, R1), cl],
                    sock && [rod(mix2(m, e, 0.6), e, R1 * 1.08, R1 * 1.04), sock],
                    foot_,
                  ]
                : [
                    [rod(a, m, R0 * 1.5, R0 * 0.86) + rod(m, hk, R0 * 0.86, R1 * 1.08) + rod(hk, e, R1 * 1.08, R1), cl],
                    sock && [rod(mix2(hk, e, 0.35), e, R1 * 1.08, R1 * 1.04), sock],
                    foot_,
                  ],
            );
          });
          // trunk
          const S = Q(r.S),
            H = Q(r.H),
            mid = mix2(H, S, 0.5),
            B = [mid[0], mid[1] + (L.rh + L.rc) / 2 - L.rm - 2],
            body = rod(H, B, L.rh, L.rm) + rod(B, S, L.rm, L.rc) + rod(H, S, L.rh * 0.98, L.rc * 0.98);
          clip.setAttribute('d', body);
          const O = { clip: id },
            T = [[body, coat]],
            al = (k, v) => {
              const a = mix2(H, S, k);
              return [a[0], a[1] + v * lerp(L.rh, L.rc, k)];
            };
          if ((L.belly ?? (sec !== coat && !L.pattern && !L.hoof)) && !r.sit)
            T.push([rod(al(0.1, 1.05), al(0.86, 1.0), L.rm * 0.34, L.rc * 0.5), sec, O]);
          T.push([rod(al(-0.3, 1.35), al(1.3, 1.35), L.rm * 0.55, L.rc * 0.6), '#241A3E', { clip: id, o: 0.09 }]);
          b.put('body', T);
          {
            const T = [];
            if (L.pattern === 'patches')
              T.push([
                curve([al(-0.35, -0.9), al(0.1, -1.1), al(0.3, -0.6), al(0.12, -0.1), al(-0.2, -0.2)]) +
                  curve([al(0.48, -0.75), al(0.78, -0.7), al(0.86, -0.1), al(0.66, 0.35), al(0.42, 0.1)]) +
                  curve([al(1.1, -1.2), al(1.45, -0.6), al(1.2, -0.3), al(1.02, -0.7)]),
                c.patch || shade(coat, 0.5),
                O,
              ]);
            if (L.pattern === 'stripes')
              for (const k of [-0.1, 0.12, 0.34, 0.56, 0.78, 1])
                T.push([
                  open([al(k, -1.1), al(k + 0.03, -0.45), al(k - 0.01, 0.1)]),
                  c.patch || shade(coat, 0.3),
                  { stroke: L.rm * 0.2, clip: id },
                ]);
            if (L.pattern === 'spots')
              for (const [k, v] of [
                [0, -0.5],
                [0.22, 0.1],
                [0.4, -0.6],
                [0.6, -0.05],
                [0.82, -0.55],
                [1, 0.15],
                [0.12, 0.5],
              ])
                T.push([circle(al(k, v), L.rm * 0.17), c.patch || shade(coat, 0.4), O]);
            b.put('coat', T);
          }
          // tail: wags, and lags behind the body
          const [tl, t0, t1, ta, tc] = L.tail,
            wg = sin(t * (6 + P.wag * 13)) * P.wag * (bird ? 0.1 : 0.75),
            lag = clamp(((b4.P.px - P.px) / s) * 0.011, -0.6, 0.6),
            tb = add(r.H, add(mul(r.F, -L.rh * 0.86), [0, L.rh * (ta < 0 ? 0.42 : 0.5), 0])),
            tp = [];
          for (let i = 0; i <= 7; i++) {
            const k = i / 7,
              an = (ta * (1 - 0.75 * max(r.lie, r.sit)) + (P.speed && ta < 0 ? 22 : 0)) * rad + k * tc,
              q = add(
                tb,
                add(
                  add(mul(r.F, -cos(an) * tl * k), [0, sin(an) * tl * k - (ta < 0 ? 0 : k * k * 8), 0]),
                  r.X,
                  wg * tl * k * 0.8,
                ),
              );
            if (q[1] < r.base + t1) q[1] = r.base + t1;
            const z = Q(q);
            tp.push([z[0] + lag * tl * k * k * 0.4 + wg * sz * tl * k * 0.22, z[1]]);
          }
          const tco = L.mane ? c.mane : bird ? c.wing : coat;
          let td = '';
          for (let i = 0; i < 7; i++) td += rod(tp[i], tp[i + 1], lerp(t0, t1, i / 7), lerp(t0, t1, (i + 1) / 7));
          b.put('tail', [
            [td, tco],
            L.pattern === 'stripes' && [
              [2, 4, 6]
                .map((i) =>
                  line([
                    [tp[i][0] - 4, tp[i][1] - 6],
                    [tp[i][0] + 4, tp[i][1] + 6],
                  ]),
                )
                .join(''),
              c.patch || shade(coat, 0.3),
              { stroke: 7 },
            ],
            L.tuft && [circle(tp[7], t1 * 2.1), c.patch || shade(coat, 0.4)],
            L.tip && [circle(tp[7], t1 * 1.1) + rod(tp[6], tp[7], t1 * 1.05, t1 * 1.05), sec],
          ]);
          // wings
          if (bird)
            for (const i of [0, 1]) {
              const sd = i ? -Math.sign(sz || 1) : Math.sign(sz || 1),
                a = add(mix(r.H, r.S, 0.72), add(mul(r.X, -sd * L.rc * 0.6 * -1), [0, L.rc * 0.3, 0])),
                W2 = L.wings;
              if (r.flap == null) {
                const a2 = Q(add(a, [0, -2, 0])),
                  z = Q(add(add(a, r.F, -W2 * 0.72), [0, -W2 * 0.16, 0]));
                b.put('wing' + i, i ? [[rod(a2, z, L.rc * 0.52, 5), c.wing]] : []);
              } else {
                const an = r.flap * 1.05 + 0.25,
                  tip = add(add(a, r.X, sd * cos(an) * W2), [0, sin(an) * W2 * 1.15, 0]),
                  el = add(add(a, r.X, sd * cos(an) * W2 * 0.5), [0, sin(an) * W2 * 0.62, 0]),
                  bk = (q) => add(q, r.F, -W2 * 0.5);
                b.put('wing' + i, [
                  [
                    curve([Q(add(a, r.F, 6)), Q(add(el, r.F, 8)), Q(tip), Q(bk(mix(el, tip, 0.55))), Q(bk(el)), Q(bk(a))]),
                    i ? c.wing : shade(c.wing, 0.16),
                  ],
                ]);
              }
            }
          // neck and mane
          const N = Q(r.N),
            C = Q(r.C),
            nr = L.neck[2],
            NK = [[rod(Q(add(r.S, r.F, L.rc * 0.12)), C, L.rc * 0.84, nr * 0.84), coat]];
          if (L.mane) {
            const sw = clamp(((b4.P.px - P.px) / s) * 1.1, -46, 46),
              dr = sz * (cz > 0.55 ? 0.2 : 1),
              a = Q(add(add(r.C, r.f, -L.R * 0.35), r.hu, L.R * 0.95)),
              z = Q(add(r.S, add(mul(r.F, -L.rc * 0.25), [0, L.rc * 0.98, 0]))),
              in_ = [],
              out_ = [];
            for (let i = 0; i <= 6; i++) {
              const k = i / 6,
                p = mix2(a, z, k),
                bow = sin(PI * k);
              in_.push([p[0] + dr * (20 + bow * 26), p[1] + bow * 14 + 8]);
              out_.push([p[0] - dr * (8 + bow * 16) + sw * bow, p[1] + (i % 2 ? 18 : 2) - bow * 4]);
            }
            NK.push([curve([...out_, ...in_.reverse()]), c.mane]);
          }
          if (L.collar)
            NK.push(
              [
                line(
                  [mix2(N, C, 0.55)].flatMap((p) => {
                    const d = [C[1] - N[1], N[0] - C[0]],
                      l = hypot(...d) || 1;
                    return [
                      [p[0] - (d[0] / l) * nr * 0.86, p[1] - (d[1] / l) * nr * 0.86],
                      [p[0] + (d[0] / l) * nr * 0.86, p[1] + (d[1] / l) * nr * 0.86],
                    ];
                  }),
                ),
                L.collar,
                { stroke: nr * 0.34 },
              ],
              [circle([mix2(N, C, 0.55)[0] + sz * nr * 0.7, mix2(N, C, 0.55)[1] + nr * 0.42], nr * 0.2), '#F2B63C'],
            );
          b.put('neck', NK);
          // head
          const Hd = [],
            R = L.R,
            see = (p) => p[2] - r.C[2],
            ears = (front) => {
              for (const sd of [-1, 1]) {
                const q = r.on(
                    L.ear === 'side' ? sd * 82 : sd * (L.ear === 'point' ? 44 : L.ear === 'long' ? 24 : 80),
                    L.ear === 'side' ? 28 : L.ear === 'flop' ? 44 : 58,
                    0.92,
                  ),
                  fr = see(q) > -R * 0.12;
                if (fr !== front || L.ear === undefined) continue;
                const p = Q(q),
                  k = (L.earSize || 1) * R,
                  out = Q(add(q, r.hx, sd * 10))[0] - p[0],
                  ec = fr ? shade(coat, L.ear === 'flop' ? 0.2 : 0) : shade(coat, 0.18),
                  lagx = clamp(((b4.P.px - P.px) / s) * 0.9, -R * 0.5, R * 0.5),
                  u = [(p[0] - C[0]) / R, (p[1] - C[1]) / R];
                if (L.ear === 'point') {
                  const tp2 = [p[0] + out * 0.8 + u[0] * k * 0.35 + lagx * 0.2, p[1] - k * (0.86 - 0.4 * P.ears)],
                    w = k * 0.42;
                  Hd.push([poly([[p[0] - w, p[1] + k * 0.2], tp2, [p[0] + w, p[1] + k * 0.2]]), ec, { edge: [ec, 5] }]);
                  if (fr && cz > -0.3)
                    Hd.push([
                      poly([[p[0] - w * 0.45, p[1] + k * 0.12], mix2(p, tp2, 0.72), [p[0] + w * 0.45, p[1] + k * 0.12]]),
                      shade(tone_(coat), 0.0),
                    ]);
                } else if (L.ear === 'flop') {
                  const lift = P.speed ? 12 : 0;
                  const e2 = c.ear ? (fr ? c.ear : shade(c.ear, 0.15)) : ec;
                  Hd.push([
                    rod([p[0], p[1] - k * 0.06], [p[0] + out * 1.5 + lagx, p[1] + k * 0.82 - lift], k * 0.24, k * 0.33),
                    e2,
                  ]);
                } else if (L.ear === 'long') {
                  const a = (P.speed || r.lie ? 1.1 : 0.12) * -(Math.sign(sz) || 1),
                    tp2 = [p[0] + sin(a) * k * 1.9 + out * 1.2, p[1] - cos(a) * k * 1.9];
                  Hd.push([rod(p, tp2, k * 0.24, k * 0.27), ec]);
                  if (fr) Hd.push([rod(mix2(p, tp2, 0.2), mix2(p, tp2, 0.95), k * 0.1, k * 0.14), '#E9AFAE']);
                } else Hd.push([rod(p, [p[0] + out * 3.2, p[1] + 8], k * 0.2, k * 0.27), ec]);
              }
            };
          const tone_ = () => '#E9AFAE',
            hornz = (f) => {
              if (!L.horns) return;
              for (const sd of [-1, 1]) {
                const q = r.on(sd * 52, 52, 0.95);
                if (see(q) > 0 !== f) continue;
                const p = Q(q),
                  o = Q(add(q, r.hx, sd * 24));
                Hd.push([open([p, [o[0], p[1] - 12], [o[0] + (o[0] - p[0]) * 0.1, p[1] - 38]]), '#E9DCC4', { stroke: 12 }]);
              }
            };
          ears(false);
          hornz(false);
          Hd.push([circle(C, R), coat]);
          if (L.pattern === 'patches') Hd.push([circle(Q(r.on(40, 30, 0.55)), R * 0.44), c.patch]);
          if (L.pattern === 'stripes' && cz > -0.5)
            Hd.push([
              [-16, 0, 16].map((q) => line([Q(r.on(q, 52, 1)), Q(r.on(q, 78, 1))])).join(''),
              c.patch || shade(coat, 0.3),
              { stroke: 6 },
            ]);
          const eye = () => {
            for (const sd of [-1, 1]) {
              const q = r.on(sd * (L.hoof ? 50 : bird ? 50 : 36), L.hoof ? 30 : 20, 0.95);
              if ((see(q) < R * 0.03 && abs(sz) < 0.99) || see(q) < -R * 0.1) continue;
              const p = Q(q),
                k = R * (bird ? 0.2 : L.hoof ? 0.16 : 0.18),
                w = 0.55 + 0.45 * clamp(see(q) / R),
                cl = '#251C2B',
                f = P.face;
              if (f === 'asleep' || f === 'happy' || P.blink) {
                const v = f === 'happy' ? -1 : 0.7;
                Hd.push([
                  `M${f1(p[0] - k * 1.1)} ${f1(p[1])}Q${f1(p[0])} ${f1(p[1] + v * k * 1.2)} ${f1(p[0] + k * 1.1)} ${f1(p[1])}`,
                  cl,
                  { stroke: max(2.4, k * 0.5) },
                ]);
              } else {
                Hd.push([oval(p, k * w, k * 1.12), cl], [circle([p[0] + k * 0.26, p[1] - k * 0.4], k * 0.32), '#FFFFFF']);
                if (f === 'angry')
                  Hd.push([
                    line([
                      [p[0] - k * 1.3 * Math.sign(sz || sd), p[1] - k * 1.4],
                      [p[0] + k * 1.2 * Math.sign(sz || sd), p[1] - k * 0.8],
                    ]),
                    shade(coat, 0.45),
                    { stroke: 4 },
                  ]);
              }
            }
          };
          const Z = Q(r.nose),
            back = r.f[2] < -0.35;
          if (back) {
          } else if (bird) {
            eye();
            const a = Q(add(r.C, r.f, R * 0.7)),
              k = L.beak[1],
              op = P.mouth * 7;
            Hd.push(
              [
                poly([
                  [a[0], a[1] - k],
                  [Z[0], Z[1] - op * 0.4],
                  [a[0], a[1] + k * 0.2],
                ]),
                c.nose,
                { edge: [c.nose, 3] },
              ],
              [
                poly([
                  [a[0], a[1]],
                  [lerp(a[0], Z[0], 0.8), Z[1] + 3 + op],
                  [a[0], a[1] + k],
                ]),
                shade(c.nose, 0.18),
                { edge: [shade(c.nose, 0.18), 3] },
              ],
            );
          } else {
            const [ml, m0, m1] = L.muz,
              a = Q(add(add(r.C, r.f, R * 0.5), r.hu, L.muz[3] * 0.7)),
              op = P.mouth,
              dn = [-r.hu[0], r.hu[1]],
              jw = [Z[0] + dn[0] * m1 * (0.55 + op * 0.75) - r.f[0] * 8, Z[1] + dn[1] * m1 * (0.55 + op * 0.75)],
              a2 = [a[0] + dn[0] * m0 * 0.4, a[1] + dn[1] * m0 * 0.4];
            if (op > 0.05)
              Hd.push(
                [rod(a2, jw, m0 * 0.6, m1 * 0.62), shade(sec, 0.1)],
                [rod(mix2(a2, Z, 0.35), [lerp(jw[0], Z[0], 0.35), lerp(jw[1], Z[1], 0.45)], m0 * 0.42, m1 * 0.55), '#6B1F2B'],
                [rod(mix2(a2, jw, 0.5), [jw[0] + r.f[0] * 3, jw[1] - m1 * 0.2], m1 * 0.4, m1 * 0.42), '#E8747A'],
              );
            Hd.push(
              L.hoof ? [rod(a, Z, m0, m1), coat] : [rod(a, Z, m0, m1), sec],
              L.hoof && [rod(mix2(a, Z, 0.62), Z, lerp(m0, m1, 0.62), m1), sec],
            );
            eye();
            const np = [Z[0] + r.f[0] * m1 * 0.62, Z[1] - m1 * 0.42 + max(0, r.f[2]) * m1 * 0.1];
            Hd.push(
              L.hoof
                ? [
                    circle([np[0] - abs(cz) * m1 * 0.45 - sz * 2, np[1] + m1 * 0.5], m1 * 0.15) +
                      (cz > 0.3 ? circle([np[0] + abs(cz) * m1 * 0.45, np[1] + m1 * 0.5], m1 * 0.15) : ''),
                    c.nose,
                  ]
                : [oval(np, m1 * 0.42 + 2, m1 * 0.32 + 1.5), c.nose],
            );
            if (op <= 0.05) {
              const f = P.face === 'happy' ? 1.5 : 1,
                mx = Z[0] + r.f[0] * m1 * 0.3,
                my = Z[1] + m1 * 0.36;
              Hd.push([
                abs(sz) > 0.5
                  ? open([
                      [mx + sz * m1 * 0.1, my - m1 * 0.1],
                      [mx - sz * m1 * 0.6, my + m1 * 0.12 * f],
                      [mx - sz * m1 * 1.35, my - m1 * 0.2 * f],
                    ])
                  : open([
                      [mx - m1 * 0.7, my - 1],
                      [mx - m1 * 0.35, my + m1 * 0.26 * f],
                      [mx, my - 1],
                    ]) +
                    open([
                      [mx, my - 1],
                      [mx + m1 * 0.35, my + m1 * 0.26 * f],
                      [mx + m1 * 0.7, my - 1],
                    ]),
                shade(sec, 0.45),
                { stroke: 3 },
              ]);
            }
            if (L.whiskers)
              Hd.push([
                [-1, 1]
                  .flatMap((sd) =>
                    abs(sz) > 0.5 && sd * sz > 0
                      ? []
                      : [-6, 2].map((v) =>
                          line([
                            [Z[0] + sd * m1 * 0.7, Z[1] + v],
                            [Z[0] + sd * (m1 * 0.7 + R * 0.62), Z[1] + v * 2.2 - 2],
                          ]),
                        ),
                  )
                  .join(''),
                shade(coat, 0.25),
                { stroke: 1.8, o: 0.7 },
              ]);
          }
          if (L.mane && !back) {
            const a = Q(r.on(0, 82, 1.02)),
              z = Q(r.on(cz > 0.5 ? 16 : 4, 30, 1.04));
            Hd.push([
              curve([
                [a[0] - sz * L.R * 0.45, a[1] - 4],
                [a[0] + sz * 6, a[1] - 10],
                [z[0] + sz * 8, z[1] - 12],
                z,
                [z[0] - sz * 16, z[1] - 10],
                [a[0] - sz * L.R * 0.2, a[1] + 18],
              ]),
              c.mane,
            ]);
          }
          hornz(true);
          ears(true);
          b.put('head', Hd);
          const hl = grabs.find((q) => t >= q.t && (q.end == null || t < q.end) && q.p.holder(t)?.who === api),
            G = b.part.held0;
          G.style.display = hl ? '' : 'none';
          if (hl) {
            if (G._p !== hl.p.id) {
              G.innerHTML = hl.p.svg;
              G._p = hl.p.id;
            }
            const q = hl.p.spot(t);
            G.setAttribute(
              'transform',
              `translate(${f1((q.x - P.px) / s)} ${f1((q.y - y) / s)}) rotate(${f1(q.angle)}) scale(${(hl.p.s / s).toFixed(4)})`,
            );
          }
          const nr_ = sz >= 0 ? 0 : 1,
            fa = 1 - nr_,
            o2 =
              cz > 0.55
                ? ['tail', 'leg2', 'leg3', 'wing0', 'wing1', 'body', 'coat', 'leg0', 'leg1', 'neck']
                : cz < -0.55
                  ? ['neck', 'head', 'leg0', 'leg1', 'body', 'leg2', 'leg3', 'coat', 'wing0', 'wing1', 'tail']
                  : ['tail', 'leg' + fa, 'leg' + (2 + fa), 'wing0', 'body', 'leg' + (2 + nr_), 'leg' + nr_, 'coat', 'neck'];
          if (cz >= -0.55) {
            o2.push('head', 'held0');
            if (cz <= 0.55) o2.push('wing1');
          }
          b.order(o2);
          return r;
        },
      };
      D.live.push(api);
      return plan();
    }
    const world0 = M.world;
    return {
      animal,
      world(parent, opt) {
        const W = world0(parent, opt);
        W.animal = (look, keys, o = {}) => W.keep(animal(parent, look, keys, { ...o, world: W }));
        return W;
      },
    };
  })(),
);
