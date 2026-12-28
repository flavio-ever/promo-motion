// Where the parts of the body are on the paper: hands, feet, the sides of the trunk and the head.
(() => {
  const D = M.people;
  const { proj } = D;
  const { sin, cos, abs, max, hypot, atan2 } = Math;
  const rad = Math.PI / 180;
  const { f1, pt, circle, rod, curve, line, poly, hull } = M.draw2d;

  const PARTS = [
    'hairB',
    'hairM',
    'arm0',
    'held0',
    'fing0',
    'arm1',
    'held1',
    'fing1',
    'held2',
    'leg0',
    'leg1',
    'pelvis',
    'skirt',
    'torso',
    'head',
    'hairF',
    'bones',
  ];
  const turned = (r, s = 1) => `translate(${pt(proj(r.C))}) rotate(${f1(r.roll)})`;
  // The hand: palm, fingers and thumb in the frame of the forearm. Returns places too, for what it holds.
  function handOf(r, i) {
    const k = r.arm[i],
      B = r.L.B,
      s0 = i ? 1 : -1,
      b = proj(k.mid),
      e = proj(k.end),
      cz = cos(r.th),
      sz = sin(r.th);
    let hd = [e[0] - b[0], e[1] - b[1]],
      hl = hypot(...hd);
    if (hl < 14) {
      hd = [hd[0] + s0 * 0.1, hd[1] + 14];
      hl = hypot(...hd);
    }
    const u = [hd[0] / hl, hd[1] / hl];
    let n = [-u[1], u[0]];
    if (n[0] * (-s0 * max(0.25, abs(cz)) + sz * 0.6) - n[1] * 0.55 < 0) n = [-n[0], -n[1]]; // the thumb looks at the body, and up when the arm is level
    const H = (B.ar[2] / 14.5) * (B.young ? 1 : 1.04),
      lo = (X, Y) => [e[0] + (u[0] * X + n[0] * Y) * H, e[1] + (u[1] * X + n[1] * Y) * H];
    return { u, n, H, lo, e, b, grip: lo(13, 0), angle: atan2(u[1], u[0]) / rad };
  }
  function handShape(h, kind) {
    const { lo, H } = h,
      finger = (q, l, rr, x0 = 16) =>
        rod(
          lo(x0 * cos(q * rad) * 0.9, x0 * sin(q * rad) * 0.9),
          lo((x0 + l) * cos(q * rad), (x0 + l) * sin(q * rad)),
          rr * H,
          rr * 0.88 * H,
        ),
      palm = rod(lo(3, 0), lo(15, 0), 13.5 * H, 13.5 * H);
    if (kind === 'open')
      return (
        palm +
        [-27, -9, 8, 24].map((q, j) => finger(-q * 0.85, [19, 24, 24, 17][j], 5.2)).join('') +
        rod(lo(6, 8), lo(17, 25), 6 * H, 5 * H)
      );
    if (kind === 'fist' || kind === 'grip')
      return rod(lo(4, 0), lo(15, 0), 14 * H, 14.5 * H) + rod(lo(6, 9), lo(18, 12), 6 * H, 5.4 * H);
    if (kind === 'point')
      return (
        rod(lo(4, 0), lo(13, -1), 13.5 * H, 13.5 * H) +
        rod(lo(16, 6), lo(46, 7), 5.8 * H, 5 * H) +
        rod(lo(6, 9), lo(17, 15), 5.8 * H, 5 * H)
      );
    if (kind === 'thumb') return rod(lo(4, 0), lo(14, 0), 14 * H, 14 * H) + rod(lo(8, 8), lo(9, 31), 6.4 * H, 5.8 * H);
    return (
      palm +
      [-8.4, -2.8, 2.8, 8].map((y, j) => rod(lo(13, y), lo([31, 35, 35, 31][j], y * 0.86 + 1), 4.7 * H, 4.1 * H)).join('') +
      rod(lo(4, 8), lo(20, 14.5), 5.6 * H, 4.7 * H)
    );
  }
  // The gaps between the fingers of a hand at rest.
  const gaps = (h) => [-5.4, 0.4, 6].map((y) => line([h.lo(24, y * 0.95 + 0.6), h.lo(33, y * 0.86 + 1)])).join('');
  // A bare foot: from the front it shows the five toes; from the side, heel, arch and big toe. Returns the outline and the gaps.
  function bareFoot(F, i) {
    const { tr, fl, pw, T, sn, dir } = F;
    if (abs(sn) < 0.45) {
      const z = (i ? -1 : 1) * dir,
        t = [0.64, 0.22, -0.14, -0.46, -0.74],
        q = t.map((x, j) => tr(z * x * pw * 1.08, T * (0.92 - 0.035 * j * j * 0.6)));
      return [
        curve([
          tr(-pw * 0.56, -T * 0.5),
          tr(pw * 0.56, -T * 0.5),
          tr(pw * 0.72, T * 0.25),
          tr(pw * 1.02, T * 0.78),
          tr(pw * 0.6, T * 1.02),
          tr(-pw * 0.6, T * 1.02),
          tr(-pw * 1.02, T * 0.78),
          tr(-pw * 0.72, T * 0.25),
        ]),
        [0, 1, 2, 3]
          .map((j) => {
            const x = ((t[j] + t[j + 1]) / 2) * pw * 1.08 * z + (j ? 0 : -z * pw * 0.03);
            return line([tr(x, T * 0.86), tr(x, T * 1.04)]);
          })
          .join(''),
        q.map((p, j) => circle(p, T * [0.32, 0.23, 0.22, 0.2, 0.18][j])).join(''),
      ];
    }
    return [
      curve([
        tr(-pw * 0.62, -T * 0.5),
        tr(pw * 0.5, -T * 0.5),
        tr(pw * 0.95, -T * 0.02),
        tr(fl * 0.72, T * 0.4),
        tr(fl * 0.98, T * 0.56),
        tr(fl * 1.04, T * 0.84),
        tr(fl * 0.86, T * 1.04),
        tr(fl * 0.45, T * 1.0),
        tr(pw * 0.2, T * 0.93),
        tr(-pw * 0.5, T * 1.04),
        tr(-pw * 1.02, T * 0.8),
        tr(-pw * 0.86, T * 0.2),
      ]),
      line([tr(fl * 0.8, T * 0.66), tr(fl * 0.86, T * 0.86)]),
    ];
  }
  function footOf(r, i, ph = 1) {
    const L = r.L,
      B = L.B,
      e = proj(r.leg[i].end),
      q = r.foot[i].turn * rad,
      sn = sin(q),
      dir = Math.sign(sn) || 1,
      pitch = r.foot[i].pitch * dir * max(abs(sn), 0.25),
      tip = r.P.lie ? r.P.lie * 88 * rad * abs(cos(r.th)) : 0,
      g = pitch + tip,
      fl = B.R * (0.44 + 0.72 * abs(sn)),
      pw = B.R * (0.36 + 0.08 * abs(cos(q)));
    return {
      e,
      sn,
      dir,
      fl,
      pw,
      T: L.ankle * 0.9,
      tr: (X, Y) => {
        X *= dir;
        return [
          e[0] + X * cos(g) - Y * sin(g),
          e[1] + L.ankle * 0.12 + X * sin(g) + Y * cos(g) + max(0, cos(q)) * 5 * (1 - abs(sn)),
        ];
      },
    };
  }
  // Outline of the trunk: a point on its left (-1) or right (1) side at height k.
  const sides = (r) => {
    const B = r.L.B,
      cz = cos(r.th),
      sz = sin(r.th),
      u = [r.u2[1], r.u2[0]];
    return {
      u,
      lev(k, sd, ext = 0) {
        const hw = hypot(r.W(k) * cz, r.Dp(k) * sz) + ext,
          q = proj(r.spine(k)),
          front =
            sd * sz > 0
              ? (k > 0.5 && k < 0.85 ? B.bust * 0.7 : 0) * abs(sz) + (k > 0.2 && k < 0.6 ? B.belly * 0.5 * abs(sz) : 0)
              : 0;
        return [q[0] + sd * (hw + front) * u[0], q[1] + sd * (hw + front) * u[1]];
      },
      on(k, q, e = 0) {
        const p = proj(r.spine(k)),
          X = sin(q * rad) * r.W(k) * cz + cos(q * rad) * r.Dp(k) * sz;
        return [p[0] + (X + e) * u[0], p[1] + (X + e) * u[1], cos(q * rad + r.th)];
      },
    };
  };
  // The head is made of volumes, in units of its radius, y up and z to the front: the round skull, the cheeks, the corners of the jaw and the chin.
  // Its outline is the skin pulled over them from where it is seen, so front, three quarters and side come from the same head.
  const volumes = (B) => {
    const w = B.jaw,
      ch = B.chin,
      rc = 0.36 + 0.12 * w,
      rj = 0.32;
    return [
      ...[-1, 1].map((s) => [s * 0.42, -0.42, 0.24, 0.52]), // cheeks
      ...[-1, 1].map((s) => [s * (0.24 + 0.4 * w), -(ch - rj - 0.3 + 0.12 * w), 0.05, rj]),
      ...[-1, 1].map((s) => [s * 0.22 * w, -(ch - rc), 0.56, rc]),
    ];
  };
  // a point of the face in those units, turned and nodded with the head
  const faceAt = (r, x, y, z) => {
    const R = r.L.B.R,
      n = r.nod * rad,
      a = r.ht * rad,
      z1 = z * cos(n) + y * sin(n);
    return [(x * cos(a) + z1 * sin(a)) * R, -(y * cos(n) - z * sin(n)) * R, (z1 * cos(a) - x * sin(a)) * R];
  };
  const skull = (r, g = 0) => {
    const B = r.L.B,
      R = B.R + g,
      V = volumes(B),
      balls = V.map(([x, y, z, q]) => {
        const p = faceAt(r, x, y, z);
        return [p[0], p[1], q * B.R + g];
      }),
      [c1, c2] = balls.slice(-2);
    return { R, cx: (c1[0] + c2[0]) / 2, J: max(c1[1], c2[1]) + c1[2], d: poly(hull([[0, 0, R, R * 1.08], ...balls])) };
  };
  // how far to the front the face is at a height, which is also its edge when seen from the side
  const fronts = new WeakMap();
  const front = (B, y) => {
    let F = fronts.get(B);
    if (!F) {
      const P = hull([[0, 0, 1, 1.08], ...volumes(B).map(([, y, z, q]) => [z, -y, q])]).filter((p) => p[0] > 0);
      F = P.map((p) => [-p[1], p[0]]).sort((a, b) => a[0] - b[0]);
      fronts.set(B, F);
    }
    return D.keys(F, y);
  };
  // a point on the head in the head's own frame, which turns and tilts as a whole
  const onHead = (r, q, lat, g = 0) => {
    const a = (q + r.ht) * rad,
      b = (lat - r.nod * cos(q * rad)) * rad,
      R = r.L.B.R;
    return [sin(a) * cos(b) * (R + g), -sin(b) * (R * 1.08 + g), cos(a) * cos(b) * (R + g)];
  };
  const heart = (c, k) =>
      `M${f1(c[0])} ${f1(c[1] + k)}C${f1(c[0] - k * 1.7)} ${f1(c[1] - k * 0.2)} ${f1(c[0] - k * 0.8)} ${f1(c[1] - k * 1.3)} ${f1(c[0])} ${f1(c[1] - k * 0.45)}C${f1(c[0] + k * 0.8)} ${f1(c[1] - k * 1.3)} ${f1(c[0] + k * 1.7)} ${f1(c[1] - k * 0.2)} ${f1(c[0])} ${f1(c[1] + k)}Z`,
    drop = (c, k) =>
      `M${f1(c[0])} ${f1(c[1] - k * 1.5)}C${f1(c[0] + k * 0.5)} ${f1(c[1] - k * 0.6)} ${f1(c[0] + k)} ${f1(c[1] - k * 0.2)} ${f1(c[0] + k)} ${f1(c[1] + k * 0.25)}a${f1(k)} ${f1(k)} 0 1 1 ${f1(-2 * k)} 0C${f1(c[0] - k)} ${f1(c[1] - k * 0.2)} ${f1(c[0] - k * 0.5)} ${f1(c[1] - k * 0.6)} ${f1(c[0])} ${f1(c[1] - k * 1.5)}Z`;

  Object.assign(D.parts, {
    PARTS,
    turned,
    handOf,
    handShape,
    gaps,
    bareFoot,
    footOf,
    sides,
    skull,
    faceAt,
    front,
    onHead,
    heart,
    drop,
  });
})();
