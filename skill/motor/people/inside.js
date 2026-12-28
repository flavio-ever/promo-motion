// Under the skin: layers 'muscle', 'bones' and 'xray'.
(() => {
  const D = M.people;
  const { clamp, inv, lerp } = M;
  const { proj } = D;
  const { add } = D.v3;
  const { sin, cos, abs, min, hypot } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, mix2, shade, light, circle, oval, rod, curve, open, line, poly } = M.draw2d;
  const { handOf, handShape, gaps, bareFoot, footOf, sides, skull, onHead, face } = D.parts;

  const FLESH = '#C4524A',
    FIBER = '#96342F',
    TENDON = '#F0D9C4',
    BONE = '#F4ECDC';
  function muscle(b, ids, r) {
    const L = r.L,
      B = L.B,
      { lev, on } = sides(r),
      cz = cos(r.th),
      sz = sin(r.th),
      far = (k) => abs(sz) > 0.35 && k !== (sz > 0 ? 0 : 1),
      vis = cz > -0.15,
      dn = [-r.u2[0], r.u2[1]],
      back = cz < -0.2;
    // one muscle: a belly between two tendons. o0,o1: its middle line, from side to side of the limb (-1..1); k0,k1: where it is; w: width
    const limb = (a, z, ra, rb, dk) => {
      const d = hypot(z[0] - a[0], z[1] - a[1]) || 1,
        nx = -(z[1] - a[1]) / d,
        ny = (z[0] - a[0]) / d,
        at = (k, o) => {
          const p = mix2(a, z, k),
            q = o * lerp(ra, rb, k);
          return [p[0] + nx * q, p[1] + ny * q];
        };
      return {
        at,
        base: [rod(a, z, ra * 0.93, rb * 0.93), shade(FLESH, dk + 0.16)],
        head: (o0, o1, k0, k1, w, c = 0, n = 2) => {
          const m = lerp(k0, k1, 0.42),
            mid = (k) => lerp(o0, o1, inv(k, k0, k1)),
            P = [
              at(k0, o0),
              at(lerp(k0, k1, 0.18), mid(lerp(k0, k1, 0.18)) + w * 0.8),
              at(m, mid(m) + w),
              at(lerp(k0, k1, 0.78), mid(lerp(k0, k1, 0.78)) + w * 0.72),
              at(k1, o1),
              at(lerp(k0, k1, 0.78), mid(lerp(k0, k1, 0.78)) - w * 0.72),
              at(m, mid(m) - w),
              at(lerp(k0, k1, 0.18), mid(lerp(k0, k1, 0.18)) - w * 0.8),
            ];
          return [
            [curve(P), shade(c < 0 ? light(FLESH, -c) : shade(FLESH, c), dk), { edge: [shade(FIBER, dk), 2] }],
            ...Array.from({ length: n }, (_, i) => {
              const o = ((i + 1) / (n + 1)) * 2 - 1;
              return [
                open(
                  [0.14, 0.45, 0.84].map((q) => {
                    const k = lerp(k0, k1, q);
                    return at(k, mid(k) + w * o * (q === 0.45 ? 0.95 : 0.6));
                  }),
                ),
                shade(FIBER, dk),
                { stroke: 1.8, o: 0.6 },
              ];
            }),
          ];
        },
        tendon: (o0, o1, k0, k1, w) => [line([at(k0, o0), at(k1, o1)]), shade(TENDON, dk), { stroke: w }],
      };
    };
    r.leg.forEach((k, i) => {
      const a = proj(r.hipJ[i]),
        m = proj(k.mid),
        dk = far(i) ? 0.13 : 0,
        R = B.lr,
        F = footOf(r, i),
        { e, tr, fl, pw, T, sn } = F,
        q = i ? -1 : 1,
        t = limb(a, m, R[0], R[1] * 0.92, dk),
        c = limb(m, e, R[1] * 0.95, R[2] * 0.72, dk),
        front = abs(sz) < 0.6 && !back,
        ft = bareFoot(F, i);
      // q points to the inner side of the leg
      const O = [
        [ft[0], shade(light(FLESH, 0.1), dk)],
        ft[2] && [ft[2], shade(light(FLESH, 0.1), dk)],
        [ft[1], shade(FIBER, dk), { stroke: 2, o: 0.6 }],
        ...(abs(sn) < 0.45
          ? [-0.55, -0.2, 0.15, 0.5].map((x) => [
              line([tr(x * pw * 0.6, -T * 0.1), tr(x * pw * 1.3, T * 0.78)]),
              shade(TENDON, dk),
              { stroke: 2.8 },
            ])
          : [0.1, 0.35, 0.6].map((x) => [
              line([tr(pw * 0.5, T * x), tr(fl * 0.8, T * (0.45 + x * 0.45))]),
              shade(TENDON, dk),
              { stroke: 2.6 },
            ])),
        c.base,
        t.base,
      ];
      if (back)
        O.push(
          ...c.head(-0.42, -0.12, 0.02, 0.6, 0.46, 0),
          ...c.head(0.42, 0.12, 0.02, 0.6, 0.46, 0),
          c.tendon(0, 0, 0.56, 1, R[2] * 0.42),
          ...t.head(-0.4, -0.5, 0.14, 0.98, 0.4, 0.02),
          ...t.head(0.4, 0.5, 0.14, 0.98, 0.4, -0.04),
          ...t.head(0, 0, -0.1, 0.24, 0.86, -0.06, 3),
        );
      else {
        O.push(
          ...c.head(-0.5 * q, -0.15 * q, 0.1, 0.78, 0.36, 0.03),
          ...c.head(0.5 * q, 0.2 * q, 0.08, 0.7, 0.38, 0.03),
          ...c.head(-0.06 * q, 0.1 * q, 0.06, 0.92, 0.3, -0.05),
          c.tendon(0.1 * q, 0.05 * q, 0.86, 1.02, R[2] * 0.2),
        );
        if (front)
          O.push(
            ...t.head(0.62 * q, 0.3 * q, 0.0, 0.62, 0.3, 0.05),
            ...t.head(-0.55 * q, -0.42 * q, 0.1, 0.9, 0.4, 0.02),
            ...t.head(0.5 * q, 0.42 * q, 0.42, 0.96, 0.42, 0),
            ...t.head(0, 0, 0.04, 0.9, 0.38, -0.06, 3),
          );
        else O.push(...t.head(-0.45, -0.4, 0.06, 0.96, 0.46, 0.04), ...t.head(0.45, 0.4, 0.04, 0.92, 0.46, -0.03, 3));
      }
      if (!back) O.push([oval(m, R[1] * 0.42, R[1] * 0.5), shade(TENDON, dk), { edge: [shade('#C9A98E', dk), 2] }]);
      b.put('leg' + i, O);
    });
    const s = [-0.13, -0.02, 0.12, 0.4, 0.7, 0.875, 0.955],
      Lp = s.map((k) => lev(k, -1, -1)),
      Rp = s.map((k) => lev(k, 1, -1)).reverse(),
      q = mix2(Lp[0], Rp[Rp.length - 1], 0.5),
      low = [q[0] + dn[0] * B.lr[0] * 0.5, q[1] + dn[1] * B.lr[0] * 0.5],
      d = open([...Lp, lev(1.02, -1, -2)]) + open([lev(1.02, 1, -2), ...Rp], 'L') + `L${pt(low)}Z`;
    ids.trunkPath.setAttribute('d', d);
    const O = { clip: ids.trunk },
      E = { clip: ids.trunk, edge: [FIBER, 2.2] },
      T = [[d, shade(FLESH, 0.07)]],
      nb = proj(r.spine(1)),
      hc = proj(r.C),
      hb = [lerp(nb[0], hc[0], 0.75), lerp(nb[1], hc[1], 0.62)],
      F = { stroke: 2, clip: ids.trunk, o: 0.6 },
      fib = (...P) => [open(P), FIBER, F];
    if (vis) {
      for (const s of [-1, 1]) {
        T.push([
          curve([on(0.74, s * 92), on(0.6, s * 88), on(0.36, s * 84), on(0.5, s * 66), on(0.68, s * 66)]),
          shade(FLESH, 0.12),
          E,
        ]); // back muscle seen at the side
        T.push(
          [
            curve([
              on(0.48, s * 30),
              on(0.5, s * 62),
              on(0.36, s * 88),
              on(0.1, s * 88),
              on(-0.04, s * 46),
              on(0.04, s * 28),
              on(0.26, s * 27),
            ]),
            shade(FLESH, 0.02),
            E,
          ],
          ...[0.4, 0.3, 0.2, 0.1].map((k) => fib(on(k + 0.05, s * 80), on(k - 0.01, s * 52), on(k - 0.06, s * 31))),
        );
        for (let j = 0; j < 4; j++)
          T.push([
            curve([
              on(0.64 - j * 0.055, s * 46),
              on(0.645 - j * 0.055, s * 62),
              on(0.6 - j * 0.055, s * 70),
              on(0.585 - j * 0.055, s * 50),
            ]),
            light(FLESH, 0.06),
            E,
          ]);
        T.push(
          [
            curve([
              on(0.9, s * 4),
              on(0.915, s * 34),
              on(0.86, s * 74),
              on(0.74, s * 66),
              on(0.62, s * 40),
              on(0.605, s * 18),
              on(0.65, s * 3),
            ]),
            light(FLESH, 0.05),
            E,
          ],
          ...[0.87, 0.81, 0.75, 0.69].map((k, j) =>
            fib(on(k - 0.02, s * 7), on(k + 0.005, s * (36 - j * 2)), on(0.85 - j * 0.015, s * (66 - j * 4))),
          ),
        );
        T.push([poly([on(1.03, s * 20), on(0.9, s * 44), on(0.915, s * 20)]), light(FLESH, 0.1), E]);
      }
      T.push([
        curve([
          on(0.6, -4),
          on(0.6, 4),
          on(0.6, 20),
          on(0.4, 22),
          on(0.14, 19),
          on(-0.1, 3),
          on(-0.1, -3),
          on(0.14, -19),
          on(0.4, -22),
          on(0.6, -20),
        ]),
        TENDON,
        O,
      ]);
      for (const s of [-1, 1]) {
        [
          [0.585, 0.49],
          [0.475, 0.38],
          [0.365, 0.26],
        ].forEach(([a, z], j) =>
          T.push([
            curve([on(a, s * 3), on(a, s * 17), on((a + z) / 2, s * 20), on(z, s * 18), on(z, s * 3)]),
            light(FLESH, 0.07),
            { clip: ids.trunk, edge: [shade(TENDON, 0.12), 1.6] },
          ]),
        );
        T.push([curve([on(0.245, s * 3), on(0.24, s * 17), on(0.08, s * 13), on(-0.07, s * 3)]), light(FLESH, 0.04), O]);
      }
    } else {
      const o2 = (k, q) => on(k, 180 + q);
      for (const s of [-1, 1])
        T.push(
          [
            curve([o2(0.7, s * 30), o2(0.72, s * 86), o2(0.45, s * 86), o2(0.2, s * 40), o2(0.12, s * 6), o2(0.45, s * 8)]),
            light(FLESH, 0.02),
            E,
          ],
          ...[0.6, 0.48, 0.36].map((k) => fib(o2(k - 0.2, s * 10), o2(k - 0.03, s * 44), o2(k + 0.1, s * 80))),
          [
            curve([o2(1.03, s * 3), o2(0.97, s * 28), o2(0.88, s * 70), o2(0.78, s * 44), o2(0.42, s * 2)]),
            light(FLESH, 0.08),
            E,
          ],
          fib(o2(0.8, s * 5), o2(0.86, s * 34), o2(0.9, s * 58)),
          fib(o2(0.66, s * 4), o2(0.78, s * 26), o2(0.86, s * 44)),
          [
            curve([o2(0.12, s * 5), o2(0.1, s * 50), o2(-0.02, s * 78), o2(-0.13, s * 40), o2(-0.13, s * 5)]),
            light(FLESH, 0.05),
            E,
          ],
          fib(o2(0.06, s * 12), o2(0.0, s * 38), o2(-0.07, s * 62)),
        );
      T.push([line([o2(1, 0), o2(0.1, 0)]), TENDON, { stroke: 4, clip: ids.trunk }]);
    }
    T.push([rod([nb[0], nb[1] - B.nr * 0.4], hb, B.nr, B.nr), shade(FLESH, 0.14)]);
    if (vis)
      for (const s of [-1, 1])
        T.push([
          curve([
            [nb[0] + s * 3, nb[1] + 2],
            [nb[0] + s * B.nr * 0.55, lerp(nb[1], hb[1], 0.4)],
            [hb[0] + s * B.nr * 0.95, hb[1]],
            [nb[0] + s * B.nr * 0.95, lerp(nb[1], hb[1], 0.35)],
          ]),
          light(FLESH, 0.06),
          { edge: [FIBER, 2] },
        ]);
    b.put('torso', T);
    b.put('pelvis', []);
    b.put('skirt', []);
    r.arm.forEach((k, i) => {
      const a = proj(k.a),
        m = proj(k.mid),
        e = proj(k.end),
        dk = far(i) ? 0.13 : 0,
        R = B.ar,
        h = handOf(r, i),
        q = i ? -1 : 1,
        u = limb(a, m, R[0] * 0.96, R[1] * 0.95, dk),
        f = limb(m, e, R[1] * 0.98, R[2] * 0.84, dk),
        hc2 = shade(light(FLESH, 0.1), dk),
        O = [
          [handShape(h, k.hand), hc2],
          k.hand === 'relax' && [gaps(h), shade(FIBER, dk), { stroke: 1.9 * h.H, o: 0.6 }],
          ...[-7, -2.4, 2.4, 7].map((y) => [
            line([h.lo(2, y * 0.55), h.lo(k.hand === 'relax' ? 22 : 16, y)]),
            shade(TENDON, dk),
            { stroke: 2.4 },
          ]),
          f.base,
          ...f.head(-0.42, -0.2, 0.02, 0.8, 0.44, 0.03),
          ...f.head(0.42, 0.2, 0.0, 0.76, 0.46, -0.03),
          f.tendon(0, 0, 0.72, 1.02, R[2] * 0.3),
          u.base,
        ];
      if (back)
        O.push(
          ...u.head(-0.34, -0.1, 0.12, 0.8, 0.5, 0.02),
          ...u.head(0.34, 0.1, 0.12, 0.72, 0.5, -0.03),
          u.tendon(0, 0, 0.7, 0.98, R[1] * 0.4),
        );
      else
        O.push(...u.head(0.56 * q, 0.5 * q, 0.2, 0.96, 0.36, 0.05), ...u.head(-0.16 * q, -0.1 * q, 0.24, 0.98, 0.62, -0.06, 3));
      O.push([circle(m, R[1] * 0.3), shade(TENDON, dk)], ...u.head(0, -0.12 * q, -0.32, 0.46, 1.0, -0.03, 4));
      b.put('arm' + i, O);
      b['fing' + i] =
        k.hand === 'grip'
          ? [[rod(h.lo(12, -9), h.lo(15, 7), 7 * h.H, 7 * h.H) + rod(h.lo(20, -8), h.lo(21, 6), 6 * h.H, 6 * h.H), hc2]]
          : [];
    });
    const S = skull(r),
      R = B.R,
      H = [[S.d, light(FLESH, 0.04)]],
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      st = (P, w = 2.6) => [open(P), FIBER, { stroke: w, clip: ids.head, o: 0.7 }];
    ids.headPath.setAttribute('d', S.d);
    if (vis) {
      for (const s of [-1, 1]) {
        if (cos((s * 21 + r.ht) * rad) > 0.15) {
          const p = hp(s * 21, -3);
          const kk = 0.4 + 0.6 * cos((s * 21 + r.ht) * rad);
          H.push(
            [oval(p, R * 0.27 * kk, R * 0.23), shade(FLESH, 0.16), { clip: ids.head }],
            [oval(p, R * 0.19 * kk, R * 0.18), '#FFFFFF', { clip: ids.head }],
          );
        }
        H.push(
          st([hp(s * 60, -10), hp(s * 54, -34), hp(s * 40, -52)]),
          st([hp(s * 72, -8), hp(s * 66, -34), hp(s * 50, -56)]),
          st([hp(s * 6, 34), hp(s * 8, 54), hp(s * 10, 74)]),
          st([hp(s * 24, 34), hp(s * 30, 54), hp(s * 36, 72)]),
        );
      }
    } else for (const q of [-24, 0, 24]) H.push(st([hp(180 + q, -30), hp(180 + q, 20), hp(180 + q, 60)]));
    face(r, ids, light(FLESH, 0.04), H, [], true);
    b.put('head', H);
    b.put('hairB', []);
    b.put('hairF', []);
    return {};
  }
  // Small bones: all the outlines first, then all the fills, so neighbours do not smudge each other.
  const small = (L, cc, ink) => [...L.map(([d, w]) => [d, ink, { stroke: w + 4 }]), ...L.map(([d, w]) => [d, cc, { stroke: w }])];
  function footBones({ tr, fl, pw, T, sn, dir }, i, cc, ink) {
    if (abs(sn) < 0.45) {
      const z = (i ? -1 : 1) * dir,
        x = [0.72, 0.3, -0.08, -0.44, -0.78],
        L = [[line([tr(-pw * 0.3, -T * 0.1), tr(pw * 0.3, -T * 0.1)]), T * 0.62]];
      x.forEach((v, j) => {
        const X = z * v * pw * 1.12,
          y1 = T * (0.72 - 0.03 * j),
          y2 = T * (1.0 - 0.05 * j);
        L.push(
          [line([tr(z * v * pw * 0.5, T * 0.18), tr(lerp(z * v * pw * 0.5, X, 0.8), y1 - T * 0.12)]), j ? T * 0.17 : T * 0.24],
          [line([tr(X * 0.98, y1 + T * 0.14), tr(X * 1.04, y2 + T * 0.06)]), j ? T * 0.16 : T * 0.24],
        );
      });
      return small(L, cc, ink);
    }
    return small(
      [
        [line([tr(-pw * 0.62, T * 0.72), tr(-pw * 0.1, T * 0.2)]), T * 0.62],
        [line([tr(pw * 0.15, T * 0.12), tr(pw * 0.5, T * 0.3)]), T * 0.5],
        ...[0, 1, 2].map((j) => [line([tr(pw * 0.75, T * (0.28 + j * 0.16)), tr(fl * 0.68, T * (0.6 + j * 0.13))]), T * 0.17]),
        ...[0, 1].map((j) => [
          line([tr(fl * 0.8, T * (0.72 + j * 0.16)), tr(fl * (0.98 - j * 0.06), T * (0.8 + j * 0.12))]),
          T * 0.19,
        ]),
      ],
      cc,
      ink,
    );
  }
  function handBones(h, kind, cc, ink) {
    const { lo, H } = h,
      L = [],
      up = kind === 'open' ? 1.7 : kind === 'relax' ? 1 : 0.9,
      curl = !(kind === 'open' || kind === 'relax'),
      y = [-8.6, -2.9, 2.9, 8.6],
      n = [33, 38, 38, 34];
    y.forEach((v, j) => {
      const full = !curl || (kind === 'point' && j === 3),
        f = (x, k = 1) => lo(x, v * (1 + (up - 1) * clamp((x - 14) / 22)) * k);
      L.push([line([f(8, 0.62), f(17)]), 4 * H]);
      if (full) {
        const e = n[j] + (kind === 'point' ? 9 : 0);
        L.push([line([f(21.5), f(lerp(21.5, e, 0.42))]), 3.8 * H], [line([f(lerp(21.5, e, 0.42) + 4), f(e)]), 3.4 * H]);
      } else L.push([line([lo(21, v), lo(23.5, v * 0.95)]), 4 * H], [line([lo(17, v + 1), lo(13.5, v + 1.4)]), 3.4 * H]);
    });
    const t =
      kind === 'thumb'
        ? [
            [5, 7],
            [7, 17],
            [8, 21.5],
            [8.5, 31],
          ]
        : kind === 'open'
          ? [
              [4, 6],
              [10, 14],
              [13, 17.5],
              [19, 24],
            ]
          : [
              [4, 6],
              [11, 11.5],
              [14.5, 13],
              [21, 15.5],
            ];
    L.push([line([lo(...t[0]), lo(...t[1])]), 4 * H], [line([lo(...t[2]), lo(...t[3])]), 3.8 * H]);
    L.push([line([lo(2.5, -4.5), lo(2.5, 4.5)]), 5 * H]);
    return small(L, cc, ink);
  }
  function bones(b, ids, r, w, ray) {
    const L = r.L,
      B = L.B,
      cz = cos(r.th),
      col = ray ? '#D9F4FF' : BONE,
      ink = ray ? '#1D5F8C' : '#6B5A4C',
      hole = ray ? '#0E3450' : '#4A3B34',
      E = { edge: [ink, ray ? 2.4 : 3] },
      far = (k) => abs(sin(r.th)) > 0.35 && k !== (sin(r.th) > 0 ? 0 : 1),
      dim = (c, i) => (far(i) ? shade(c, 0.12) : c),
      back = cz < -0.15,
      { lev } = sides(r);
    // a long bone: a shaft with two knobs at each end, in one outline
    const long = (a, z, w0, k0, k1, cc = col) => {
      const d = hypot(z[0] - a[0], z[1] - a[1]) || 1,
        n = [-(z[1] - a[1]) / d, (z[0] - a[0]) / d],
        off = (p, o) => [p[0] + n[0] * o, p[1] + n[1] * o],
        D2 =
          rod(a, z, w0, w0) +
          circle(off(a, k0 * 0.62), k0) +
          circle(off(a, -k0 * 0.62), k0) +
          circle(off(z, k1 * 0.62), k1) +
          circle(off(z, -k1 * 0.62), k1);
      return [
        [D2, ink, { edge: [ink, ray ? 4 : 5.5] }],
        [D2, cc],
      ];
    };
    // the shape of the body, as light through it
    const { lev: lv } = sides(r),
      glow = [];
    if (ray) {
      const s = [-0.13, -0.02, 0.12, 0.4, 0.7, 0.875, 0.955],
        Lp = s.map((k) => lv(k, -1)),
        Rp = s.map((k) => lv(k, 1)).reverse();
      glow.push(
        open([...Lp, lv(1.02, -1)]) + open([lv(1.02, 1), ...Rp], 'L') + 'Z',
        rod(proj(r.spine(1)), proj(r.C), B.nr, B.nr),
      );
    }
    const G = (d) => (ray ? [[d, '#2E86B8', { o: 0.55 }]] : []);
    r.leg.forEach((k, i) => {
      const a = proj(r.hipJ[i]),
        m = proj(k.mid),
        { e, tr, fl, pw, T } = footOf(r, i),
        z = mix2(m, e, 0.97),
        R = B.lr,
        cc = dim(col, i),
        n = mix2(m, e, 0.04);
      b.put('leg' + i, [
        ...G(rod(a, m, R[0] * 0.9, R[1] * 0.9) + rod(m, e, R[1] * 0.9, R[2] * 0.8) + bareFoot(footOf(r, i), i)[0]),
        ...long(mix2(a, m, 0.05), mix2(a, m, 0.95), R[0] * 0.2, R[0] * 0.3, R[1] * 0.44, cc),
        [
          line([
            [n[0] + R[1] * 0.42, n[1]],
            [z[0] + R[2] * 0.36, z[1]],
          ]),
          ink,
          { stroke: R[2] * 0.36 + 4 },
        ],
        [
          line([
            [n[0] + R[1] * 0.42, n[1]],
            [z[0] + R[2] * 0.36, z[1]],
          ]),
          cc,
          { stroke: R[2] * 0.36 },
        ],
        ...long(n, z, R[2] * 0.3, R[1] * 0.4, R[2] * 0.3, cc),
        [circle(m, R[1] * 0.42), cc, E],
        ...footBones(footOf(r, i), i, cc, ink),
      ]);
    });
    // trunk: ribs go around in depth, the back ones first
    const P = (k, q, g = -6) => proj(r.on(k, q, g)),
      T = glow.map((d) => [d, '#2E86B8', { o: 0.55 }]),
      rib = (k, s, front) => {
        const pts = [],
          rng = front ? [0, 90] : [90, 180];
        for (let q = rng[0]; q <= rng[1]; q += 15)
          pts.push(P(k + 0.07 * (q / 180) - 0.03, s * q, k < 0.52 ? -B.waist * 0.06 : -7));
        return open(pts);
      },
      rs = [0.46, 0.54, 0.62, 0.7, 0.78, 0.86],
      W = B.torso * 0.031;
    const ribs = (f) => {
        for (const k of rs)
          for (const s of [-1, 1]) {
            if (f && k < 0.5) continue;
            const d = rib(k, s, f);
            T.push([d, ink, { stroke: W + 3.4 }], [d, f !== back ? col : shade(col, 0.16), { stroke: W }]);
          }
      },
      spine = () => {
        for (let k = 0.02; k <= 1.14; k += 0.058) {
          const p = proj(add(r.spine(k), r.F, -B.chest * 0.42 * (k > 1 ? 0.4 : 1)));
          T.push([oval(p, B.torso * 0.046, B.torso * 0.022), col, E]);
        }
      },
      hipB = () => {
        const s = B.hip * 0.96,
          sd = [-1, 1].flatMap((q) => {
            const o = (x, u, z) => proj(add(r.H, r.world(q * x * s, u * B.torso, z * B.hd)));
            return [
              [
                curve([
                  o(0.1, 0.02, -0.6),
                  o(0.3, 0.13, -0.5),
                  o(0.7, 0.17, 0),
                  o(0.95, 0.09, 0.2),
                  o(0.72, -0.02, 0.2),
                  o(0.62, -0.12, 0.3),
                  o(0.3, -0.15, 0.5),
                  o(0.1, -0.1, 0.6),
                  o(0.36, -0.04, 0.3),
                ]),
                col,
                E,
              ],
            ];
          });
        T.push(...sd, [
          curve(
            [-0.24, 0, 0.24]
              .map((x) => proj(add(r.H, r.world(x * s, 0.1 * B.torso, -B.hd * 0.6))))
              .concat([proj(add(r.H, r.world(0, -0.1 * B.torso, -B.hd * 0.5)))]),
          ),
          col,
          E,
        ]);
      };
    if (back) {
      ribs(true);
      hipB();
      spine();
      ribs(false);
    } else {
      ribs(false);
      spine();
      hipB();
      ribs(true);
      T.push(
        [line([P(0.87, 0), P(0.6, 0)]), ink, { stroke: W * 1.7 + 4 }],
        [line([P(0.87, 0), P(0.6, 0)]), col, { stroke: W * 1.7 }],
      );
    }
    for (const s of [0, 1])
      T.push(
        ...(() => {
          const a = back ? proj(add(r.spine(0.9), r.F, -B.chest * 0.5)) : P(0.9, 0),
            z = proj(r.shoulder[s]),
            d = open([a, [lerp(a[0], z[0], 0.5), min(a[1], z[1]) - 5], [z[0], z[1] - B.ar[0] * 0.4]]);
          return [
            [d, ink, { stroke: W * 1.25 + 4 }],
            [d, dim(col, s), { stroke: W * 1.25 }],
          ];
        })(),
      );
    if (back)
      for (const s of [-1, 1])
        T.push([curve([P(0.88, 180 - s * 26, 2), P(0.84, 180 - s * 66, 2), P(0.6, 180 - s * 34, 2)]), col, E]);
    b.put('torso', T);
    b.put('pelvis', []);
    b.put('skirt', []);
    r.arm.forEach((k, i) => {
      const a = proj(k.a),
        m = proj(k.mid),
        e = proj(k.end),
        R = B.ar,
        cc = dim(col, i),
        h = handOf(r, i),
        n = [-h.u[1], h.u[0]],
        off = (p, o) => [p[0] + n[0] * o, p[1] + n[1] * o];
      const f0 = mix2(m, e, 0.05),
        f2 = mix2(m, e, 0.93);
      b.put('arm' + i, [
        ...G(rod(a, m, R[0] * 0.94, R[1] * 0.95) + rod(m, e, R[1] * 0.95, R[2] * 0.92) + handShape(h, k.hand)),
        ...long(mix2(a, m, 0.04), mix2(a, m, 0.95), R[0] * 0.24, R[0] * 0.36, R[1] * 0.36, cc),
        ...[-1, 1].flatMap((s) => {
          const d = line([off(f0, s * R[1] * 0.3), off(f2, s * R[2] * 0.36)]);
          return [
            [d, ink, { stroke: R[2] * 0.42 + 4 }],
            [d, cc, { stroke: R[2] * 0.42 }],
          ];
        }),
        ...handBones(h, k.hand, cc, ink),
      ]);
      b['fing' + i] = [];
    });
    // skull
    const S = skull(r),
      R = B.R,
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      sy = sin(r.ht * rad),
      see = (q) => cos((q + r.ht) * rad),
      K = skull(r, -R * 0.07),
      H = [...(ray ? [[S.d, '#2E86B8', { o: 0.55 }]] : [])],
      open3 = clamp(r.P.f[3] * 0.5 + r.P.mouth * 0.5),
      jw = R * B.jaw * 0.86,
      cx = K.cx,
      jy = open3 * R * 0.16;
    ids.headPath.setAttribute('d', S.d);
    if (!back)
      H.push([
        `M${f1(-jw + cx)} ${f1(R * 0.5 + jy)}Q${f1(-jw * 0.86 + cx)} ${f1(R * 1.12 + jy)} ${f1(cx)} ${f1(R * 1.13 + jy)}Q${f1(jw * 0.86 + cx)} ${f1(R * 1.12 + jy)} ${f1(jw + cx)} ${f1(R * 0.5 + jy)}Z`,
        shade(col, 0.08),
        E,
      ]);
    H.push([
      `M${f1(-R * 0.94)} ${f1(-R * 0.05)}C${f1(-R * 0.94)} ${f1(-R * 0.66)} ${f1(-R * 0.55)} ${f1(-R * 1.02)} 0 ${f1(-R * 1.02)}C${f1(R * 0.55)} ${f1(-R * 1.02)} ${f1(R * 0.94)} ${f1(-R * 0.66)} ${f1(R * 0.94)} ${f1(-R * 0.05)}C${f1(R * 0.94)} ${f1(R * 0.3)} ${f1(R * 0.72 + cx)} ${f1(R * 0.34)} ${f1(jw * 0.8 + cx)} ${f1(R * 0.5)}Q${f1(jw * 0.7 + cx)} ${f1(R * 0.76)} ${f1(cx)} ${f1(R * 0.76)}Q${f1(-jw * 0.7 + cx)} ${f1(R * 0.76)} ${f1(-jw * 0.8 + cx)} ${f1(R * 0.5)}C${f1(-R * 0.72 + cx)} ${f1(R * 0.34)} ${f1(-R * 0.94)} ${f1(R * 0.3)} ${f1(-R * 0.94)} ${f1(-R * 0.05)}Z`,
      col,
      E,
    ]);
    if (!back) {
      for (const s of [-1, 1]) {
        const k = see(s * 23);
        if (k > 0.12)
          H.push([
            oval(hp(s * 23, -4), R * 0.25 * (0.35 + 0.65 * k), R * 0.25 * (r.P.blink || r.P.f[5] < 0.24 ? 0.35 : 1)),
            hole,
            { clip: ids.head },
          ]);
      }
      const n0 = hp(0, -14, 1),
        nk = 0.35 + 0.65 * clamp(see(0));
      H.push([
        `M${f1(n0[0])} ${f1(n0[1])}L${f1(n0[0] - R * 0.1 * nk)} ${f1(n0[1] + R * 0.2)}H${f1(n0[0] + R * 0.1 * nk)}Z`,
        hole,
        { edge: [hole, 3] },
      ]);
      let te = '';
      for (const q of [-24, -12, 0, 12, 24]) if (see(q) > 0.2) te += line([hp(q, -35), hp(q, -46)]);
      H.push([te + open([-30, -15, 0, 15, 30].filter((q) => see(q) > 0.1).map((q) => hp(q, -40))), ink, { stroke: 2.8 }]);
    }
    b.put('head', H);
    b.put('hairB', []);
    b.put('hairF', []);
    return {};
  }

  Object.assign(D.parts, { muscle, bones });
})();
