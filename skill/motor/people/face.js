// The face: eyes, brows, nose, mouth, beard and glasses, from any side. The expressions are data, in looks.js.
(() => {
  const D = M.people;
  const { clamp, lerp, smooth } = M;
  const { keys } = D;
  const { sin, cos, abs, min, max } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, mix2, tone, shade, light, circle, oval, curve, open, line } = M.draw2d;
  const { skull, onHead, heart, drop } = D.parts;

  // Goes to the lists H (under the hair) and K (beard and glasses, over the hair).
  function face(r, ids, sk, H, K, plain) {
    const L = r.L,
      B = L.B,
      c = L.c,
      P = r.P,
      R = B.R,
      sy = sin(r.ht * rad),
      cy = cos(r.ht * rad),
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      f = P.f,
      x = f[7] || '',
      ez = (B.eye * R) / 57,
      see = (q) => cos((q + r.ht) * rad),
      { cx, J, cw } = skull(r);
    if (cy < -0.05) return;
    const spot = (q, lat, rx, ry, col, o, dx = 0, dy = 0) => {
      const k = clamp(see(q) * 1.15);
      if (k < 0.12) return;
      const p = hp(q, lat);
      return [oval([p[0] + dx, p[1] + dy], rx * (0.35 + 0.65 * k), ry), col, o];
    };
    if (x === 'green')
      H.push(
        spot(-34, -20, R * 0.26, R * 0.2, '#7FA35B', { o: 0.4, clip: ids.head }),
        spot(34, -20, R * 0.26, R * 0.2, '#7FA35B', { o: 0.4, clip: ids.head }),
      );
    const bl = plain ? 0 : (L.blush ?? (L.body === 'man' ? 0.5 : 1));
    for (const s of [-1, 1])
      H.push(spot(s * 37, -23, R * 0.17, R * 0.1, '#E4574F', { o: clamp(f[6] * bl) * 0.34, clip: ids.head }));
    const lx = clamp(P.lookX + (x === 'away' ? 0.9 : x === 'up' ? 0.5 : 0), -1, 1) * 3.6,
      ly = clamp(P.lookY + (x === 'away' ? 0.7 : x === 'up' ? -1 : 0), -1, 1) * 3.2;
    for (const s of [-1, 1]) {
      const q = s * 21 - (s * sy < 0 ? Math.sign(sy) * abs(sy) ** 4 * 8 : 0),
        k = see(q);
      if (k < 0.1) continue;
      const p = hp(q, -3),
        col = '#251C2B',
        wide = 0.4 + 0.6 * k,
        op = x === 'wink' && s === 1 ? 0 : P.blink && !'hearts spiral'.includes(x || '-') ? 0 : f[5];
      if (x === 'hearts') H.push([heart([p[0], p[1]], 9.5 * ez), '#E8415B']);
      else if (x === 'spiral') {
        let d = '';
        for (let j = 0; j <= 22; j++) {
          const a = j * 0.62,
            rr = j * 0.46 * ez;
          d += (j ? 'L' : 'M') + f1(p[0] + cos(a) * rr * wide) + ' ' + f1(p[1] + sin(a) * rr);
        }
        H.push([d, col, { stroke: 2.8 * ez }]);
      } else if (op < 0.24) {
        const up = f[2] > 0.4 || x === 'wink' ? -1 : 0.6,
          wd = 8.6 * ez * wide;
        H.push([
          `M${f1(p[0] - wd)} ${f1(p[1] + 1)}Q${f1(p[0])} ${f1(p[1] + up * 8 * ez)} ${f1(p[0] + wd)} ${f1(p[1] + 1)}`,
          col,
          { stroke: 4 * ez },
        ]);
      } else {
        const big = x === 'stars' ? 1.25 : 1,
          ry = 9.4 * ez * min(1.15, op) * big;
        H.push(spot(q, -3, 7 * ez * big, ry, col, k < 0.5 ? { clip: ids.head } : {}, lx, ly));
        if (op > 0.55)
          H.push(
            [
              circle([p[0] + lx + 2.1 * ez, p[1] + ly - 3.5 * ez * op], 2.3 * ez * (big > 1 ? 1.5 : 1)),
              '#FFFFFF',
              { clip: k < 0.5 ? ids.head : null },
            ],
            big > 1 && [circle([p[0] + lx - 2.6 * ez, p[1] + ly + 4 * ez], 1.7 * ez), '#FFFFFF'],
          );
        if (op < 0.6)
          H.push([
            `M${f1(p[0] + lx - 9 * ez * wide)} ${f1(p[1] + ly - ry + 1)}H${f1(p[0] + lx + 9 * ez * wide)}`,
            shade(sk, 0.35),
            { stroke: 3.4 * ez },
          ]);
        if (!plain && k > 0.42 && (L.lashes ?? L.body === 'woman')) {
          const wd = 9 * ez * wide,
            ty = p[1] + ly - 9 * ez * min(1.1, op);
          H.push([
            `M${f1(p[0] + lx - s * wd * 0.8)} ${f1(ty + 1.5)}Q${f1(p[0] + lx)} ${f1(ty - 3.4)} ${f1(p[0] + lx + s * wd)} ${f1(ty + 2.5)}L${f1(p[0] + lx + s * (wd + 4))} ${f1(ty - 1.8)}`,
            col,
            { stroke: 3.1 * ez },
          ]);
        }
      }
      const by = 17 + (f[0] + (x === 'raise' && s === 1 ? 0.95 : 0)) * 7;
      if (!plain && k > 0.24)
        H.push([
          `M${pt(hp(q - s * 9.5, by + f[1] * 7))}Q${pt(hp(q, by + 3.4))} ${pt(hp(q + s * 11, by - f[1] * 4))}`,
          shade(L.hairC === '#E9E9EE' ? '#B9BAC4' : L.hairC, 0.12),
          { stroke: ((L.body === 'man' ? 6 : 4.4) * R) / 57, clip: k < 0.6 ? ids.head : null },
        ]);
      if (x === 'tears' || x === 'cry') {
        const c0 = hp(q + s * 7, -22, 1);
        if (x === 'cry')
          H.push([
            `M${pt(hp(q, -14, 1))}Q${pt(hp(q + s * 6, -30, 2))} ${pt(hp(q + s * 4, -52, 1))}`,
            '#7FC4F2',
            { stroke: 6.4 * ez, o: 0.92 },
          ]);
        else H.push([drop(c0, 5.6 * ez), '#7FC4F2']);
      }
    }
    if (x === 'sweat' && see(56) > 0.1) H.push([drop(hp(58, 34, 3), 7 * ez), '#7FC4F2']);
    // nose: a mark from the front, a profile from the side
    const nd = Math.sign(sy) || 1;
    if (abs(sy) > 0.55)
      H.push([
        curve([hp(0, 2, -2), hp(0, -10, R * 0.08), hp(0, -20, R * 0.17), hp(0, -27, R * 0.03), hp(-nd * 16, -20, -3)]),
        sk,
      ]);
    H.push([
      abs(sy) < 0.2
        ? `M${pt(hp(-6, -20, 1))}Q${pt(hp(0, -27, 3))} ${pt(hp(6, -20, 1))}`
        : `M${pt(hp(0, -19, R * 0.13))}Q${pt(hp(0, -28, R * 0.1))} ${pt(hp(-nd * 9, -25, 0))}`,
      shade(sk, 0.27),
      { stroke: (3.6 * R) / 57 },
    ]);
    // mouth
    const op = clamp(f[3] + P.mouth * 0.75, 0, 1.1),
      mw = 15 * f[4] * (1 - P.mouth * 0.12),
      cv = f[2],
      side = abs(sy) ** 4 * 15,
      lim = abs(sy) > 0.5 ? 88 : 200,
      q0 = max(-mw * 1.12 - (sy > 0 ? side : 0), -lim - r.ht),
      q1 = min(mw * 1.12 + (sy < 0 ? side : 0), lim - r.ht),
      qm = (q0 + q1) / 2,
      up = 1 + abs(sy) * 0.9,
      a = hp(q0, -40 + cv * 4 * (sy > 0 ? up : 1)),
      b = hp(q1, -40 + cv * 4 * (sy < 0 ? up : 1)),
      k = clamp(see(0), 0.3, 1);
    if (op < 0.06)
      H.push([
        `M${pt(a)}Q${pt(hp(qm, -41 - cv * 17))} ${pt(b)}`,
        L.lipstick || shade(tone(sk, '#8E2F2F', 0.4), 0.3),
        { stroke: (4.3 * R) / 57 },
      ]);
    else if (abs(cv) < 0.25 && !P.mouth)
      H.push([
        oval(hp(clamp(0, -76 - r.ht, 76 - r.ht), -42), (mw * 0.62 + 3) * max(k, 0.45), 4.5 + op * 8.5),
        '#6B1F2B',
        { clip: ids.head },
      ]);
    else {
      const top = hp(qm, -39 - cv * 7 + op * 3),
        bot = hp(qm, -41 - cv * 13 - op * 24).map((v, i) => (i ? v : lerp(v, (a[0] + b[0]) / 2, 0.8))),
        d = `M${pt(a)}Q${pt(top)} ${pt(b)}Q${pt([b[0] * 0.75 + bot[0] * 0.25, bot[1]])} ${pt(bot)}Q${pt([a[0] * 0.75 + bot[0] * 0.25, bot[1]])} ${pt(a)}Z`;
      H.push([d, '#6B1F2B', { clip: ids.head }]);
      ids.mouthPath.setAttribute('d', d);
      const tg = hp(qm, -41 - cv * 10 - op * 20);
      if (op > 0.3) H.push([circle([bot[0], tg[1] + 1], R * 0.1 + op * 4), '#E8747A', { clip: ids.mouth }]);
      if (cv > 0.3 || op > 0.4)
        H.push([
          `M${pt(mix2(a, b, 0.12))}Q${pt(top)} ${pt(mix2(a, b, 0.88))}Q${f1(top[0])} ${f1(top[1] + R * 0.17)} ${pt(mix2(a, b, 0.12))}Z`,
          '#FFFFFF',
          { clip: ids.mouth },
        ]);
    }
    if (plain) return;
    if (L.beard || L.moustache) {
      const bc = shade(L.hairC, 0.05);
      if (L.beard) {
        const lo = [],
          u = (q) =>
            keys(
              [
                [0, -54],
                [20, -53],
                [36, -46],
                [56, -33],
                [72, -18],
                [82, 4],
                [92, 16],
              ],
              abs(q),
            );
        for (let q = -90; q <= 90; q += 10) if (see(q) >= 0) lo.push(hp(q, u(q), 1));
        // it follows the jaw: outside the head where the face ends, and from the ear to the chin on the side that is seen whole
        const end = (p, z) => {
          const e = abs(sy) * (z * sy < 0 ? 1 : 0);
          return [
            [lerp(z * R * 1.25, p[0] - z * R * 0.1, smooth(clamp(e * 1.6))), J * 0.42],
            [lerp(z * R * 1.2, -z * R * 0.02, smooth(clamp(e * 1.3))), J * lerp(1.25, 0.98, e)],
          ];
        };
        if (lo.length > 2) {
          const [a1, a2] = end(lo[lo.length - 1], 1),
            [z1, z2] = end(lo[0], -1);
          ids.beardPath.setAttribute('d', skull(r, 4).d);
          K.push(
            [open(lo) + `C${pt(a1)} ${pt(a2)} ${pt([cx, J * 1.3])}C${pt(z2)} ${pt(z1)} ${pt(lo[0])}Z`, bc, { clip: ids.beard }],
            [
              open([-34, -22, -10, 2, 14, 26, 38].filter((q) => see(q) > 0.25).map((q, j) => hp(q, -66 - (j % 2) * 5, 2))),
              light(bc, 0.16),
              { stroke: 2.4, o: 0.4, clip: ids.beard },
            ],
          );
        }
      }
      K.push([
        curve([
          hp(-22, -36, 2),
          hp(-9, -29, 3),
          hp(0, -31, 3),
          hp(9, -29, 3),
          hp(22, -36, 2),
          hp(8, -36, 2),
          hp(0, -35, 2),
          hp(-8, -36, 2),
        ]),
        bc,
      ]);
    }
    if (L.glasses) {
      const G = [],
        dark = L.glasses === 'sun';
      for (const s of [-1, 1]) {
        const k2 = see(s * 22);
        if (k2 < 0.12) continue;
        const p = hp(s * 22, -4, 4),
          rr = R * 0.27,
          d = oval(p, rr * (0.3 + 0.7 * k2), rr * 0.94);
        if (dark) G.push([d, '#22202E']);
        G.push([d, c.glasses, { stroke: 4.4 }]);
        const t0 = hp(s * 46, 0, 3),
          t1 = hp(s * 86, 4, 3);
        if (t1[2] > -R * 0.3) G.push([line([t0, t1]), c.glasses, { stroke: 4 }]);
      }
      G.push([line([hp(-8, 0, 5), hp(8, 0, 5)]), c.glasses, { stroke: 4 }]);
      K.last = G;
    }
  }

  Object.assign(D.parts, { face });
})();
