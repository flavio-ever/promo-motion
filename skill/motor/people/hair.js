// Hair and hats. The styles are data, in looks.js; here they get volume, locks, curls and shine.
(() => {
  const D = M.people;
  const { clamp, lerp, smooth } = M;
  const { proj, keys } = D;
  const { add, mul, dot } = D.v3;
  const { sin, cos, abs, PI, min, max, hypot, atan2, asin } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, shade, light, circle, oval, rod, open, line } = M.draw2d;
  const { onHead } = D.parts;

  // Locks: lines that follow the hair over the head, from the edge to where it goes (the crown, or the tie of a bun or ponytail), and a
  // band of light that they break. They live on the head in 3D, so they turn with it.
  function locks(r, st, vol, edge, [dark, lit], ids) {
    const R = r.L.B.R,
      sph = (q, la) => [sin(q * rad) * cos(la * rad), sin(la * rad), cos(q * rad) * cos(la * rad)],
      back = (v) => [atan2(v[0], v[2]) / rad, asin(clamp(v[1], -1, 1)) / rad],
      to = st.cloth
        ? sph(180, -10)
        : st.ball
          ? sph(st.ball[0], st.ball[1])
          : st === D.hair.ponytail
            ? sph(180, 34)
            : sph(st.part ? -38 * st.part : 0, st.part ? 72 : 86);
    const path = (q, k0, k1, N = 7) => {
      const a = sph(q, edge(q) - 6),
        w = Math.acos(clamp(dot(a, to), -1, 1)),
        P = [];
      for (let i = 0; i <= N; i++) {
        const k = lerp(k0, k1, i / N),
          v = add(mul(a, sin((1 - k) * w) / sin(w)), mul(to, sin(k * w) / sin(w))),
          [qq, la] = back(v),
          p = onHead(r, qq, la, st.th * 0.75);
        if (p[2] > -R * 0.08) P.push([p[0], p[1] - st.th * 0.35]);
        else if (P.length) break;
      }
      return P.length > 2 ? open(P) : '';
    };
    let dk = '',
      lt = '',
      sh = '';
    const tight = st.ball || st.tie,
      O = { clip: ids.hair };
    for (let j = 0; j < 26; j++) {
      const q = -180 + (j * 360) / 26 + (j % 3) * 3,
        l = 0.5 + 0.4 * abs(sin(j * 2.3));
      if (st.cloth && j % 3) continue;
      j % 2 ? (dk += path(q, 0.02, tight ? 0.92 : l)) : 0;
      if (j % 4 === 0 && !st.cloth) dk += path(q + 5, 0.3, 0.86);
      if (j % 3 === 0 && !st.cloth) lt += path(q + 4, 0.12, 0.6);
    }
    if (!st.cloth)
      for (let j = 0; j < 30; j++) {
        const q = -180 + j * 12;
        sh += path(q, 0.42 + 0.05 * sin(j * 2.1), 0.58 + 0.07 * sin(j * 1.7), 4);
      }
    return [
      [dk, dark, { stroke: 2.3, o: 0.5, ...O }],
      [lt, lit, { stroke: 2, o: 0.3, ...O }],
      [sh, lit, { stroke: R * 0.13, o: 0.2, ...O }],
    ];
  }
  function hair(r, w, BK, top, ids) {
    const L = r.L,
      st = L.st,
      R = L.B.R,
      ro = r.roll * rad,
      C = proj(r.C),
      yaw = r.ht * rad,
      cy = cos(yaw),
      sy = sin(yaw),
      hp = (q, l, g = 0) => onHead(r, q, l, g),
      hc = L.hairC,
      hd = shade(hc, 0.34),
      hl = light(hc, 0.3),
      fill = `url(#${ids.shine})`,
      flow = st && st.tie ? fill : `url(#${ids.flow})`,
      hat = L.hat && D.hats[L.hat],
      covers = hat && !'crown cone phones bow'.includes(hat.fit);
    const local = (p) => {
        const x = p[0] - C[0],
          y = p[1] - C[1];
        return [x * cos(ro) + y * sin(ro), -x * sin(ro) + y * cos(ro)];
      },
      wrap = (v) => ((((v - r.ht + 540) % 360) + 360) % 360) - 180;
    if (st && !covers) {
      const th = st.th,
        L1 = [],
        n = 26,
        keysAt = (q) => keys(st.line, abs(q)),
        vol = (a) =>
          th +
          (st.top || 0) * max(0, sin(a)) ** 2 +
          (st.front || 0) * max(0, cos(a - (PI / 2 + 0.5 * cy * (sy < -0.1 ? -1 : 1) - sy * 0.9))) ** 3;
      for (let i = 0; i <= n; i++) {
        const q = wrap(-90 + (180 * i) / n);
        let lat = keys(st.line, abs(q));
        if (st.part && abs(q) < 62) lat += st.part * sin((q + 18) * rad * 2.2) * 9;
        if (st.spikes && abs(q) < 70) lat += i % 3 === 1 ? -9 : i % 3 === 2 ? 3 : 5;
        else if (!st.cloth && !st.blob && !st.soft && !st.tie && !st.ball && abs(q) < 58)
          lat += [2.6, -2.2, 0.6][((i % 3) + 3) % 3] * (abs(q) < 50 ? 1 : 0.5);
        L1.push(hp(q, lat, i === 0 || i === n ? th * 0.4 : 2));
      }
      const an = (p) => atan2(-p[1] / 1.08, p[0]),
        a1 = an(L1[n]),
        a0 = an(L1[0]),
        A0 = a0 < -PI / 2 ? a0 + 2 * PI : a0 < a1 ? PI - a0 : a0,
        arc = [];
      for (let i = 0; i <= 22; i++) {
        const a = lerp(a1, A0, i / 22),
          rr = R + vol(a) * smooth(clamp(min(i, 22 - i) / 3 + 0.35)) + (st.spikes ? (i % 2 ? 5 : -3) : 0);
        arc.push([cos(a) * rr, -sin(a) * rr * 1.06]);
      }
      const cap = open(L1) + open(arc, 'L') + 'Z';
      ids.hairPath.setAttribute('d', cap);
      top.push([cap, fill, st.soft ? { o: 0.88 } : {}]);
      if (!st.blob && !st.soft) top.push(...locks(r, st, vol, keysAt, [hd, hl], ids));
      if (st.blob) {
        let b = '';
        for (let i = 0; i < st.n; i++) {
          const a = lerp(a1 - 0.1, A0 + 0.1, i / (st.n - 1)),
            rr = R + th * 0.55;
          b += circle([cos(a) * rr, -sin(a) * rr * 1.04], st.blob * (0.86 + 0.2 * abs(sin(i * 2.7))));
        }
        for (let i = 1; i < n; i += 3) b += circle([L1[i][0], L1[i][1] - st.blob * 0.35], st.blob * 0.62);
        top.push([b, fill]);
        // curls: small arcs all over it, dark below and light above, each one turned its own way
        let dk = '',
          lt = '';
        for (let j = 0; j < 64; j++) {
          const la = asin(1 - (2 * (j + 0.5)) / 64) / rad,
            q = wrap(j * 137.5);
          if (la < keysAt(q) + 22) continue;
          const p = hp(q, la, th * 0.7);
          if (p[2] < R * 0.12) continue;
          const m = st.blob * (0.34 + 0.12 * sin(j * 3.1)),
            g = j * 2.4,
            z = 0.45 + (0.55 * p[2]) / R,
            A = (o, u, v) => pt([p[0] + cos(g + u) * m * z, p[1] + sin(g + u) * m + o]);
          dk += `M${A(2.4, 0)}A${f1(m)} ${f1(m)} 0 0 1 ${A(2.4, 2.5)}`;
          if (j % 2) lt += `M${A(-1.6, 3.3)}A${f1(m)} ${f1(m)} 0 0 1 ${A(-1.6, 5)}`;
        }
        top.push([dk, hd, { stroke: 2.8, o: 0.55 }], [lt, hl, { stroke: 2.4, o: 0.42 }]);
      }
    }
    ((st && st.strands) || []).forEach(([, , , w0, w1], j) => {
      const N = w.S[j].map(local),
        z = w.z[j],
        m = N.length,
        W = (i) =>
          lerp(w0, st.braid || w0 < 10 ? w1 : w1 * (st.keep > 0.3 ? 0.86 : 0.62), (i / (m - 1)) ** 1.5) *
          (st.tie ? 1 : lerp(0.5, 1, smooth(clamp(i * 0.9)))),
        P = [];
      for (let i = 0; i < m - 1; i++)
        for (let k = 0; k < 4; k++) {
          const u = k / 4,
            a = N[max(0, i - 1)],
            b = N[i],
            e = N[i + 1],
            f = N[min(m - 1, i + 2)],
            h = (x) =>
              0.5 *
              (2 * b[x] +
                (-a[x] + e[x]) * u +
                (2 * a[x] - 5 * b[x] + 4 * e[x] - f[x]) * u * u +
                (-a[x] + 3 * b[x] - 3 * e[x] + f[x]) * u ** 3),
            wv = st.wave ? sin((i + u) * 2.6 + j) * st.wave * min(1, (i + u) / 1.2) : 0;
          P.push([h(0) + wv, h(1), W(i + u)]);
        }
      P.push([...N[m - 1], P[P.length - 1][2] * 0.96]);
      let d = '';
      if (st.braid)
        P.forEach((p, i) => {
          if (i % 2 === 0) d += circle(p, p[2] * (i % 4 ? 0.95 : 1.07));
        });
      else for (let i = 0; i < P.length - 1; i++) d += rod(P[i], P[i + 1], P[i][2], P[i + 1][2]);
      const to = (z > R * 0.12 && !st.tie) || (st.tie && z > -R * 0.25 && cy > -0.2 && st !== D.hair.ponytail) ? top : BK;
      const deep = z < -R * 0.2 && cy > 0.15,
        sd = j % 2;
      to.push([d, deep ? shade(hc, 0.24) : st.braid ? hc : flow]);
      if (!st.braid && P.length > 3) {
        const off = (k) =>
            open(
              P.map((p, i) => {
                const a = P[max(0, i - 1)],
                  b = P[min(P.length - 1, i + 1)],
                  h = hypot(b[0] - a[0], b[1] - a[1]) || 1;
                return [p[0] - ((b[1] - a[1]) / h) * p[2] * k, p[1] + ((b[0] - a[0]) / h) * p[2] * k];
              }).slice(st.tie ? 2 : 4, -1),
            ),
          thin = w0 < 10;
        if (thin)
          to.push([
            P.filter((_, i) => i > 2 && i % 2)
              .map((p) =>
                line([
                  [p[0] - p[2] * 0.6, p[1] - 2.5],
                  [p[0] + p[2] * 0.6, p[1] + 2.5],
                ]),
              )
              .join(''),
            hd,
            { stroke: 2, o: 0.6 },
          ]);
        else
          to.push(
            [off(sd ? 0.5 : -0.35) + off(sd ? -0.1 : 0.72), hd, { stroke: 2.4, o: deep ? 0.35 : 0.42 }],
            !deep && [off(sd ? 0.18 : -0.72), hl, { stroke: 2.6, o: 0.32 }],
          );
      }
      if (st.braid)
        to.push([
          P.filter((_, i) => i % 4 === 2)
            .map((p) =>
              line([
                [p[0] - p[2] * 0.7, p[1] - 4],
                [p[0], p[1] + 3],
                [p[0] + p[2] * 0.7, p[1] - 4],
              ]),
            )
            .join(''),
          hd,
          { stroke: 2.6, o: 0.6 },
        ]);
      if (st.tie && j < 2) to.push([circle(st.braid ? P[P.length - 3] : P[1], (st.braid ? w1 : w0 * 0.62) + 1.5), L.c.tie]);
    });
    if (st && st.ball) {
      const [q, lat, b] = st.ball,
        p = hp(q, covers ? 12 : lat, b * 0.62);
      (p[2] < 0 ? BK : top).push(
        [circle(p, b), fill],
        [
          `M${f1(p[0] - b * 0.7)} ${f1(p[1] + b * 0.25)}Q${f1(p[0] - b * 0.4)} ${f1(p[1] - b * 0.75)} ${f1(p[0] + b * 0.55)} ${f1(p[1] - b * 0.45)}M${f1(p[0] - b * 0.35)} ${f1(p[1] + b * 0.6)}Q${f1(p[0] - b * 0.1)} ${f1(p[1] - b * 0.2)} ${f1(p[0] + b * 0.75)} ${f1(p[1] + b * 0.05)}`,
          hd,
          { stroke: 2.6, o: 0.55 },
        ],
        [
          `M${f1(p[0] - b * 0.5)} ${f1(p[1] - b * 0.1)}Q${f1(p[0] - b * 0.2)} ${f1(p[1] - b * 0.55)} ${f1(p[0] + b * 0.35)} ${f1(p[1] - b * 0.62)}`,
          hl,
          { stroke: 2.6, o: 0.4 },
        ],
      );
    }
    if (!hat) return;
    const col = L.c.hat,
      own = L.colors.hat,
      th = hat.cuff ? 8 : 5,
      fit = hat.fit,
      U = R + (st ? min(st.th + (st.top || 0), 20) : 0);
    if (covers && st) {
      const s = [],
        u = [];
      for (let i = 0; i <= 20; i++) {
        const q = wrap(-90 + 9 * i);
        s.push(hp(q, max(-60, abs(q) < 58 ? 26 : keys(st.line, abs(q))), 2));
        u.push(hp(q, 34, 2));
      }
      top.push([line(s) + 'L' + u.reverse().map(pt).join('L') + 'Z', hc]);
    }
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
