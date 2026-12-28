// The face: eyes, brows, nose, mouth, beard and glasses, from any side. The expressions are data, in looks.js.
(() => {
  const D = M.people;
  const { clamp, lerp, smooth } = M;
  const { keys } = D;
  const { sin, cos, abs, min, max } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, mix2, tone, shade, light, circle, oval, rod, curve, open, line } = M.draw2d;
  const { skull, faceAt, front, onHead, heart, drop } = D.parts;

  // Where the features go, on the volumes of the head: [x, height] in units of its radius. The eyes are a little inside, the mouth goes
  // around the teeth. `see` is how much a flat thing there faces us.
  function places(r) {
    const B = r.L.B,
      sy = sin(r.ht * rad),
      side = smooth(clamp((abs(sy) - 0.55) / 0.4)),
      dir = Math.sign(sy) || 1;
    const on = (x, y, deep = 0) => faceAt(r, x, y, front(B, y) - 0.42 * x * x - deep),
      // q and l as degrees on the head, the unit of the drawings of the mouth. It is always the front drawing: turning the head slides it
      // to the edge of the face, which crops it
      lip = (q, l) => {
        const y = sin(l * rad) * 1.08,
          p = faceAt(r, 0, y, front(B, -0.66) - 0.06 * side);
        return [p[0] + q * 0.0142 * B.R * max(abs(cos(r.ht * rad)), 0.86), p[1]];
      },
      see = (x) => cos(r.ht * rad + x * 0.9);
    return { on, lip, see, side };
  }

  // from, to (heights) and half its width
  const NOSES = {
    long: [-0.04, -0.4, 6],
    big: [0, -0.4, 8.4],
    wide: [-0.24, -0.38, 8.8],
    button: [-0.17, -0.38, 5.2],
    dot: [-0.31, -0.36, 4.6],
  };

  // Goes to the lists H (under the hair) and K (beard and glasses, over the hair).
  function face(r, ids, sk, H, K, plain) {
    const L = r.L,
      B = L.B,
      c = L.c,
      P = r.P,
      R = B.R,
      u = R / 57,
      sy = sin(r.ht * rad),
      cy = cos(r.ht * rad),
      { on, lip, see: facing, side } = places(r),
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      see = (q) => cos((q + r.ht) * rad),
      f = P.f,
      words = (f[7] || '').split(' '),
      is = (w) => words.includes(w),
      ez = B.eye * u,
      { cx, J } = skull(r),
      ink = '#251C2B',
      lineC = shade(sk, 0.3),
      water = '#7CC6F5',
      deep = parseInt(sk.slice(1, 3), 16) < 150,
      inHead = { clip: ids.head };
    if (cy < -0.05) return;
    const spot = (q, lat, rx, ry, col, o, dx = 0, dy = 0) => {
      const k = clamp(see(q) * 1.15);
      if (k < 0.12) return;
      const p = hp(q, lat);
      return [oval([p[0] + dx, p[1] + dy], rx * (0.35 + 0.65 * k), ry), col, o];
    };
    const bl = plain ? 0 : (L.blush ?? (L.body === 'man' ? 0.5 : 1));
    if (!is('green') && !is('pale'))
      for (const s of [-1, 1])
        H.push(spot(s * 38, -24, R * 0.17, R * 0.13, '#E8453C', { o: clamp(f[6] * bl) * 0.32, clip: ids.head }));
    if (L.freckles && !plain)
      for (const s of [-1, 1])
        for (const [q, lat] of [
          [25, -20],
          [33, -17],
          [32, -25],
          [41, -22],
        ])
          H.push(spot(s * q, lat, 1.9 * u, 1.9 * u, lineC, { o: 0.55, clip: ids.head }));
    if (L.wrinkles && !plain)
      for (const [lat, w] of [
        [33, 15],
        [40, 11],
      ])
        H.push([open([-w, 0, w].map((q) => hp(q, lat + (q ? 0 : 1.5)))), lineC, { stroke: 2.6 * u, o: 0.5, clip: ids.head }]);

    // ---- eyes
    const lx = clamp(P.lookX + (is('away') ? 0.9 : is('up') ? 0.6 : 0), -1, 1) * 3.4,
      ly = clamp(P.lookY + (is('away') ? 0.7 : is('up') ? -1 : 0), -1, 1) * 3.2,
      still = is('hearts') || is('spiral');
    for (const s of [-1, 1]) {
      const k = facing(s * 0.4);
      if (k < 0.2) continue; // behind the nose
      const p = on(s * 0.4, -0.05, lerp(0.1, 0.27, side)),
        wide = 0.45 + 0.55 * k,
        part = k < 0.75 ? inHead : {},
        X = (x) => p[0] + x * ez * wide,
        Y = (y) => p[1] + y * ez,
        her = !plain && (L.lashes ?? L.body === 'woman'),
        op = is('wink') && s === 1 ? 0 : P.blink && !still ? 0 : f[5],
        skinned = tone(sk, deep ? '#2A1420' : '#D2504C', deep ? 0.28 : 0.26);
      // make-up: a horizontal pill behind the upper half of the eye, longer towards the outer corner
      if (her && !still && !B.young) {
        const y = Y(is('white') ? -7 : -4.6),
          h = 6.6 * ez;
        H.push([rod([X(-s * 3.4), y], [X(s * 8.6), y], h, h), skinned, part]);
      }
      if (is('hearts')) H.push([heart([p[0], p[1]], 9.5 * ez), '#E8415B', part]);
      else if (is('spiral')) {
        let d = '';
        for (let j = 0; j <= 22; j++) {
          const a = j * 0.62 + P.t * 5 * s,
            rr = j * 0.46 * ez;
          d += (j ? 'L' : 'M') + f1(p[0] + cos(a) * rr * wide) + ' ' + f1(p[1] + sin(a) * rr);
        }
        H.push([d, ink, { stroke: 2.8 * ez, ...part }]);
      } else if (is('squeeze')) {
        // shut tight: > <
        H.push([
          line(
            [
              [X(-7.5 * s), Y(-6)],
              [X(6 * s), Y(0.5)],
              [X(-7.5 * s), Y(7)],
            ].map((v) => [2 * p[0] - v[0], v[1]]),
          ),
          ink,
          { stroke: 4 * ez, ...part },
        ]);
      } else if (op < 0.24) {
        // shut. Smiling, a round arch; asleep, a lowered lid. Thick in the middle; hers, asleep, goes on at the outer corner
        const up = f[2] > 0.4 || is('wink');
        if (up) {
          const w = 8.4 * ez * wide,
            y = Y(3.4),
            arch = (h, dir) => `A${f1(w)} ${f1(h * ez)} 0 0 ${dir} `;
          H.push([
            `M${f1(p[0] - w)} ${f1(y)}${arch(9.4, 1)}${f1(p[0] + w)} ${f1(y)}${arch(6.6, 0)}${f1(p[0] - w)} ${f1(y)}Z`,
            ink,
            { ...part, edge: [ink, 2.2 * ez] },
          ]);
        } else {
          const w = 9,
            bow = (m) => pt([X(s * 1.5), Y(m - 2)]),
            tail = her ? [X(s * (w + 5)), Y(-4.5)] : [X(s * w), Y(-2)],
            from = pt([X(-s * w), Y(-2)]);
          H.push([`M${from}Q${bow(17)} ${pt(tail)}Q${bow(10.5)} ${from}Z`, ink, { ...part, edge: [ink, 1.7 * ez] }]);
        }
      } else {
        // A plain dot. Hers is like a comma: the line of the top goes on past the outer corner and ends in a point. What gives it a mood is
        // the eyelid, a soft tone of the skin that comes down as it closes and slants with the brow.
        const white = is('white'),
          star = is('stars'),
          rx = white ? 10.4 : star ? 9.8 : her ? 6.4 : 6,
          ry = white ? 11 : star ? 10.8 : her ? 6.7 : 6.6,
          shut = op < 0.97 ? (1 - op) * 2 : 0,
          slant = (f[1] < 0 ? f[1] * 0.42 : f[1] * 0.3) * (shut || white ? 1 : 0),
          top = (x) => -ry + shut * ry + (slant ? 2 : 0) + slant * s * x,
          cut = shut || slant,
          gx = white ? 0 : lx * u,
          gy = white ? 0 : ly * u,
          at2 = ([x, y]) => [X(x) + gx, Y(y) + gy],
          ring = (a, b, g) =>
            Array.from({ length: 32 }, (_, i) => {
              const x = cos((i / 32) * 2 * Math.PI) * a;
              return at2([x, g(x, sin((i / 32) * 2 * Math.PI) * b)]);
            }),
          low = (x, y) => (cut ? max(y, min(top(x), ry * 0.8)) : y);
        if (cut && (!her || B.young)) H.push([line(ring(rx + 2.6, ry + 2.8, (x, y) => min(y, top(x)))) + 'Z', skinned, part]);

        if (white) {
          H.push([line(ring(rx, ry, low)) + 'Z', '#FFFFFF', { ...part, edge: [shade(sk, 0.2), 1.4 * ez] }]);
          H.push([oval([X(lx * 1.3), Y(1 + ly * 1.3)], 4.6 * ez * wide, 4.9 * ez), ink, part]);
        } else if (her && !star) {
          // around the dot from the top, by the side of the nose and below, to where the tail leaves it
          const E = [];
          for (let i = 0; i <= 26; i++) {
            const a = -Math.PI / 2 - (i / 26) * Math.PI * 1.47,
              x = cos(a) * rx * s,
              y = sin(a) * ry;
            E.push([x, low(x, y)]);
          }
          const tip = [s * rx * 1.75, (cut ? top(s * rx) : -ry) - 0.4],
            leave = E[E.length - 1];
          H.push([
            line(E.map(at2)) + `Q${pt(at2([s * rx * 1.22, lerp(tip[1], leave[1], 0.62)]))} ${pt(at2(tip))}Z`,
            ink,
            { ...part, edge: [ink, 0.8 * ez] },
          ]);
        } else H.push([line(ring(rx, ry, low)) + 'Z', ink, part]);
        if (star)
          H.push([circle([X(3), Y(-3.6)], 3.3 * ez), '#FFFFFF', part], [circle([X(-3.4), Y(4.2)], 1.9 * ez), '#FFFFFF', part]);
      }
      // ---- brows: heavy by the nose, thin outside, close to the eye; each one can go its own way
      const brow = (x, l) => on(x, l * 0.0185, lerp(0.03, 0.2, side)),
        lift = is('raise') ? (s === 1 ? 0.95 : -0.35) : 0,
        by = 15.5 + (f[0] + lift) * 8,
        sl = f[1] - (is('raise') && s === 1 ? 0.25 : 0),
        thick = (L.body === 'man' ? 2.7 : 1.7) * u,
        b0 = brow(s * 0.24, by + sl * 6.5),
        b1 = brow(s * 0.44, by + 2.2 + max(0, f[0]) * 2.5),
        b2 = brow(s * 0.64, by - 2.5 - sl * 4);
      if (!plain)
        H.push([
          `M${pt([b0[0], b0[1] - thick])}Q${pt([b1[0], b1[1] - thick])} ${pt(b2)}Q${pt([b1[0], b1[1] + thick * 0.9])} ${pt([b0[0], b0[1] + thick])}Z`,
          shade(L.hairC === '#E9E9EE' ? '#B9BAC4' : L.hairC, 0.16),
          { edge: [shade(L.hairC === '#E9E9EE' ? '#B9BAC4' : L.hairC, 0.16), 4.4 * u], clip: ids.head },
        ]);
      // ---- tears fall straight down, whatever the head does
      const tx = p[0] + s * 1.5 * ez,
        y0 = p[1] + 5 * ez;
      if (is('cry')) {
        const w = 4.4 * ez * wide;
        H.push([`M${f1(tx - w)} ${f1(y0)}H${f1(tx + w)}V${f1(J * 1.2)}H${f1(tx - w)}Z`, water, inHead]);
        const g = (P.t * 1.5 + (s > 0 ? 0.5 : 0)) % 1;
        if (k > 0.5) K.push([drop([tx, J * 0.86 + g * R * 0.7], 4.6 * ez * (1 - g * 0.3)), water, { o: 1 - g ** 3 }]);
      } else if (is('tears')) {
        const g = (P.t * 1.1 + (s > 0 ? 0.4 : 0)) % 1;
        H.push([drop([X(s * 12), Y(8 + g * 5)], 6 * ez), water, part]);
      } else if (is('tear') && s === 1) {
        const g = ((P.t + 0.4) % 2.2) / 2.2,
          y = y0 + 4 * ez + smooth(clamp(g * 1.25)) * (J * 0.62 - y0);
        H.push([drop([tx, y], 5.4 * ez), water, inHead]);
      }
    }
    if (is('sweat') && see(-50) > 0.1) K.last = [[drop(hp(-50, 14), 6.6 * ez), water]];

    // ---- nose: a shape with its own colour from the front, a profile from the side
    // a little sausage, always upright. On the middle of the face, so from the side half of it is out
    const nc = plain ? shade(sk, 0.14) : tone(sk, '#CF3F35', parseInt(sk.slice(1, 3), 16) < 170 ? 0.2 : 0.3),
      [from, to, w] = NOSES[L.nose] || NOSES[L.body === 'man' ? 'long' : L.body === 'child' ? 'dot' : 'button'],
      m = on(0, (from + to) / 2),
      y0 = on(0, lerp(from, min(from, -0.12), side))[1],
      y1 = on(0, to)[1];
    H.push([rod([m[0], y0], [m[0], max(y1, y0 + 0.5)], w * u, w * u), nc]);
    if (is('scrunch'))
      for (const s of [-1, 1])
        if (facing(s * 0.1) > 0.3)
          H.push([line([on(s * 0.09, 0.16), on(s * 0.16, 0.04)]), lineC, { stroke: 3 * u, o: 0.8, clip: ids.head }]);

    mouth(r, ids, sk, H, is, lip, side);
    if (plain) return;
    beard(r, ids, H, K, { cx, J, lip });
    if (L.glasses) {
      const G = [],
        dark = L.glasses === 'sun';
      for (const s of [-1, 1]) {
        const k2 = facing(s * 0.4);
        if (k2 < 0.2) continue;
        const p = on(s * 0.41, -0.05, lerp(-0.02, 0.18, side)),
          rr = R * 0.27,
          d = oval(p, rr * (0.3 + 0.7 * k2), rr * 0.94);
        if (dark)
          G.push(
            [d, '#22202E'],
            [
              line([
                [p[0] - rr * 0.45 * k2, p[1] + rr * 0.2],
                [p[0] + rr * 0.1 * k2, p[1] - rr * 0.45],
              ]),
              '#FFFFFF',
              { stroke: 3.4, o: 0.3 },
            ],
          );
        G.push([d, c.glasses, { stroke: 4.4 }]);
        if (s * sy <= 0.25)
          G.push([
            line([on(s * 0.62, -0.03, lerp(-0.02, 0.3, side)), faceAt(r, s * 0.99, 0.02, 0.06)]),
            c.glasses,
            { stroke: 4 },
          ]); // to the ear
      }
      if (side < 1) G.push([line([on(-0.13, -0.01, -0.04), on(0.13, -0.01, -0.04)]), c.glasses, { stroke: 4 }]);
      K.last = [...G, ...(K.last || [])];
    }
  }

  // The mouth. Each word of the expression is a different drawing; talking always uses the open one.
  function mouth(r, ids, sk, H, is, put, s3) {
    const L = r.L,
      P = r.P,
      f = P.f,
      R = L.B.R,
      u = R / 57,
      lean = L.lean ?? 0, // how crooked the smile is
      at = (q, l) => put(q, l + (f[2] > 0.2 ? q * lean : 0)),
      sy = sin(r.ht * rad),
      talk = P.mouth > 0.08,
      deep = parseInt(sk.slice(1, 3), 16) < 150,
      lip = L.lipstick || (deep ? tone(sk, '#E08070', 0.55) : tone(sk, '#A8323A', 0.68)), // on a deep skin a darker line would not show
      DARK = '#6E1C30',
      TONGUE = '#E85D6E',
      inHead = { clip: ids.head },
      inMouth = { clip: ids.mouth },
      edge = [L.lipstick || DARK, 2.4 * u];
    const her = (L.lashes ?? L.body === 'woman') && !L.B.young, // lips are for grown-ups
      mw = 18 * f[4] * (1 - (talk ? P.mouth * 0.12 : 0)),
      cv = f[2],
      stroke = { stroke: 4.6 * u, ...inHead };
    // closed lips: the upper one with its two peaks, the lower one fuller, and the line between them
    const lips = (w, y0, bend) => {
      const y1 = y0 - bend * 9,
        p = (q, up) => at(q * w, y1 + up),
        a = at(-w, y0),
        b = at(w, y0);
      H.push([
        `M${pt(a)}Q${pt(p(-0.55, 3 + bend * 3))} ${pt(p(-0.2, 5))}Q${pt(p(0, 3.4))} ${pt(p(0.2, 5))}Q${pt(p(0.55, 3 + bend * 3))} ${pt(b)}C${pt(p(0.6, -6 + bend * 2))} ${pt(p(0.3, -7.4))} ${pt(p(0, -7.4))}C${pt(p(-0.3, -7.4))} ${pt(p(-0.6, -6 + bend * 2))} ${pt(a)}Z`,
        lip,
        { ...inHead, edge: [lip, 1.6 * u] },
      ]);
      H.push([`M${pt(a)}Q${pt(p(0, -bend * 8))} ${pt(b)}`, shade(lip, 0.34), { stroke: 1.9 * u, ...inHead }]);
    };
    // a soft shadow under the lower lip gives the chin its volume
    if (!is('wail') && !is('tongue') && f[3] + P.mouth < 0.35)
      H.push([rod(at(-5.5, -61), at(5.5, -61), 2.9 * u, 2.9 * u), shade(sk, 0.13), inHead]);
    // a closed smile: thick in the middle, thinner towards the ends, which are round. Hers has a fuller lower lip
    const smile = (a, m, b) => {
      const low = (her ? 9 : 5) * u;
      return [`M${pt(a)}Q${pt(m)} ${pt(b)}Q${pt([m[0], m[1] + low])} ${pt(a)}Z`, lip, { ...inHead, edge: [lip, 2.8 * u] }];
    };
    // An open smile is a half moon with round corners and no outline. The teeth are one band, as high as `teeth` of it, and the tongue is
    // a wide hill at the bottom
    const moon = (w, y0, deep_, teeth, tongue) => {
      const sag = 1 + deep_ * 0.13,
        z = y0 - sag - deep_,
        d =
          `M${pt(at(-w + 2.4, y0))}Q${pt(at(0, y0 - sag * 2))} ${pt(at(w - 2.4, y0))}Q${pt(at(w + 0.6, y0 + 0.3))} ${pt(at(w, y0 - 3))}` +
          `C${pt(at(w * 0.9, lerp(y0, z, 0.72)))} ${pt(at(w * 0.5, z))} ${pt(at(0, z))}C${pt(at(-w * 0.5, z))} ${pt(at(-w * 0.9, lerp(y0, z, 0.72)))} ${pt(at(-w, y0 - 3))}Q${pt(at(-w - 0.6, y0 + 0.3))} ${pt(at(-w + 2.4, y0))}Z`,
        yt = y0 - 1 - deep_ * teeth;
      H.push([d, DARK, inHead]);
      ids.mouthPath.setAttribute('d', d);
      if (tongue) {
        const c = at(0, z - deep_ * 0.12),
          top = at(0, z + deep_ * 0.36);
        H.push([oval(c, abs(at(w * 0.62, z)[0] - c[0]), abs(top[1] - c[1])), TONGUE, inMouth]);
      }
      if (teeth)
        H.push([
          `M${pt(at(-w - 3, y0 + 4))}L${pt(at(w + 3, y0 + 4))}L${pt(at(w + 3, yt + 1))}Q${pt(at(0, yt - sag * 2))} ${pt(at(-w - 3, yt + 1))}Z`,
          '#FFFFFF',
          inMouth,
        ]);
    };
    const clip = (d) => {
      H.push([d, DARK, { ...inHead, edge }]);
      ids.mouthPath.setAttribute('d', d);
    };
    if (!talk) {
      if (is('tongue') || is('tip')) {
        // the tongue comes from inside: over the lower lip of an open smile, or from the line of a closed mouth
        const small = is('tip'),
          open_ = !small && cv > 0,
          q = small ? mw * 0.5 : 0,
          t = (q / mw + 1) / 2,
          ya = -41 + cv * 4,
          yc = -41 - cv * 14,
          m = at(q, ((1 - t) ** 2 + t * t) * ya + 2 * t * (1 - t) * yc),
          w = (small ? 4.6 : 8.2) * u * (1 - s3 * 0.35),
          h = (small ? 4 : open_ ? 10.5 : 8.5) * u,
          y = m[1] + (open_ ? 1 : 0) * u,
          tongue = [`M${f1(m[0] - w)} ${f1(y)}v${f1(h)}a${f1(w)} ${f1(w)} 0 0 0 ${f1(2 * w)} 0v${f1(-h)}Z`, TONGUE, inHead],
          crease = [`M${f1(m[0])} ${f1(y + 2 * u)}v${f1(h * 0.8)}`, '#C9505F', { stroke: 2 * u, ...inHead }];
        if (open_) {
          moon(mw, -35, 17, 0, false);
          H.push(tongue, crease);
        } else {
          H.push(tongue);
          if (!small) H.push(crease);
          H.push([`M${pt(at(-mw, ya))}Q${pt(at(0, yc))} ${pt(at(mw, ya))}`, lip, stroke]);
        }
        return;
      }
      if (is('smirk')) {
        const h = s3 > 0.2 && sy > 0 ? -1 : 1, // the corner that rises is one that is seen
          b = at(h * mw * 1.05, -34);
        H.push(smile(at(-h * mw * 0.7, -42), at(h * mw * 0.45, -52), b));
        return;
      }
      if (is('side')) {
        H.push([`M${pt(at(-2, -42))}Q${pt(at(7, -42 - cv * 8))} ${pt(at(15 * f[4] + 2, -40 + cv * 12))}`, lip, stroke]);
        return;
      }
      if (is('wave')) {
        const N = [];
        for (let i = 0; i <= 16; i++)
          N.push(at(lerp(-mw, mw, i / 16) * 1.2, -42 + sin((i / 16) * 4 * Math.PI) * 2 - abs(i / 8 - 1) ** 2 * 1.5));
        H.push([open(N), lip, stroke]);
        return;
      }
      if (is('grin')) return moon(mw, -35, 16, 0.62, false);
      if (is('grit')) {
        // clenched teeth
        const g = false,
          A = [-1, -0.92, -0.7, -0.35, 0, 0.35, 0.7, 0.92, 1],
          round = (k) => Math.sqrt(1 - k * k),
          up = A.map((k) => at(k * mw, g ? -36 - (1 - k * k) * 2 : -37 + (1 - k * k) * 2.5)),
          lo = A.map((k) => at(k * mw, g ? -37 - round(k) * 13.5 : -50 - (1 - k * k) * 1.5)).reverse(),
          d = open(up) + open(lo, 'L') + 'Z';
        H.push([d, '#FFFFFF', { ...inHead, edge }]);
        ids.mouthPath.setAttribute('d', d);
        if (!g)
          H.push([
            line(A.map((k) => at(k * mw, -43.5 + (1 - k * k) * 2.8))) +
              [-0.55, 0, 0.55].map((k) => line([at(k * mw, -34), at(k * mw, -52)])).join(''),
            DARK,
            { stroke: 2 * u, o: 0.55, ...inMouth },
          ]);
        return;
      }
      if (is('wail')) {
        // open downwards: the corners fall
        const a = at(-mw, -50),
          b = at(mw, -51);
        clip(
          `M${pt(a)}C${pt(at(-mw * 0.8, -36))} ${pt(at(mw * 0.8, -35))} ${pt(b)}Q${pt(at(mw * 0.5, -55))} ${pt(at(0, -53))}Q${pt(at(-mw * 0.5, -51))} ${pt(a)}Z`,
        );
        const t = at(1, -54);
        H.push([oval(t, 9 * u, 6 * u), TONGUE, inMouth]);
        return;
      }
    }
    const op = clamp(f[3] + P.mouth * 0.75, 0, 1.1);
    if (op < 0.06) {
      const a = at(-mw, -41 + cv * 4),
        b = at(mw, -41 + cv * 4),
        y = -41.5 - cv * 15 * lerp(1, 0.75, s3);
      if (her && cv < 0.45) lips(max(mw, 11.5), -41 + cv * 4, cv);
      else H.push(cv > 0.2 ? smile(a, at(0, y), b) : [`M${pt(a)}Q${pt(at(0, y))} ${pt(b)}`, lip, stroke]);
      return;
    }
    if (abs(cv) < 0.25 && !talk) {
      const m = at(0, -43);
      H.push([oval(m, (mw * 0.5 + 2) * u * lerp(1, 0.6, s3), (4 + op * 7.5) * u), DARK, { ...inHead, edge }]);
      return;
    }
    if (cv > 0.2) return moon(mw, -36 + cv * 1.5, 7 + op * 24, op > 0.2 ? 0.34 : 0, op > 0.3);
    // open and not smiling: flat on top with the teeth, round below with the tongue
    const h = 5 + op * (cv < 0 ? 12 : 17),
      a = at(-mw, -37 + cv * 3),
      b = at(mw, -37 + cv * 3),
      t = at(0, -38.5 - max(0, cv) * 5 - min(0, cv) * 5),
      z = at(0, -38 - h * 1.25);
    clip(
      `M${pt(a)}Q${pt(t)} ${pt(b)}C${pt([lerp(b[0], z[0], 0.08), lerp(b[1], z[1], 0.75)])} ${pt([lerp(b[0], z[0], 0.45), z[1]])} ${pt(z)}C${pt([lerp(a[0], z[0], 0.45), z[1]])} ${pt([lerp(a[0], z[0], 0.08), lerp(a[1], z[1], 0.75)])} ${pt(a)}Z`,
    );
    if (op > 0.3) H.push([oval([z[0], z[1] + 1.5 * u], 9.5 * u * f[4] * lerp(1, 0.6, s3), (3 + op * 4) * u), TONGUE, inMouth]);
    if (op > 0.22)
      H.push([
        `M${pt([a[0], a[1] - 6 * u])}L${pt([b[0], b[1] - 6 * u])}V${f1(b[1] + (2.6 + op * 3) * u)}Q${pt([t[0], t[1] + (3 + op * 3.4) * u])} ${f1(a[0])} ${f1(a[1] + (2.6 + op * 3) * u)}Z`,
        '#FFFFFF',
        inMouth,
      ]);
  }
  function beard(r, ids, H, K, { cx, J, lip }) {
    const hp = (q, l, g = 0) => onHead(r, q, l, g),
      see = (q) => cos((q + r.ht) * rad);
    const L = r.L,
      R = L.B.R,
      sy = sin(r.ht * rad);
    if (L.beard || L.moustache) {
      const bc = shade(L.hairC, 0.05);
      ids.beardPath.setAttribute('d', skull(r, 4).d);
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
            [lerp(z * R * 1.25, p[0], smooth(clamp(e * 1.6))), J * lerp(0.42, 0.72, e)],
            [lerp(z * R * 1.2, lerp(p[0], cx, 0.4), smooth(clamp(e * 1.3))), J * lerp(1.25, 1.04, e)],
          ];
        };
        if (lo.length > 2) {
          const [a1, a2] = end(lo[lo.length - 1], 1),
            [z1, z2] = end(lo[0], -1);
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
        curve([lip(-22, -36), lip(-9, -29), lip(0, -31), lip(9, -29), lip(22, -36), lip(8, -36), lip(0, -35), lip(-8, -36)]),
        bc,
        { clip: ids.beard },
      ]);
    }
  }

  Object.assign(D.parts, { face });
})();
