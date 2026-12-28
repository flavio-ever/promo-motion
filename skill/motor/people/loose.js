// Loose hair, short or long. Its outline is drawn by hand for a few angles, like the key poses of a head that turns, and what is
// between them is mixed. The physics of the strands only makes it swing.
(() => {
  const D = M.people;
  const { clamp, lerp, smooth } = M;
  const { sin, cos, abs, min, max, hypot } = Math;
  const rad = Math.PI / 180;
  const { pt, open } = M.draw2d;

  // Each outline: how far to the side, in units of the radius of the head, at each height of LEVELS (0 the root, 1 the tip).
  const NEAR = [0, 0.12, 0.3, 0.5, 0.75, 1],
    HIDDEN = [-90, [-0.2, -0.2, -0.2, -0.2, -0.2, -0.2], [-0.4, -0.4, -0.4, -0.4, -0.4, -0.4], 0.8, 0.7];
  // The side of the hair, by how much it is turned to us: 0 at the edge of a face seen from the front, 90 facing us, 180 at the edge of a
  // head seen from behind. First the edge by the face, then the one at the back, and how low each one ends. The face looks to the right.
  // back: what is behind the head, by how much it is turned: its left edge, its right edge, and how low each one ends.
  // The outer edge is one line with the top of the head: it leaves it, opens slowly and only turns at the tip.
  const BOB = {
      // full by the cheeks, turned in at the jaw; from the side, short and round at the nape, long towards the chin
      levels: NEAR,
      side: [
        HIDDEN,
        [-45, [-0.5, -0.5, -0.5, -0.5, -0.5, -0.5], [-0.84, -0.92, -0.97, -1, -0.99, -0.88], 0.98, 0.93],
        [0, [-0.9, -0.92, -0.93, -0.92, -0.88, -0.8], [-1.14, -1.2, -1.25, -1.29, -1.27, -1.11], 0.98, 0.95],
        [45, [-0.36, -0.44, -0.48, -0.47, -0.4, -0.25], [-1.14, -1.2, -1.25, -1.27, -1.14, -0.9], 1.03, 0.8],
        [90, [0.44, 0.36, 0.32, 0.33, 0.39, 0.5], [-1.14, -1.2, -1.24, -1.24, -1.1, -0.86], 1.04, 0.62],
        [120, [0.9, 0.97, 1, 1.01, 0.99, 0.88], [-0.4, -0.4, -0.4, -0.4, -0.3, -0.2], 1, 0.84],
        [135, [1.02, 1.09, 1.13, 1.16, 1.13, 0.98], [0, 0, 0, 0, 0, 0], 0.98, 0.9],
        [180, [1.14, 1.2, 1.25, 1.29, 1.27, 1.11], [0, 0, 0, 0, 0, 0], 0.94, 0.96],
      ],
      back: [
        [0, [-1.08, -1.14, -1.18, -1.18, -1.1, -0.95], [1.08, 1.14, 1.18, 1.18, 1.1, 0.95], 0.9, 0.9],
        [45, [-0.9, -0.9, -0.88, -0.8, -0.68, -0.5], [0.7, 0.78, 0.8, 0.8, 0.74, 0.6], 0.9, 0.9],
        [90, [-1, -1.04, -1, -0.84, -0.6, -0.4], [0, 0, 0, 0, 0, 0], 0.48, 0.7],
        [135, [-1.14, -1.2, -1.25, -1.29, -1.22, -1.02], [0.8, 0.9, 0.95, 0.98, 0.98, 0.9], 0.84, 0.95],
        [180, [-1.14, -1.2, -1.25, -1.29, -1.27, -1.11], [1.14, 1.2, 1.25, 1.29, 1.27, 1.11], 0.94, 0.94],
      ],
    },
    FLIP = {
      // it opens all the way down, like a bell, and ends in locks that turn out
      levels: NEAR,
      side: [
        HIDDEN,
        [-45, [-0.5, -0.5, -0.5, -0.5, -0.5, -0.5], [-0.84, -0.92, -0.97, -1, -1.04, -1.14], 0.98, 0.93],
        [0, [-0.9, -0.92, -0.93, -0.93, -0.93, -0.88], [-1.14, -1.2, -1.24, -1.3, -1.42, -1.66], 1.02, 0.93],
        [45, [-0.36, -0.44, -0.48, -0.47, -0.42, -0.3], [-1.14, -1.2, -1.25, -1.3, -1.36, -1.56], 1.05, 0.9],
        [90, [0.44, 0.36, 0.32, 0.31, 0.34, 0.44], [-1.14, -1.2, -1.22, -1.23, -1.24, -1.42], 1.05, 0.84],
        [120, [0.9, 0.97, 1, 1.02, 1.08, 1.22], [-0.4, -0.4, -0.4, -0.4, -0.4, -0.4], 0.98, 0.9],
        [135, [1.02, 1.09, 1.13, 1.17, 1.24, 1.4], [0, 0, 0, 0, 0, 0], 0.95, 0.96],
        [180, [1.14, 1.2, 1.24, 1.3, 1.42, 1.66], [0, 0, 0, 0, 0, 0], 0.93, 1],
      ],
      back: [
        [0, [-1.08, -1.14, -1.18, -1.2, -1.24, -1.3], [1.08, 1.14, 1.18, 1.2, 1.24, 1.3], 0.92, 0.92],
        [45, [-0.9, -0.9, -0.9, -0.88, -0.88, -0.9], [0.7, 0.78, 0.82, 0.84, 0.86, 0.9], 0.88, 0.92],
        [90, [-1, -1.04, -1.04, -1, -1, -1.05], [0, 0, 0, 0, 0, 0], 0.8, 0.86],
        [135, [-1.14, -1.2, -1.25, -1.31, -1.4, -1.6], [0.8, 0.9, 0.96, 1, 1.04, 1.1], 0.92, 0.96],
        [180, [-1.14, -1.2, -1.24, -1.3, -1.42, -1.66], [1.14, 1.2, 1.24, 1.3, 1.42, 1.66], 0.93, 0.93],
      ],
    },
    LONG = {
      levels: [0, 0.1, 0.22, 0.35, 0.5, 0.75, 1],
      side: [
        [-90, [-0.2, -0.2, -0.2, -0.2, -0.2, -0.2, -0.2], [-0.4, -0.4, -0.4, -0.4, -0.4, -0.4, -0.4], 1, 1],
        [-45, [-0.4, -0.4, -0.4, -0.45, -0.5, -0.5, -0.6], [-0.78, -0.93, -0.96, -0.98, -1, -1.02, -0.95], 1, 1],
        [0, [-0.9, -0.95, -0.96, -0.92, -0.86, -0.8, -0.9], [-1.17, -1.21, -1.24, -1.3, -1.37, -1.44, -1.32], 1, 0.98],
        [45, [-0.38, -0.46, -0.48, -0.44, -0.4, -0.36, -0.5], [-1.19, -1.23, -1.21, -1.2, -1.26, -1.36, -1.26], 1, 0.98],
        [90, [0.42, 0.33, 0.3, 0.28, 0.24, 0.18, 0], [-1.2, -1.22, -1.15, -1.08, -1.12, -1.24, -1.14], 1, 0.99],
        [120, [0.94, 1.0, 0.98, 0.98, 1, 1, 0.9], [-0.4, -0.4, -0.4, -0.4, -0.4, -0.4, -0.4], 0.99, 1],
        [135, [1.0, 1.06, 1.07, 1.1, 1.15, 1.2, 1.08], [0, 0, 0, 0, 0, 0, 0], 0.98, 1],
        [180, [0.98, 1.2, 1.24, 1.3, 1.37, 1.44, 1.32], [0, 0, 0, 0, 0, 0, 0], 0.98, 1],
      ],
      back: [
        [0, [-1.1, -1.14, -1.18, -1.2, -1.22, -1.2, -1.1], [1.1, 1.14, 1.18, 1.2, 1.22, 1.2, 1.1], 0.96, 0.96],
        [45, [-1.12, -1.18, -1.14, -1.1, -1.12, -1.15, -1.05], [0.7, 0.8, 0.84, 0.85, 0.85, 0.85, 0.75], 0.96, 0.96],
        [90, [-1.16, -1.18, -1.1, -1.02, -1.04, -1.1, -1], [0, 0, 0, 0, 0, 0, 0], 0.96, 0.96],
        [135, [-1.18, -1.22, -1.24, -1.28, -1.32, -1.38, -1.26], [0.8, 0.9, 0.95, 1, 1.05, 1.1, 1], 0.98, 0.98],
        [180, [-0.98, -1.2, -1.24, -1.3, -1.37, -1.44, -1.32], [0.98, 1.2, 1.24, 1.3, 1.37, 1.44, 1.32], 0.98, 0.98],
      ],
    };
  // the outline at any angle, between the two drawn ones around it
  function pose(K, a) {
    let i = 0;
    while (i < K.length - 2 && K[i + 1][0] < a) i++;
    const [A, B] = [K[i], K[i + 1]],
      k = clamp((a - A[0]) / (B[0] - A[0]));
    return [1, 2].map((n) => A[n].map((v, j) => lerp(v, B[n][j], k))).concat([3, 4].map((n) => lerp(A[n], B[n], k)));
  }

  // lines: the strands, already moved, as points in the frame of the head. Goes to BK (behind the head), MD (over the shoulders, under
  // the head) and top.
  function loose(r, st, lines, col, dark, BK, MD, top) {
    const R = r.L.B.R,
      yaw = ((((r.ht + 180) % 360) + 360) % 360) - 180,
      cy = cos(r.ht * rad),
      shape = { bob: BOB, flip: FLIP, long: LONG }[st.shape],
      soft = st.soften ?? 9,
      size = 1 + (st.th - 12) / R, // thicker hair opens a little more
      hat = r.L.hat && D.hats[r.L.hat],
      Y0 = hat && 'cap dome puff'.includes(hat.fit) ? -0.1 : -0.32, // under a hat it starts lower
      N = 16,
      M_ = lines[0].length - 1,
      mean = (n, x) => lines.reduce((s, l) => s + l[n][x], 0) / lines.length,
      // how far the strands swing to the side, and how much they rise, at u of their length
      drift = (u) => {
        const n = u * M_,
          i = min(M_ - 1, Math.floor(n));
        return lerp(mean(i, 0), mean(i + 1, 0), n - i) - mean(0, 0);
      },
      full = st.strands.reduce((s, q) => s + q[2], 0) / st.strands.length,
      up = clamp((mean(M_, 1) - mean(0, 1)) / full, 0.6, 1);

    // one outline: down by one side, the cut, and up by the other. z: 1 or -1 to mirror it
    // a smooth line through the drawn points
    const through = (P, u) => {
        const V = shape.levels,
          m = V.length - 1;
        let i = 0;
        while (i < m - 1 && V[i + 1] < u) i++;
        const slope = (n) => (P[min(m, n + 1)] - P[max(0, n - 1)]) / (V[min(m, n + 1)] - V[max(0, n - 1)]),
          h = V[i + 1] - V[i],
          k = (u - V[i]) / h;
        return (
          P[i] * (2 * k ** 3 - 3 * k * k + 1) +
          slope(i) * h * (k ** 3 - 2 * k * k + k) +
          P[i + 1] * (3 * k * k - 2 * k ** 3) +
          slope(i + 1) * h * (k ** 3 - k * k)
        );
      },
      bend = (a, c, b) =>
        [1, 2, 3, 4, 5, 6].map((i) => {
          const k = i / 6;
          return [0, 1].map((x) => (1 - k) ** 2 * a[x] + 2 * k * (1 - k) * c[x] + k * k * b[x]);
        });
    const skull = (y) => (R + st.th) * Math.sqrt(max(0, 1 - (y / ((R + st.th) * 1.06)) ** 2)); // half the width of the hair of the head at y
    const draw = ([A, B, la, lb], z, fill, list, flickA, flickB, headA = 0, headB = 0, high = false) => {
      // k: which way is out. f: how much its end turns out, in a pointed lock and a smaller one under it. head: how much it starts on the
      // curve of the head, so both are one line
      const edge = (P, len, k, f, head) => {
        const Q = Array.from({ length: N + 1 }, (_, n) => {
          const u = n / N,
            wave = st.wave ? sin(u * 9 + 0.6) * st.wave * min(1, u * 3) : 0;
          const y = lerp(Y0 * R, st.end * len * up * R - soft * 0.5, u),
            x = z * through(P, u) * R * size;
          return [
            (y < 0 && head && !high ? k * max(k * x, lerp(k * x, skull(y), head)) : x) - k * soft * 0.5 + wave + drift(u),
            y,
          ];
        });
        if (head > 0 && !hat) {
          // the curve of the head, as wide as the hair is where they meet
          const q = high ? min(1, (k * Q[0][0]) / (skull(Q[0][1]) - soft * 0.5)) * lerp(0.8, 1, head) : 1;
          for (const y of high ? [-0.45, -0.6, -0.75, -0.88, -0.98] : [-0.45, -0.6, -0.75])
            Q.unshift([k * (skull(y * R) - soft * 0.5 - 1) * q, y * R]);
        }
        const o = (st.flick || 0) * f * R * k;
        if (abs(o) < 1) return Q;
        const g = abs(o),
          [x, y] = Q[Q.length - 1],
          tip = [x + o * 0.45, y - g * 0.12],
          notch = [x - o * 0.3, y + g * 0.24],
          low = [x + o * 0.02, y + g * 0.52];
        return [
          ...Q.slice(0, -1),
          ...bend(Q[Q.length - 2], [x - o * 0.02, y - g * 0.04], tip),
          ...bend(tip, [x + o * 0.05, y + g * 0.16], notch),
          ...bend(notch, [x - o * 0.2, y + g * 0.42], low),
          ...bend(low, [x - o * 0.5, y + g * 0.6], [x - o * 1.3, y + g * 0.42]),
        ];
      };
      const mid = (A[1] + B[1]) / 2,
        a = edge(A, la, z * Math.sign(A[1] - mid), flickA, headA),
        b = edge(B, lb, z * Math.sign(B[1] - mid), flickB, headB).reverse(),
        [e, g] = [a[a.length - 1], b[0]];
      list.push([
        open(a) + `Q${pt([(e[0] + g[0]) / 2, (e[1] + g[1]) / 2 + (st.tip || 0) * 2])} ${pt(g)}` + open(b, 'L') + 'Z',
        fill,
        { edge: [fill, soft] },
      ]);
    };

    const a = abs(yaw),
      z = yaw < 0 ? -1 : 1,
      side = smooth(clamp(sin(a * rad) * 1.4 - 0.2));
    draw(pose(shape.back, a), z, cy > 0 ? dark : col, cy > 0 ? BK : top, 1, lerp(1, 0, side), cy > 0 ? 0 : 1, 0);
    for (const s of [1, -1]) {
      const v = s * yaw;
      if (v <= -88 && v > -180) continue; // hidden by the head
      const f = v <= -180 ? 180 : v;
      draw(
        pose(shape.side, f),
        s,
        col,
        f < -8 ? (st.shape === 'long' ? MD : BK) : top,
        f > 100 ? 1 : 0,
        f > 100 ? 0 : f < -8 ? 0.5 : 1,
        f > 100 ? smooth(clamp((f - 112) / 22)) : 0,
        f > 100 ? 0 : smooth(clamp((f + 42) / 22)),
        f > 100 || f < -8, // over the back of the head, or behind it: it can go up to the crown
      );
    }
  }
  Object.assign(D.parts, { loose });
})();
