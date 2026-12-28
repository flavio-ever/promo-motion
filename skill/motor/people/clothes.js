// Over the skin: clothes, or the smooth doll in plain underwear (layer 'body').
(() => {
  const D = M.people;
  const { lerp } = M;
  const { proj } = D;
  const { sin, cos, abs, PI, min, max, hypot } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, mix2, tone, shade, light, circle, oval, rod, cuff, curve, open, line, poly } = M.draw2d;
  const { handOf, handShape, gaps, bareFoot, footOf, sides, skull, onHead, face, hair } = D.parts;

  const doll = (L) => ({
    ...L,
    top: L.body === 'man' ? 'bare' : L.body === 'woman' ? 'crop' : 'tank',
    bottom: L.body === 'man' || L.body === 'woman' ? 'briefs' : 'shorts',
    shoes: 'barefoot',
    hat: null,
    apron: 0,
    logo: 0,
    stripe: 0,
    tie: 0,
    watch: 0,
    glasses: 0,
    colors: { ...L.colors, top: L.colors?.base || D.colors.base, bottom: L.colors?.base || D.colors.base },
  });
  function dressed(b, ids, r, w) {
    const L = r.L,
      B = L.B,
      c = L.c,
      sk = L.skinC,
      Top = L.Top,
      Bot = L.Bottom,
      cz = cos(r.th),
      sz = sin(r.th),
      far = (k) => abs(sz) > 0.35 && k !== (sz > 0 ? 0 : 1),
      { lev, on, u } = sides(r),
      nk = (k) => lev(1.02, k, -2);
    const gown = Top.skirt && !Top.over,
      skirt = Top.skirt || Bot.skirt,
      ownLegs = (!gown && !Bot.skirt) || (gown && Bot.tight),
      legK = ownLegs ? Bot.leg || 0 : 0,
      hemK = max(Top.skirt || 0, Bot.skirt || 0),
      scol = Top.skirt ? c.top : c.bottom;
    /* legs and shoes */
    r.leg.forEach((k, i) => {
      const a = proj(r.hipJ[i]),
        m = proj(k.mid),
        dk = far(i) ? 0.13 : 0,
        cl = shade(c.bottom, dk),
        sc = shade(sk, dk + 0.02),
        R = B.lr,
        O = [],
        covered = legK > 1.5,
        F = footOf(r, i),
        { e, tr, fl, pw, T } = F,
        nude = L.shoes === 'barefoot';
      if (!covered) O.push([rod(a, m, R[0] * 0.88, R[1] * 0.86), sc], [rod(m, e, R[1] * 0.86, R[2] * 0.72), sc]);
      const cc = nude ? shade(sk, dk + 0.05) : shade(c.shoes, dk),
        y0 = L.shoes === 'boots' ? -B.R * 0.5 : L.shoes === 'flats' ? T * 0.1 : -T * 0.75,
        shoe = nude
          ? ((d) => [[d[0], cc], d[2] && [d[2], cc], [d[1], shade(sk, dk + 0.24), { stroke: 2.4 }]])(bareFoot(F, i))
          : [
              [
                curve([
                  tr(-pw * 0.72, y0),
                  tr(pw * 0.62, y0),
                  tr(pw * 0.9 + (fl - pw) * 0.35, -T * 0.3),
                  tr(fl * 0.86, T * 0.02),
                  tr(fl + 1, T * 0.72),
                  tr(fl * 0.93, T),
                  tr(-pw * 0.9, T),
                  tr(-pw, T * 0.5),
                ]),
                cc,
              ],
              L.shoes !== 'flats' && [
                poly([
                  tr(-pw * 1.02, T * 0.72),
                  tr(fl * 0.6, T * 0.72),
                  tr(fl + 3, T * 0.72),
                  tr(fl + 1, T * 1.06),
                  tr(fl * 0.5, T * 1.1),
                  tr(-pw * 0.96, T * 1.08),
                ]),
                shade(c.sole, dk),
              ],
            ];
      if (covered) {
        const t = Bot.tight;
        O.push(
          ...shoe,
          [rod(a, m, R[0] * (t ? 0.9 : 1), R[1] * (t ? 0.88 : 1)), cl],
          [cuff(m, mix2(m, e, t ? 0.98 : 1), R[1] * (t ? 0.88 : 1), R[2] * (t ? 0.8 : 1.04)), cl],
        );
      } else {
        if (L.shoes === 'sneakers')
          O.push([cuff(mix2(m, e, 0.8), mix2(m, e, 1.02), R[2] * 0.76, R[2] * 0.78), shade('#FFFFFF', dk + 0.03)]);
        O.push(...shoe);
        if (legK)
          O.push([cuff(a, mix2(a, m, legK), R[0] * (legK < 0.4 ? 0.98 : 1.02), legK < 0.4 ? R[0] * 0.97 : R[1] * 1.22), cl]);
        else if (skirt && r.P.sit > 0.2) O.push([cuff(a, mix2(a, m, min(0.97, hemK)), R[0] * 1.05, R[1] * 1.3), shade(scol, dk)]);
      }
      b.put('leg' + i, O);
    });
    /* hips, and a skirt that sways */
    const P0 = [lev(0.1, -1, -12), lev(0, -1, -7), lev(-0.13, -1, -3)],
      P1 = [lev(-0.13, 1, -3), lev(0, 1, -7), lev(0.1, 1, -12)],
      m0 = mix2(P0[2], P1[0], 0.5),
      dn = [-r.u2[0], r.u2[1]];
    b.put('pelvis', [
      [
        curve([...P0, [m0[0] + dn[0] * B.lr[0] * 0.42, m0[1] + dn[1] * B.lr[0] * 0.42], ...P1]),
        gown && !ownLegs ? c.top : c.bottom,
      ],
    ]);
    if (skirt) {
      const K = [0, 1].map((i) => {
          const h = proj(r.hipJ[i]),
            m = proj(r.leg[i].mid),
            e = proj(r.leg[i].end);
          return hemK > 1 ? mix2(m, e, hemK - 1) : mix2(h, m, hemK);
        }),
        h0 = proj(r.H),
        c0 = mix2(K[0], K[1], 0.5);
      let ax = [c0[0] - h0[0], c0[1] - h0[1]],
        l = hypot(...ax) || 1;
      if (l < 20) {
        ax = [0, 20];
        l = 20;
      }
      ax = [ax[0] / l, ax[1] / l];
      const ay = [ax[1], -ax[0]],
        lo = (p) => [(p[0] - h0[0]) * ay[0] + (p[1] - h0[1]) * ay[1], (p[0] - h0[0]) * ax[0] + (p[1] - h0[1]) * ax[1]],
        gl = (x, y) => [h0[0] + ay[0] * x + ax[0] * y, h0[1] + ay[1] * x + ax[1] * y];
      const k0 = K.map(lo),
        yy = max(l, ...k0.map((p) => p[1])),
        fl = B.hip * (Top.skirt ? 1.28 : 1.18) * hypot(cz, sz * 0.86),
        sw = -w.hem * 0.9 * (1 - abs(r.P.lie)),
        lx = min(sw - fl, k0[0][0] - B.lr[1] - 6, k0[1][0] - B.lr[1] - 6),
        rx = max(sw + fl, k0[0][0] + B.lr[1] + 6, k0[1][0] + B.lr[1] + 6),
        sd = lo(lev(0, -1))[0] < lo(lev(0, 1))[0] ? 1 : -1,
        a = lev(0.2, -sd, Top.over ? 4 : -1),
        z = lev(0.2, sd, Top.over ? 4 : -1),
        hl = lev(-0.02, -sd, 2),
        hr = lev(-0.02, sd, 2),
        L0 = lo(hl),
        R0 = lo(hr),
        yl = yy - (sw - lx - fl) * 0.1,
        yr = yy - (rx - sw - fl) * 0.1;
      b.put('skirt', [
        [
          `M${pt(a)}C${pt(hl)} ${pt(gl(lx + 6, lerp(L0[1], yl, 0.55)))} ${pt(gl(lx, yl))}Q${pt(gl((lx + rx) / 2, yy + 13))} ${pt(gl(rx, yr))}C${pt(gl(rx - 6, lerp(R0[1], yr, 0.55)))} ${pt(hr)} ${pt(z)}Z`,
          scol,
        ],
        ...(Top.over ? [0.5] : [0.3, 0.68]).map((k) => [
          `M${pt(gl(lerp(L0[0], R0[0], k), lerp(L0[1], yy, Top.over ? 0 : 0.42)))}Q${pt(gl(lerp(L0[0], R0[0], k) * 0.4 + lerp(lx, rx, k) * 0.6, lerp(L0[1], yy, 0.7)))} ${pt(gl(lerp(lx, rx, k), yy + 4))}`,
          shade(scol, 0.18),
          { stroke: 3.4 },
        ]),
      ]);
    } else b.put('skirt', []);
    /* trunk */
    const jacket = Top.neck === 'jacket',
      E = Top.bare ? 0 : Top.loose || 2,
      trunk = (hem, ex) => {
        const ks = [hem, 0.12, 0.4, 0.7, 0.875, 0.955].filter((k) => k >= hem),
          Lp = ks.map((k, j) => lev(k, -1, ex + (j || hem > 0 ? 0 : ex ? 3 : 0))),
          Rp = ks.map((k, j) => lev(k, 1, ex + (j || hem > 0 ? 0 : ex ? 3 : 0))).reverse(),
          q = mix2(Lp[0], Rp[Rp.length - 1], 0.5);
        return {
          Lp,
          Rp,
          d: open([...Lp, nk(-1)]) + open([nk(1), ...Rp], 'L') + `Q${f1(q[0] + dn[0] * 9)} ${f1(q[1] + dn[1] * 9)} ${pt(Lp[0])}Z`,
        };
      },
      vis = cz > -0.15;
    const full = trunk(Top.bare || Top.hem > 0.12 ? -0.13 : -0.07, Top.bare ? 0 : E),
      cloth = trunk(Top.hem, E),
      tc = Top.bare ? sk : c.top,
      td = shade(tc, 0.16),
      O = { clip: ids.trunk };
    ids.trunkPath.setAttribute('d', Top.hem <= 0.12 ? cloth.d : full.d);
    const nb = proj(r.spine(1)),
      hc = proj(r.C),
      hb = [lerp(nb[0], hc[0], 0.75), lerp(nb[1], hc[1], 0.62)],
      nw = B.nr,
      T = [];
    if (Top.neck === 'hood')
      T.push([
        curve([
          lev(0.93, -1, -8),
          [nb[0] - nw * 2.1, nb[1] - 26],
          [nb[0], nb[1] - 40],
          [nb[0] + nw * 2.1, nb[1] - 26],
          lev(0.93, 1, -8),
        ]),
        shade(tc, 0.26),
      ]);
    if (Top.hem > 0.12) {
      const s = trunk(-0.13, 0);
      T.push([s.d, sk]);
      if (vis) T.push([circle(on(0.17, 0), 3.2), shade(sk, 0.25)]);
    }
    T.push(
      [Top.bare ? full.d : cloth.d, tc],
      Top.hem > 0.12 && [
        open([lev(Top.hem, -1, E + 1), ...[-60, -30, 0, 30, 60].map((q) => on(Top.hem - 0.012, q)), lev(Top.hem, 1, E + 1)]),
        shade(tc, 0.14),
        { stroke: B.torso * 0.04 },
      ],
    );
    const { Lp, Rp } = full;
    T.push([
      line([...Lp.map((p, j) => mix2(p, Rp[Rp.length - 1 - j], 0.76)), nk(1), ...Rp.map((p) => [p[0] + 30, p[1]])]) + 'Z',
      shade('#6A6A8A', 0.3),
      { clip: ids.trunk, o: Top.hem > 0.12 ? 0 : 0.13 },
    ]);
    if (L.bottom === 'briefs' && (Top.bare || Top.hem > 0.12)) {
      const a = lev(0.09, -1, 0.6),
        z = lev(0.09, 1, 0.6),
        bw = B.torso * 0.05,
        s0 = [-0.13, -0.06, 0.02].map((k) => lev(k, -1, 0.6)),
        s1 = [0.02, -0.06, -0.13].map((k) => lev(k, 1, 0.6)),
        m = mix2(s0[0], s1[2], 0.5),
        mid = mix2(a, z, 0.5),
        sag = [mid[0] + dn[0] * 7, mid[1] + dn[1] * 7],
        low = [m[0] + dn[0] * B.lr[0] * 0.5, m[1] + dn[1] * B.lr[0] * 0.5],
        bd = `M${pt(a)}Q${pt([sag[0] + dn[0] * 7, sag[1] + dn[1] * 7])} ${pt(z)}`,
        un = c.bottom;
      T.push(
        [bd + open(s1, 'L') + `L${pt(low)}L${pt(s0[0])}` + open(s0, 'L') + 'Z', un],
        [
          line([low, [low[0] - dn[0] * B.torso * 0.11, low[1] - dn[1] * B.torso * 0.11]]),
          shade(un, 0.2),
          { stroke: 2.6, o: cz > 0.2 ? 1 : 0 },
        ],
        [
          `M${pt([a[0] + dn[0] * bw * 0.5, a[1] + dn[1] * bw * 0.5])}Q${pt([sag[0] + dn[0] * (7 + bw * 0.5), sag[1] + dn[1] * (7 + bw * 0.5)])} ${pt([z[0] + dn[0] * bw * 0.5, z[1] + dn[1] * bw * 0.5])}`,
          light(un, 0.42),
          { stroke: bw, clip: ids.trunk + 'b' },
        ],
      );
      ids.bodyPath.setAttribute('d', trunk(-0.13, 0.6).d);
    }
    if (Top.bare && vis)
      T.push(
        [open([on(0.66, -52), on(0.6, -30), on(0.62, -6)]), shade(sk, 0.15), { stroke: 3.4 }],
        [open([on(0.62, 6), on(0.6, 30), on(0.66, 52)]), shade(sk, 0.15), { stroke: 3.4 }],
        [circle(on(0.17, 0), 3.2), shade(sk, 0.25)],
      );
    if (L.stripe)
      for (const k of [0.22, 0.38, 0.54, 0.7])
        T.push([
          line(
            Array.from({ length: 9 }, (_, j) => {
              const p = mix2(lev(k, -1, 4), lev(k, 1, 4), j / 8),
                q = sin((j / 8) * PI) * 6;
              return [p[0] + dn[0] * q, p[1] + dn[1] * q];
            }),
          ),
          L.stripe,
          { stroke: B.torso * 0.055, clip: ids.trunk },
        ]);
    if (vis) {
      const hem = Top.hem;
      if (jacket)
        T.push(
          [poly([on(1.02, -30), on(0.72, -15), on(0.42, -3), on(0.42, 3), on(0.72, 15), on(1.02, 30)]), c.inner, O],
          ...[-1, 1].map((s) => [
            poly([on(1.03, s * 34), on(0.8, s * 52), on(0.74, s * 34), on(0.42, s * 3)]),
            shade(tc, 0.13),
            O,
          ]),
          [line([on(0.42, 0), on(hem, 0)]), shade(tc, 0.3), { stroke: 3, clip: ids.trunk }],
          [circle(on(0.32, 5), 4), shade(tc, 0.4), O],
        );
      if (Top.buttons)
        T.push(
          [line([0.98, 0.6, 0.3, hem].map((k) => on(k, 0))), td, { stroke: 2.6, clip: ids.trunk }],
          ...[0.8, 0.62, 0.44, 0.26, 0.1].map((k) => [circle(on(k, 3.5), 2.7), shade(tc, 0.38), O]),
          [line([on(0.74, 28), on(0.74, 48)]), td, { stroke: 3 }],
        );
      if (Top.neck === 'hood')
        T.push(
          [
            poly([on(0.34, -26), on(0.34, 26), on(0.24, 42), on(0.06, 44), on(0.06, -44), on(0.24, -42)]),
            td,
            { clip: ids.trunk, o: 0.75 },
          ],
          [line([on(0.93, -10), on(0.74, -12)]) + line([on(0.93, 10), on(0.76, 12)]), light(tc, 0.7), { stroke: 4 }],
        );
      if (L.tie)
        T.push([poly([on(0.9, -7), on(0.9, 7), on(0.82, 4), on(0.5, 9), on(0.42, 0), on(0.5, -9), on(0.82, -4)]), c.tie, O]);
      if (L.logo) T.push([circle(on(0.66, -30), B.R * 0.17), L.logo, O]);
      if (L.apron)
        T.push(
          [
            poly([
              on(0.8, -26),
              on(0.8, 26),
              on(0.5, 40),
              on(0.34, 74),
              on(-0.05, 74),
              on(-0.05, -74),
              on(0.34, -74),
              on(0.5, -40),
            ]),
            c.apron,
          ],
          [line([on(0.8, -25), on(1, -26)]) + line([on(0.8, 25), on(1, 26)]), shade(c.apron, 0.1), { stroke: 6 }],
          [poly([on(0.3, -24), on(0.3, 24), on(0.1, 24), on(0.1, -24)]), shade(c.apron, 0.12)],
        );
    }
    // neck, and the collar over it
    T.push([rod([nb[0], nb[1] - nw * 0.4], hb, nw * 1.04, nw), shade(sk, Top.bare ? 0.06 : 0.12)]);
    if (vis && !Top.bare) {
      const a = lev(1.015, -1, -3),
        z = lev(1.015, 1, -3),
        low = on(Top.low ? 0.86 : 0.925, 0),
        dd = [low[0], low[1] + (low[1] - a[1]) * 0.9];
      if (Top.neck === 'collar' || jacket) {
        const cc = jacket ? c.inner : light(tc, 0.16),
          m = on(0.86, 0),
          fold = (p, s) => poly([[p[0] + s * 2, p[1] - 10], [p[0] + s * 7, p[1] + 8], on(0.83, s * 24), m]);
        T.push(
          [line([a, m, z]) + `Q${f1(nb[0])} ${f1(nb[1] - 4)} ${pt(a)}Z`, shade(sk, 0.1)],
          [fold(a, -1), cc],
          [fold(z, 1), cc],
        );
      } else
        T.push(
          [`M${pt(a)}Q${pt(dd)} ${pt(z)}Q${f1(nb[0])} ${f1(nb[1] - 6)} ${pt(a)}Z`, shade(sk, 0.1)],
          [`M${pt(a)}Q${pt(dd)} ${pt(z)}`, Top.neck === 'hood' ? shade(tc, 0.2) : td, { stroke: Top.neck === 'hood' ? 11 : 4 }],
        );
    }
    b.put('torso', T);
    /* arms */
    r.arm.forEach((k, i) => {
      const a = proj(k.a),
        m = proj(k.mid),
        e = proj(k.end),
        dk = far(i) ? 0.13 : 0.015,
        sc = shade(sk, dk),
        tcD = shade(tc, dk),
        R = B.ar,
        O = [],
        sv = Top.sleeve,
        ext = E * 0.6 + 1.5,
        l1 = B.arm[0] / (B.arm[0] + B.arm[1]),
        h = handOf(r, i),
        G = [];
      O.push([rod(a, m, R[0], R[1]) + rod(m, e, R[1], R[2]), '#241A3E', { o: 0.12, clip: ids.trunk, move: 'translate(3 9)' }]);
      if (sv < 0.6) O.push([rod(a, m, R[0] * 0.94, R[1] * 0.95), sc], [rod(m, e, R[1] * 0.95, R[2] * 0.92), sc]);
      else O.push([rod(mix2(m, e, 0.5), e, R[2] * 0.9, R[2] * 0.88), sc]);
      O.push([handShape(h, k.hand), sc]);
      if (k.hand === 'relax') O.push([gaps(h), shade(sk, dk + 0.2), { stroke: 1.9 * h.H, o: 0.75 }]);
      if ('fist grip thumb'.includes(k.hand)) {
        const kn = [
          line([h.lo(20, -7), h.lo(22, -1)]) + line([h.lo(18, 3), h.lo(22, 4)]),
          shade(sk, dk + 0.2),
          { stroke: 2.2 * h.H, o: 0.8 },
        ];
        O.push(kn);
        if (k.hand === 'grip')
          G.push(
            [rod(h.lo(12, -9), h.lo(15, 7), 7 * h.H, 7 * h.H) + rod(h.lo(20, -8), h.lo(21, 6), 6 * h.H, 6 * h.H), sc],
            [line([h.lo(17, -9), h.lo(18.5, 6)]), shade(sk, dk + 0.2), { stroke: 2 * h.H, o: 0.7 }],
          );
      }
      if (sv <= 0) O.push([circle(a, R[0] * 0.5), sc]);
      else if (sv <= l1) {
        const q = sv / l1;
        O.push([cuff(a, mix2(a, m, q), R[0] + ext, lerp(R[0], R[1], q) + ext + 3.5), tcD]);
      } else {
        const q = (sv - l1) / (1 - l1),
          z = mix2(m, e, q),
          hood = Top.cuffs === 2;
        O.push(
          [rod(a, m, R[0] + ext, R[1] + ext), tcD],
          [cuff(m, z, R[1] + ext, lerp(R[1], R[2], q) + ext + (hood ? 1 : 2)), tcD],
        );
        if (Top.cuffs === 1)
          O.push([
            cuff(mix2(m, e, q - 0.02), mix2(m, e, q + 0.05), R[2] + ext, R[2] + ext - 0.5),
            jacket ? c.inner : light(tc, 0.16),
          ]);
        if (hood)
          O.push([cuff(mix2(m, e, q - 0.12), mix2(m, e, q + 0.02), R[2] + ext - 0.5, R[2] + ext - 1), shade(tc, dk + 0.14)]);
      }
      if (L.watch && i === 1) O.push([cuff(mix2(m, e, 0.86), mix2(m, e, 0.97), R[2] * 1.02, R[2] * 1.02), c.glasses]);
      b.put('arm' + i, O);
      b['fing' + i] = G;
    });
    /* head */
    const H = [],
      K = [],
      BK = [],
      MD = [], // hair over the shoulders and under the head
      top = [],
      S = skull(r),
      tint = [
        ['red', '#E0402F', 0.34],
        ['green', '#A9CC6A', 0.46],
        ['pale', '#DCE6F5', 0.4],
      ].find(([n]) => (r.P.f[7] || '').includes(n)),
      fc = tint ? tone(sk, tint[1], tint[2]) : sk,
      R = B.R,
      sy = sin(r.ht * rad);
    ids.headPath.setAttribute('d', S.d);
    const tuck = L.st && L.st.tuck, // the hair goes behind the ears
      covered = L.st && !tuck && (L.st.cloth || (L.st.full && L.st.strands) || ((L.st.full || L.st.halo) && !L.hat)); // ears under the hair
    if (!covered)
      for (const s of [-1, 1]) {
        const p = onHead(r, s * 93, -9, 2);
        if (p[2] < -R * 0.35 && abs(sy) > 0.25) continue;
        const x = sin((s * 93 + r.ht) * rad) * R;
        if (p[2] > R * 0.12) {
          const z = Math.sign(sy),
            e = [x, R * 0.13],
            W = R * lerp(0.15, 0.2, p[2] / R);
          K.push(
            [oval(e, W, R * 0.25), fc, { edge: [shade(fc, 0.16), 2.4] }],
            [
              `M${pt([e[0] + z * W * 0.35, e[1] - R * 0.12])}Q${pt([e[0] - z * W * 0.75, e[1] - R * 0.12])} ${pt([e[0] - z * W * 0.3, e[1] + R * 0.06])}`,
              shade(fc, 0.24),
              { stroke: 3 },
            ],
          );
        } else
          (tuck && p[2] > -R * 0.1 ? K : H).push(
            [circle([x, R * 0.12], R * 0.19), fc],
            [circle([x + s * R * 0.03, R * 0.12 + 1], R * 0.09), tone(fc, '#CF3F35', 0.28)],
          );
        if (L.earrings) K.push([circle([x, R * 0.39], R * 0.07), c.extra]);
      }
    H.push(
      [S.d, fc],
      [
        `M${pt([R * 0.5, -R])}Q${pt([R * 0.86, 0])} ${pt([R * 0.18 + S.cx, S.J * 1.02])}L${pt([R * 1.3, S.J])}L${pt([R * 1.3, -R])}Z`,
        '#693732',
        { o: 0.08, clip: ids.head },
      ],
    );
    const EAR = K.splice(0);
    face(r, ids, fc, H, K);
    const over = L.hat !== 'headphones'; // the ear is in front of the hair
    if (!over && !tuck) K.push(...EAR);
    hair(r, w, BK, MD, top, ids);
    if (over) top.push(...EAR);
    b.put('head', H);
    b.put('hairB', BK);
    b.put('hairM', MD);
    b.put('hairF', [...K, ...top, ...(K.last || [])]);
    return { skirt: !!skirt };
  }

  Object.assign(D.parts, { doll, dressed });
})();
