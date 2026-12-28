// Hair and hats. The styles are data, in looks.js; here they get volume, locks, curls and shine.
(() => {
  const D = M.people;
  const { clamp, lerp, smooth } = M;
  const { proj, keys } = D;
  const { sin, cos, abs, PI, min, max, hypot, atan2, asin } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, mix2, shade, light, circle, oval, curve, open, line } = M.draw2d;
  const { onHead, skull } = D.parts;

  // The light: one line and a dot, always on the side the light comes from.
  function shine(at, lit, wide) {
    const P = (a, b) => open(Array.from({ length: 7 }, (_, i) => at(lerp(a, b, i / 6))));
    return [P(1.98, 2.42) + P(2.6, 2.64), lit, { stroke: wide, o: 0.75 }];
  }
  // A headscarf: cloth around the whole head and the neck, open at the face.
  function cloth(r, th) {
    const R = r.L.B.R + th,
      sy = sin(r.ht * rad),
      { J } = skull(r),
      nx = -sy * R * 0.2,
      edge = [];
    for (let i = 0; i < 28; i++) {
      const u = (i / 28) * 2 * PI,
        [x, y, z] = onHead(r, 55 * cos(u) * (1 - 0.12 * sin(u)), -13 + 53 * sin(u), 1),
        k = z < 0 ? lerp((R - th) / hypot(x, y), (R * 1.6) / max(abs(x), 1), smooth(clamp((abs(sy) - 0.7) / 0.2))) : 1; // from the side the opening has no far edge: the nose goes through it
      edge.push([x * k, y * (z < 0 ? min(k, (R - th) / hypot(x, y)) : 1)]);
    }
    // the side of the face draws back as the head turns, until the cloth ends at the opening
    const fr = (s, a, b) => s * R * lerp(a, b, sy * s > 0 ? abs(sy) ** 5 : 0);
    const o = [
      [-R, 0],
      [fr(-1, 0.86, 0.6), -R * lerp(0.66, 0.8, sy < 0 ? abs(sy) ** 5 : 0)],
      [0, -R * 1.1],
      [fr(1, 0.86, 0.6), -R * lerp(0.66, 0.8, sy > 0 ? abs(sy) ** 5 : 0)],
      [R, 0],
      [fr(1, 0.82, 0.5), J * 0.8],
      [nx + R * 0.74, J * 1.12],
      [nx + R * 0.98, J * 1.52],
      [nx, J * 1.72],
      [nx - R * 0.98, J * 1.52],
      [nx - R * 0.74, J * 1.12],
      [fr(-1, 0.82, 0.5), J * 0.8],
    ];
    return [curve(o), curve(edge)];
  }
  // What falls from the head: loose hair, locs, braids and tied hair. w.S has the points of each strand, already moved by the physics.
  function falling(r, st, w, hc, hd, BK, MD, top) {
    const L = r.L,
      R = L.B.R,
      ro = r.roll * rad,
      cy = cos(r.ht * rad),
      C = proj(r.C),
      N = 12,
      wrap = (v) => ((((v + 180) % 360) + 360) % 360) - 180;
    // each strand as a smooth line of N + 1 points, in the frame of the head
    const lines = w.S.map((S) => {
      const Q = S.map((p) => {
          const x = p[0] - C[0],
            y = p[1] - C[1];
          return [x * cos(ro) + y * sin(ro), -x * sin(ro) + y * cos(ro)];
        }),
        m = Q.length - 1;
      return Array.from({ length: N + 1 }, (_, n) => {
        const k = (n / N) * m,
          i = min(m - 1, Math.floor(k)),
          u = k - i,
          [a, b, e, f] = [Q[max(0, i - 1)], Q[i], Q[i + 1], Q[min(m, i + 2)]];
        return [0, 1].map(
          (x) =>
            0.5 *
            (2 * b[x] +
              (e[x] - a[x]) * u +
              (2 * a[x] - 5 * b[x] + 4 * e[x] - f[x]) * u * u +
              (3 * b[x] - a[x] - 3 * e[x] + f[x]) * u ** 3),
        );
      });
    });
    if (!st.tie && !st.locs) return D.parts.loose(r, st, lines, hc, shade(hc, 0.2), BK, MD, top);
    st.strands.forEach(([, , , w0, w1], j) => {
      const P = lines[j].map((p, n) => [...p, lerp(w0, w1, n / N) * (st.braid ? 1 : keys(st.locs ? LOC : TIED, n / N))]),
        z = w.z[j],
        to = (st.tie ? st !== D.hair.ponytail && z > -R * 0.25 && cy > -0.2 : z > R * (st.tuck ? -0.14 : 0.12)) ? top : BK;
      if (st.braid) return braid(P, w1, to, hc, hd, L.c.tie);
      const side = (k) =>
          P.map((p, i) => {
            const a = P[max(0, i - 1)],
              b = P[min(N, i + 1)],
              h = hypot(b[0] - a[0], b[1] - a[1]) || 1;
            return [p[0] - ((b[1] - a[1]) / h) * p[2] * k, p[1] + ((b[0] - a[0]) / h) * p[2] * k];
          }),
        Z = side(-1).reverse(),
        e = P[N][2];
      to.push([
        open(side(1)) + (e > 3 ? `A${f1(e)} ${f1(e)} 0 0 0 ${pt(Z[0])}` : 'L' + pt(Z[0])) + open(Z, 'L') + 'Z',
        st.locs && (to === BK || j % 4 > 1) ? shade(hc, to === BK ? 0.24 : 0.07) : hc,
      ]);
      if (st.tie) to.push([circle(P[1], P[1][2] * 1.05), L.c.tie]);
    });
  }
  // how wide a loc and a tied strand are along their length, 0 at the root and 1 at the tip
  const LOC = [
      [0, 0.3],
      [0.14, 1],
      [1, 0.9],
    ],
    TIED = [
      [0, 0.2],
      [0.08, 0.45],
      [0.34, 1],
      [0.6, 0.94],
      [0.85, 0.5],
      [1, 0.06],
    ];
  // A braid: locks that cross, one from each side, a tie, and the loose end.
  function braid(P, w1, to, hc, hd, tie) {
    const at = (d) => {
      for (let i = 1; i < P.length; i++) {
        const [a, b] = [P[i - 1], P[i]],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= l || i === P.length - 1) {
          const k = clamp(d / (l || 1));
          return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), atan2(b[1] - a[1], b[0] - a[0])];
        }
        d -= l;
      }
    };
    let len = 0;
    for (let i = 1; i < P.length; i++) len += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const end = len - w1 * 2.6,
      e = at(end),
      tip = at(len);
    const T = (c, x, y) => pt([c[0] + cos(c[3]) * x - sin(c[3]) * y, c[1] + sin(c[3]) * x + cos(c[3]) * y]),
      g = w1 * 0.95;
    to.push([
      `M${T(e, 0, -g * 0.45)}C${T(e, g, -g * 1.1)} ${T(e, g * 1.9, -g * 0.7)} ${pt(tip)}C${T(e, g * 1.9, g * 0.7)} ${T(e, g, g * 1.1)} ${T(e, 0, g * 0.45)}Z`,
      hc,
      { edge: [hd, 1.6] },
    ]);
    for (let d = 0, i = 0; d < end; i++) {
      const c = at(d),
        s = i % 2 ? 1 : -1,
        v = c[2];
      // one lock: from the outer edge, down and across the middle
      to.push([
        `M${T(c, -v * 0.55, s * v * 0.75)}C${T(c, -v * 0.1, s * v * 1.3)} ${T(c, v * 0.75, s * v * 1.05)} ${T(c, v * 1.05, -s * v * 0.1)}C${T(c, v * 0.6, -s * v * 0.6)} ${T(c, -v * 0.3, -s * v * 0.3)} ${T(c, -v * 0.55, s * v * 0.75)}Z`,
        hc,
        { edge: [hd, 1.8] },
      ]);
      d += v * 0.72;
    }
    to.push([circle(e, w1 * 0.62), tie]);
  }
  function hair(r, w, BK, MD, top, ids) {
    const L = r.L,
      st = L.st,
      R = L.B.R,
      ro = r.roll * rad,
      C = proj(r.C),
      yaw = r.ht * rad,
      cy = cos(yaw),
      sy = sin(yaw),
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      hc = st && st.cloth ? L.c.scarf : L.hairC,
      black = parseInt(hc.slice(1, 3), 16) + parseInt(hc.slice(3, 5), 16) + parseInt(hc.slice(5), 16) < 200, // lines drawn darker would not show
      hd = black ? light(hc, 0.24) : shade(hc, 0.34),
      hl = light(hc, black ? 0.22 : 0.42),
      hat = L.hat && D.hats[L.hat],
      covers = hat && !'crown cone phones bow'.includes(hat.fit);
    const local = (p) => {
        const x = p[0] - C[0],
          y = p[1] - C[1];
        return [x * cos(ro) + y * sin(ro), -x * sin(ro) + y * cos(ro)];
      },
      wrap = (v) => ((((v - r.ht + 540) % 360) + 360) % 360) - 180;
    if (st) {
      const th = st.th,
        L1 = [],
        tuft = (x) => (x - Math.floor(x)) ** 1.7, // a tuft rises slowly and falls at once
        n = 52,
        keysAt = (q) => keys(st.line, abs(q)),
        // under a hat the hair is flat, and shows again below it
        free = (a) => (covers ? smooth(clamp((0.42 - sin(a)) / 0.3)) : 1),
        vol = (a) =>
          covers
            ? lerp(-3, min(th, 9), free(a))
            : th +
              (st.top || 0) * max(0, sin(a)) ** 2 +
              (st.front || 0) * max(0, cos(a - (PI / 2 + 0.5 * cy * (sy < -0.1 ? -1 : 1) - sy * 0.9))) ** 3;
      for (let i = 0; i <= n; i++) {
        const q = wrap(-90 + (180 * i) / n);
        let lat = keys(st.line, abs(q));
        if (st.part && abs(q) < 62) lat += st.part * sin((q + 18) * rad * 2.2) * 9;
        const edge = smooth(clamp((62 - abs(q)) / 14));
        // hair that falls to both sides of where it is parted, like a curtain
        if (st.curtain != null && abs(q) < 62)
          lat = lerp(
            50,
            keys(st.line, 62),
            (abs(q - st.curtain) / (62 - st.curtain * Math.sign(q - st.curtain))) ** (st.sweep || 0.86),
          );
        if (st.fringe) lat += 15 * max(0, 1 - abs(q - 5) / 7); // a straight fringe, with one small gap
        if (st.tufts) lat -= edge * 11 * tuft((q + 80) / 27);
        L1.push(hp(q, lat, i === 0 || i === n ? -1.5 : -1));
      }
      const an = (p) => atan2(-p[1] / 1.08, p[0]),
        a1 = an(L1[n]),
        a0 = an(L1[0]),
        A0 = a0 < -PI / 2 ? a0 + 2 * PI : a0 < a1 ? PI - a0 : a0,
        arc = [];
      const M1 = 44,
        // how fast the volume rises at each end: slowly over the forehead and the nape, at once on a full cut
        rise = (k, face) =>
          smooth(
            clamp(k / (st.full && !(face && !st.fringe) ? 3 : face ? 9 : 6) + (st.full && !(face && !st.fringe) ? 0.4 : 0.05)),
          );
      for (let i = 0; i <= M1; i++) {
        const a = lerp(a1, A0, i / M1),
          rr =
            R +
            vol(a) * min(rise(i, sy > 0.2), rise(M1 - i, sy < -0.2)) +
            (st.tufts ? 13 * tuft(sy < -0.2 ? -a / 0.46 : a / 0.46) * min(1, i / 6, (M1 - i) / 6) : 0);
        arc.push([cos(a) * rr, -sin(a) * rr * 1.06]);
      }
      const wrapped = st.cloth && cloth(r, th),
        cap = wrapped ? wrapped.join('') : open(L1) + open(arc, 'L') + 'Z';
      if (st.strands) falling(r, st, w, hc, hd, BK, MD, top); // the roots go under the hair of the head
      if (st.halo && !covers) {
        // behind the head: what makes it round
        let b = '';
        for (let i = 0; i <= 18; i++) {
          const a = lerp(-0.62, PI + 0.62, i / 18);
          b += circle(
            [-sy * R * 0.3 + cos(a) * R * (1.12 - 0.12 * abs(sy)), -R * 0.1 - sin(a) * R * 1.02],
            st.blob * (0.86 + 0.2 * abs(sin(i * 2.7))),
          );
        }
        BK.push([b + circle([-sy * R * 0.3, -R * 0.1], R * 1.1), shade(hc, 0.12)]);
      }
      ids.hairPath.setAttribute('d', wrapped ? wrapped[0] : cap);
      top.push([cap, hc, st.soft ? { o: 0.88 } : wrapped ? { clip: ids.hair } : {}]);
      if (!st.blob && !st.soft && !st.cloth && !covers)
        top.push(
          shine(
            (b) => {
              // over the crown when the face looks to the light: there is no hair in front
              const a = b - 0.62 * smooth(clamp((-sy - 0.25) / 0.6)),
                m = R + vol(a) - R * 0.2;
              return [cos(a) * m, -sin(a) * m * 1.06];
            },
            hl,
            R * 0.075,
          ),
        );
      if (st.blob) {
        let b = '';
        for (let i = 0; i < st.n; i++) {
          const a = lerp(a1 - 0.1, A0 + 0.1, i / (st.n - 1)),
            e = lerp(0.55, 1, smooth(clamp(min(i, st.n - 1 - i) / 2.5))), // smaller by the ears and the nape
            rr = R + th * 0.55 * e;
          if (covers && sin(a) > 0.3) continue;
          b += circle([cos(a) * rr, -sin(a) * rr * 1.04], st.blob * e * (0.86 + 0.2 * abs(sin(i * 2.7))));
        }
        for (let i = 3; i < n; i += 6)
          if (!covers || L1[i][1] > -R * 0.3)
            b += circle(
              [L1[i][0], L1[i][1] - st.blob * 0.4],
              st.blob * (st.halo ? 0.46 : 0.6) * lerp(0.6, 1, smooth(clamp(min(i, n - i) / 12))),
            );
        top.push([b, hc]);
        if (!covers) top.push(shine((a) => [cos(a) * (R + th * 0.55), -sin(a) * (R + th * 0.55) * 1.04], hl, R * 0.075));
      }
    }
    if (st && st.ball) {
      const [q, lat, b] = st.ball,
        p = hp(q, covers ? 12 : lat, b * 0.62);
      (p[2] < 0 ? BK : top).push(
        [circle(p, b), hc],
        [
          `M${f1(p[0] - b * 0.7)} ${f1(p[1] + b * 0.3)}Q${f1(p[0] - b * 0.1)} ${f1(p[1] - b * 0.5)} ${f1(p[0] + b * 0.7)} ${f1(p[1] + b * 0.1)}`,
          hd,
          { stroke: 2.6, o: 0.5 },
        ],
        shine((a) => [p[0] + cos(a) * b * 0.68, p[1] - sin(a) * b * 0.68], hl, R * 0.075),
      );
    }
    if (!hat) return;
    const col = L.c.hat,
      own = L.colors.hat,
      th = hat.cuff ? 8 : 5,
      fit = hat.fit,
      U = R + (st ? min(st.th + (st.top || 0), 20) : 0);
    const lean = -r.nod * 0.012 * cy; // the brim opens or closes as the head nods
    if (fit === 'cap') {
      const ln = [],
        arc = [],
        bn = hat.cuff;
      for (let i = 0; i <= 20; i++) {
        const q = wrap(-90 + 9 * i);
        ln.push(hp(q, bn ? 22 : lerp(31, 10, smooth(abs(q) / 180)), th));
      }
      for (let i = 0; i <= 16; i++) {
        const rr = R + th,
          kk = bn ? 1.17 : 1.16,
          a = lerp(Math.asin(clamp(-ln[20][1] / rr / kk)), PI - Math.asin(clamp(-ln[0][1] / rr / kk)), i / 16);
        arc.push([cos(a) * rr, -sin(a) * rr * kk]);
      }
      top.push([open(ln) + open(arc, 'L') + 'Z', col], [open(ln), shade(col, 0.25), { stroke: bn ? 15 : 4 }]);
      if (hat.peak && cy > -0.35) {
        const b = [];
        for (let q = -56; q <= 56; q += 14)
          b.push([hp(q, 30, th + 1), hp(q, lerp(26, 7, cos(q * rad * 1.6)), th + R * 0.72 * cos(q * rad * 1.6))]);
        top.push([
          line(b.map((x) => x[0])) +
            open(
              [...b].reverse().map((x) => [x[1][0], x[1][1] + R * 0.1]),
              'L',
            ) +
            'Z',
          shade(col, 0.2),
        ]);
      }
    } else if (fit === 'dome') {
      const y = -R * 0.42,
        w = R * hat.w + 2,
        h = R * hat.h,
        ry = R * 0.24 * (1 - lean * 2),
        bx = sy * R * 0.1;
      top.push(
        [oval([bx, y], R * hat.brim, max(6, ry)), shade(col, 0.14)],
        [
          `M${f1(-w)} ${f1(y)}C${f1(-w * 0.98)} ${f1(-h * 0.95)} ${f1(-w * 0.62)} ${f1(-h * 1.08)} ${hat.dent ? `${f1(-w * 0.3)} ${f1(-h * 1.08)}Q0 ${f1(-h * 0.94)} ${f1(w * 0.3)} ${f1(-h * 1.08)}C` : `0 ${f1(-h * 1.08)}C`}${f1(w * 0.62)} ${f1(-h * 1.08)} ${f1(w * 0.98)} ${f1(-h * 0.95)} ${f1(w)} ${f1(y)}Q0 ${f1(y + ry * 0.95)} ${f1(-w)} ${f1(y)}Z`,
          col,
        ],
        hat.band && [
          `M${f1(-w * 0.99)} ${f1(y - R * 0.1)}Q0 ${f1(y + ry * 0.95 - R * 0.1)} ${f1(w * 0.99)} ${f1(y - R * 0.1)}`,
          L.c.band,
          { stroke: R * 0.2 },
        ],
        hat.ridge && [
          `M${f1(sy * w * 0.7)} ${f1(-h * 1.02)}Q${f1(sy * w)} ${f1(-h * 0.7)} ${f1(sy * w * 0.96)} ${f1(y + ry * 0.5)}`,
          light(col, 0.3),
          { stroke: R * 0.16 },
        ],
      );
    } else if (fit === 'puff') {
      const y = -R * 0.46,
        w = R * 1.03;
      top.push(
        [
          circle([-w * 0.62, -R * 1.62], R * 0.52) +
            circle([w * 0.62, -R * 1.62], R * 0.52) +
            circle([0, -R * 1.82], R * 0.62) +
            `M${f1(-w)} ${f1(y)}L${f1(-w * 0.95)} ${f1(-R * 1.6)}H${f1(w * 0.95)}L${f1(w)} ${f1(y)}Q0 ${f1(y + R * 0.24)} ${f1(-w)} ${f1(y)}Z`,
          own || '#FFFFFF',
        ],
        [
          `M${f1(-w)} ${f1(y - R * 0.42)}Q0 ${f1(y - R * 0.18)} ${f1(w)} ${f1(y - R * 0.42)}M${f1(-w * 0.4)} ${f1(-R * 1.5)}V${f1(-R * 1.02)}M${f1(w * 0.4)} ${f1(-R * 1.5)}V${f1(-R * 1.02)}`,
          '#C9D0DF',
          { stroke: 4 },
        ],
      );
    } else if (fit === 'crown') {
      const y = -U * 0.72,
        w = R * 0.8,
        g = own || '#F2B63C',
        h = R * 0.62;
      top.push(
        [
          `M${f1(-w)} ${f1(y)}L${f1(-w * 1.12)} ${f1(y - h)}L${f1(-w * 0.5)} ${f1(y - h * 0.5)}L0 ${f1(y - h * 1.25)}L${f1(w * 0.5)} ${f1(y - h * 0.5)}L${f1(w * 1.12)} ${f1(y - h)}L${f1(w)} ${f1(y)}Q0 ${f1(y + R * 0.22)} ${f1(-w)} ${f1(y)}Z`,
          g,
        ],
        [circle([-w * 1.12, y - h], 5) + circle([0, y - h * 1.25], 6) + circle([w * 1.12, y - h], 5), light(g, 0.4)],
        [circle([0, y - h * 0.22], 7), '#E2574C'],
      );
    } else if (fit === 'cone') {
      const y = -U * 0.82,
        w = R * 0.52,
        h = R * 1.35;
      top.push(
        [`M${f1(-w)} ${f1(y)}L0 ${f1(y - h)}L${f1(w)} ${f1(y)}Q0 ${f1(y + R * 0.2)} ${f1(-w)} ${f1(y)}Z`, col],
        [
          `M${f1(-w * 0.75)} ${f1(y - h * 0.22)}L${f1(w * 0.5)} ${f1(y - h * 0.05)}M${f1(-w * 0.45)} ${f1(y - h * 0.55)}L${f1(w * 0.6)} ${f1(y - h * 0.35)}`,
          light(col, 0.7),
          { stroke: 7 },
        ],
        [circle([0, y - h], 11), '#F2B63C'],
      );
    } else if (fit === 'phones') {
      const V = U - R + (st && st.blob ? st.blob * 0.35 : 0),
        e = [-1, 1].map((s) => hp(s * 90, -4, V + 3)),
        x0 = min(e[0][0], e[1][0]) - 2,
        x1 = max(e[0][0], e[1][0]) + 2,
        yt = -(R + V) * 1.5;
      top.push([`M${f1(x0)} -6C${f1(x0 - 4)} ${f1(yt)} ${f1(x1 + 4)} ${f1(yt)} ${f1(x1)} -6`, shade(col, 0.25), { stroke: 9 }]);
      for (const p of e)
        if (p[2] > -R * 0.5)
          top.push(
            [oval([p[0] * 1.02, p[1] + 2], 11 + abs(sy) * 12, 24), col],
            [oval([p[0] * 1.02, p[1] + 2], 5 + abs(sy) * 7, 13), shade(col, 0.25)],
          );
    } else if (fit === 'bow') {
      const p = hp(-38, 56, U - R + 3);
      if (p[2] > -R * 0.6) {
        const k = R * 0.36;
        top.push(
          [
            `M${pt(p)}L${f1(p[0] - k * 1.5)} ${f1(p[1] - k)}Q${f1(p[0] - k * 1.9)} ${f1(p[1])} ${f1(p[0] - k * 1.5)} ${f1(p[1] + k)}ZM${pt(p)}L${f1(p[0] + k * 1.5)} ${f1(p[1] - k)}Q${f1(p[0] + k * 1.9)} ${f1(p[1])} ${f1(p[0] + k * 1.5)} ${f1(p[1] + k)}Z`,
            col,
            { edge: [col, 6] },
          ],
          [circle(p, k * 0.42), shade(col, 0.22)],
        );
      }
    }
  }

  Object.assign(D.parts, { hair });
})();
