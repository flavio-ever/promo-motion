// The skeleton, its limits and everything it touches. Bones live in 3D (x right, y up, z to the viewer) and keep their length; only the
// drawing is flat, so turning, foreshortening and what goes in front come out right by themselves. No DOM here: it also runs in Node.
Object.assign(
  M.people,
  (() => {
    const { clamp, inv, lerp, smooth } = M,
      { sin, cos, sqrt, abs, PI, min, max, hypot } = Math,
      rad = PI / 180,
      D = M.people;
    const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
      sub = (a, b) => add(a, b, -1),
      mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      len = (a) => sqrt(dot(a, a)),
      unit = (a) => mul(a, 1 / (len(a) || 1)),
      mix3 = (a, b, k) => add(a, sub(b, a), k);
    const keys = (K, x) => {
      if (x <= K[0][0]) return K[0][1];
      for (let i = 1; i < K.length; i++)
        if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth((x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
      return K[K.length - 1][1];
    };
    const roll2 = (v, a) => [v[0] * cos(a) + v[1] * sin(a), -v[0] * sin(a) + v[1] * cos(a), v[2]]; // leans to the right by a
    // How far a living body goes. Asked for more, it stops here.
    const LIMIT = {
      lean: [-40, 40],
      bow: [-22, 82],
      tilt: [-32, 32],
      nod: [-32, 38],
      headTurn: [-78, 78],
      crouch: [0, 1.75],
      talk: [0, 1],
      lookX: [-1, 1],
      lookY: [-1, 1],
      sit: [0, 1],
      kneel: [0, 1],
      lie: [-1, 1],
    };
    const pick = (kind, name) => {
      if (typeof name !== 'string') return name;
      const v = D[kind][name];
      if (v === undefined) throw Error(`people: no "${name}" in ${kind}. There is: ${Object.keys(D[kind]).join(', ')}`);
      return v;
    };

    // A style may bring its own few colours for people (--people-skin, --people-hair, --people-cloth, as #rrggbb with spaces): each colour
    // becomes the closest one there, and each tone of skin always the same one.
    const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
      dye = (kind, c, tone) => {
        const P = (M.token ? M.token('people-' + kind, '') : '').split(/\s+/).filter(Boolean);
        if (!P.length || !/^#[0-9a-f]{6}$/i.test(c)) return c;
        if (tone) return P[(Math.round(tone) - 1) % P.length];
        const far = (p) => rgb(p).reduce((s, v, i) => s + (v - rgb(c)[i]) ** 2, 0);
        return P.reduce((a, b) => (far(b) < far(a) ? b : a));
      };
    D.dye = dye;

    // Young bodies always wear at least a tank top and shorts, and a woman's bare top is a plain one.
    function build(look) {
      const L = { ...D.look, ...look };
      if (L.top === 'bare' && L.body === 'woman') L.top = 'crop';
      if (pick('body', L.body).young) {
        if (L.top === 'bare' || L.top === 'crop') L.top = 'tank';
        if (L.bottom === 'briefs') L.bottom = 'shorts';
      }
      L.colors = { ...D.look.colors, ...look.colors };
      const b = pick('body', L.body),
        B = { ...b },
        g = 1 + L.build * 0.5,
        h = 1 + L.build * 0.22;
      for (const k of ['waist', 'wd', 'hip', 'hd']) B[k] *= g;
      for (const k of ['sh', 'chest']) B[k] *= 1 + L.build * 0.17;
      B.ar = B.ar.map((x) => x * h);
      B.lr = B.lr.map((x) => x * h);
      B.belly = max(0, L.build) * 26;
      B.chin = b.young ? 1.1 : 1.22;
      if (L.head) {
        const h = pick('heads', L.head);
        B.jaw = h.jaw;
        B.chin = h.chin - (b.young ? 0.1 : 0);
      }
      const top = pick('tops', L.top),
        bottom = pick('bottoms', L.bottom);
      pick('hair', L.hair);
      if (L.hat) pick('hats', L.hat);
      return {
        ...L,
        B,
        c: Object.fromEntries(Object.entries({ ...D.colors, ...L.colors }).map(([k, v]) => [k, dye('cloth', v)])),
        Top: top,
        Bottom: bottom,
        skinC:
          typeof L.skin === 'string' ? dye('skin', L.skin) : dye('skin', D.skin[clamp(Math.round(L.skin), 1, 8) - 1], L.skin),
        hairC: dye('hair', D.hairColor[L.hairColor] || L.hairColor),
        st: D.hair[L.hair],
        ankle: b.young ? 17 : 21,
        H: B.torso + B.leg[0] + B.leg[1] + 21 + B.neck + B.R * 2.3,
      };
    }

    // Two bones of fixed length from a towards c; the joint opens to the side of `pole`, never backwards. Out of reach, the end stops there.
    function ik(a, c, l1, l2, pole) {
      const v = sub(c, a);
      let d = len(v) || 1e-6;
      const u = mul(v, 1 / d);
      d = clamp(d, abs(l1 - l2) + l1 * 0.12, (l1 + l2) * 0.998);
      const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
        h = sqrt(max(0, l1 * l1 - x * x));
      let p = add(pole, u, -dot(pole, u));
      if (len(p) < 1e-4) p = [0, 0, 1];
      p = unit(p);
      return { mid: add(add(a, u, x), p, h), end: add(a, u, d) };
    }

    // The body in one moment. P comes from the timeline: numbers, feet and arms.
    function solve(L, P) {
      const B = L.B,
        th = P.turn * rad,
        F0 = [sin(th), 0, cos(th)],
        X0 = [cos(th), 0, -sin(th)],
        legL = B.leg[0] + B.leg[1],
        r = { L, P, th, notes: [] },
        fall = P.lie * 88 * rad,
        k0 = abs(P.lie);
      const flat = (s, f) => add(mul(X0, s), F0, f);
      // feet first, then the hip: as high as the planted leg allows
      const st = B.hip * 0.62 + 4;
      r.foot = [0, 1].map((i) => {
        const s = i ? 1 : -1,
          q = P.feet[i],
          kn = P.kneel * (i ? 0.42 : -0.36) * legL,
          a = (q.pitch || 0) + (i ? 0 : P.kneel * 1.1) - k0 * 1.15;
        return {
          at: add(add(flat(s * st * (1 - 0.35 * k0), kn), [q.x, q.y + L.ankle + max(0, a) * B.R * 0.46 * (i ? 1 : 1), 0]), [
            0,
            k0 * B.hd * 0.3,
            0,
          ]),
          pitch: a,
          turn: P.turn + s * 13 * (1 - 0.6 * abs(sin(th))),
          ground: q.on !== false,
        };
      });
      let H = [P.hip[0], P.base + P.air + L.ankle + legL * 0.985 - P.crouch * legL * 0.36, 0];
      if (P.kneel) H[1] = lerp(H[1], P.base + B.leg[0] * 0.96 + B.lr[1], P.kneel);
      if (P.sit) H = mix3(H, add([P.hip[0], P.base + P.seat + B.lr[0] * 0.8, 0], F0, -B.leg[0] * 0.82), P.sit);
      const J0 = (s) => roll2(flat(s * B.hip * 0.52, 0), fall);
      if (k0)
        H = mix3(
          H,
          add(
            [(r.foot[0].at[0] + r.foot[1].at[0]) / 2, 0, 0],
            [sin(fall) * legL * 0.985, max(P.base + B.hd * 0.95, P.base + L.ankle + cos(fall) * legL * 0.985), 0],
          ),
          min(1, k0 * 6),
        );
      else if (!P.sit)
        r.foot.forEach((f, i) => {
          if (!f.ground) return;
          const j = add(H, J0(i ? 1 : -1)),
            dx = j[0] - f.at[0],
            dz = j[2] - f.at[2],
            m = sqrt(max(1, (legL * 0.997) ** 2 - dx * dx - dz * dz)) + f.at[1];
          if (H[1] > m) H = [H[0], m, H[2]];
        });
      H = add(H, [0, P.breath * 0.6, 0]);
      r.H = H;
      r.hipJ = [add(H, J0(-1)), add(H, J0(1))];
      const legPole = roll2(F0, fall);
      r.leg = r.foot.map((f, i) => {
        const k = ik(
          r.hipJ[i],
          f.at,
          ...B.leg,
          add(add(legPole, [0, 0.05, 0]), X0, (i ? 1 : -1) * (0.16 + min(1, P.crouch) * 0.3 + P.sit * 0.12)),
        );
        f.at = k.end;
        return k;
      });
      // trunk: leans in the plane of the screen (lean) and bends forward (bow)
      const la = P.lean * rad + fall,
        bo = P.bow * rad,
        U = roll2([0, 1, 0], la),
        Fl = roll2(F0, la),
        X = roll2(X0, la),
        up = add(mul(U, cos(bo)), Fl, sin(bo)),
        F = add(mul(Fl, cos(bo)), U, -sin(bo));
      Object.assign(r, { F, X, up });
      const h2 = hypot(up[0], up[1]);
      r.u2 = h2 > 0.12 ? [up[0] / h2, up[1] / h2] : [sin(la), cos(la)];
      const world = (s, u, f) => add(add(mul(X, s), F, f), up, u);
      r.world = world;
      const T = B.torso * (1 + P.breath * 0.0016);
      r.spine = (k) => add(H, up, T * k);
      const thigh = B.hip * 0.52 + B.lr[0],
        W = (k) =>
          keys(
            [
              [-0.2, thigh],
              [-0.02, thigh * 0.985],
              [0.13, B.hip * 0.98],
              [0.4, B.waist],
              [0.72, B.sh * 0.88],
              [0.87, B.sh * 0.99],
              [0.955, B.sh * 0.7],
              [1.03, B.nr * 1.2],
            ],
            k,
          ),
        Dp = (k) =>
          keys(
            [
              [-0.2, B.lr[0] * 1.08],
              [-0.03, B.hd * 0.96],
              [0.1, B.hd],
              [0.4, B.wd + B.belly * 0.8],
              [0.7, B.chest + B.bust * 0.55],
              [0.92, B.chest * 0.72],
              [1.03, B.nr * 1.1],
            ],
            k,
          );
      r.W = W;
      r.Dp = Dp;
      // a point on the surface of the trunk: height 0 hip … 1 neck, angle 0 front … 90 side, distance from the cloth
      r.on = (k, q, g = 0) => {
        const a = q * rad;
        return add(r.spine(k), world(sin(a) * (W(k) + g), 0, cos(a) * (Dp(k) + g)));
      };
      r.roll = P.tilt + P.lean * 0.55 + fall / rad;
      r.ht = P.turn + P.headTurn;
      r.nod = P.nod + P.bow * 0.42;
      r.N = r.spine(1);
      const hu = unit(add(mix3(up, roll2([0, 1, 0], r.roll * rad), 0.45), [sin(P.tilt * rad) * 0.5, 0, 0]));
      r.C = add(add(r.N, hu, B.neck + B.R * 1.12), F, B.R * 0.1 + sin(r.nod * rad) * B.R * 0.3);
      r.face = (q, lat, g = 0) => {
        const a = (q + r.ht) * rad,
          b = (lat - r.nod * cos(q * rad)) * rad;
        return add(
          r.C,
          roll2([sin(a) * cos(b) * (B.R + g), sin(b) * (B.R * 1.1 + g), cos(a) * cos(b) * (B.R + g)], r.roll * rad),
        );
      };
      r.shoulder = [-1, 1].map((s) => add(r.spine(0.825), world(s * (B.sh - B.ar[0] * 0.62), P.breath * 0.7, 0)));
      const AL = B.arm[0] + B.arm[1];
      r.arm = [P.a, P.b].map((A, i) => {
        const s = i ? 1 : -1,
          sh = r.shoulder[i];
        let v = null,
          pole = null,
          asked = null;
        for (const { g, k } of A) {
          const G = pick('hands', g);
          let p,
            q = G.pole || [0.7, -1, -0.3];
          asked = null;
          if (G.to) {
            const w = typeof G.to === 'function' ? G.to(P.t) : G.to;
            p = sub([(w[0] - P.px) / P.s, (P.y0 - w[1]) / P.s, w[2] ?? 50], sh);
            p = mul(p, max(0.1, 1 - 12 / (len(p) || 1)));
            asked = p;
          } else if (G.point) p = sub(G.point(r, s, P), sh);
          else {
            const w = G.swing ? sin(P.t * (G.rate || 11) + i * (G.alt ? PI : 0)) * G.swing : 0;
            p = world(s * (G.at[0] + w) * AL, G.at[1] * AL - abs(w) * AL * 0.2, G.at[2] * AL);
            if (G.gait) {
              const z = P.stride[i];
              p = add(add(p, F, z * AL * G.gait), up, max(0, z) * AL * G.gait * (G.pump || 0.12));
            }
          }
          q = world(s * q[0], q[1], q[2]);
          if (!v) {
            v = p;
            pole = q;
          } else {
            const a = len(v),
              b = len(p),
              m = mix3(unit(v), unit(p), k);
            v = mul(len(m) < 0.2 ? unit(add(m, world(s, 0, 0.6))) : unit(m), lerp(a, b, k));
            pole = mix3(pole, q, k);
          }
        }
        v = add(v, P.fling[i]);
        const hand = A.reduce((h, { g, k }) => (k > 0.45 ? pick('hands', g).hand || h : h), 'relax');
        if (asked && A[A.length - 1].k > 0.95 && len(asked) > AL * 1.06)
          r.notes.push(
            `${i ? 'b' : 'a'}: the hand stops ${Math.round((len(asked) - AL) * P.s)}px before the target; come closer`,
          );
        // contact: hand, forearm and elbow are pushed out of trunk, head, thighs, floor, ceiling and walls, and the bones keep their length
        let c = add(sh, v),
          R0 = ik(sh, c, ...B.arm, pole);
        for (let n = 0; n < 7; n++) {
          c = clear(r, c, B.ar[2] * 0.9, 1);
          R0 = ik(sh, c, ...B.arm, pole);
          const m0 = mix3(R0.mid, R0.end, 0.55),
            de = sub(clear(r, R0.mid, B.ar[1] * 0.55, 0), R0.mid),
            dm = sub(clear(r, m0, B.ar[2] * 0.8, 1), m0),
            z = len(de) + len(dm);
          if (z < 0.4) break;
          pole = add(unit(pole), unit(add(de, dm)), min(1.2, z / 26));
          c = add(R0.end, dm, 1.1);
        }
        const left = len(sub(clear(r, R0.end, B.ar[2] * 0.5, 1), R0.end));
        if (left > 9)
          r.notes.push(`${i ? 'b' : 'a'}: the hand is ${Math.round(left * P.s)}px inside the body; choose another pose`);
        return { ...R0, a: sh, hand };
      });
      return r;
    }

    // Pushes a point (with a radius g around it) out of the trunk, an ellipse at each height; the head, a ball; the thighs of who is
    // sitting, rods; and the limits of the place.
    function clear(r, p, g, front) {
      const B = r.L.B,
        P = r.P;
      let q = p;
      const k = dot(sub(q, r.H), r.up) / B.torso;
      if (k > -0.22 && k < 0.98) {
        const c = r.spine(k),
          d = sub(q, c),
          x = dot(d, r.X),
          z = dot(d, r.F),
          a = r.W(k) + g - (k > 0.76 ? B.sh * 0.36 : 4),
          b = r.Dp(k) + g,
          m = hypot(x / a, z / b);
        if (m < 1) {
          const zz = front && z > -b * 0.35 ? max(z, b * 0.28) : z,
            m2 = hypot(x / a, zz / b) || 1e-3;
          q = add(add(add(q, r.X, -x + x / m2), r.F, -z + zz / m2), [0, 0, 0]);
        }
      }
      const h = sub(q, r.C),
        R = B.R * 1.04 + g;
      if (len(h) < R) q = add(r.C, unit(front ? add(h, r.F, B.R * 0.3) : h), R);
      if (P.sit > 0.3)
        for (const j of [0, 1]) {
          const a = r.hipJ[j],
            v = sub(r.leg[j].mid, a),
            t = clamp(dot(sub(q, a), v) / dot(v, v)),
            c = add(a, v, t),
            w = sub(q, c),
            R2 = lerp(B.lr[0], B.lr[1], t) + g;
          if (len(w) < R2) q = add(c, unit(add(w, [0, R2 * 0.8, 0])), R2);
        }
      q = [P.xl != null ? max(q[0], P.xl + g) : q[0], max(q[1], P.base + g), q[2]];
      if (P.xr != null) q[0] = min(q[0], P.xr - g);
      if (P.top != null) q[1] = min(q[1], P.top - g);
      return q;
    }

    /* ---------- the place: floor, ceiling, walls and solid things ---------- */
    // Everything in stage pixels. solids: [{x,y,w,h}], stairs, a stage, a low wall: people step on what is low and stop at what is high.
    function place({ floor = 1300, ceiling = null, left = null, right = null, solids = [] } = {}) {
      return {
        floor,
        ceiling,
        left,
        right,
        solids,
        // the height of what is under x for someone at height y who can climb `up` pixels
        ground(x, y = floor, up = 0, base = floor) {
          let g = base;
          for (const b of solids) if (x >= b.x && x <= b.x + b.w && b.y < g && b.y >= y - up) g = b.y;
          return g;
        },
        // walking from a to b: where it has to stop
        reach(a, b, y, up, m, skip = () => false, base = floor) {
          let g = y,
            dir = Math.sign(b - a);
          const l = left != null ? left + m : -1e9,
            r = right != null ? right - m : 1e9;
          b = clamp(b, min(l, a), max(r, a));
          for (let x = a; (b - x) * dir > 0; x += 6 * dir) {
            if (skip(x)) continue;
            const wall = solids.find((q) => x + m * dir >= q.x && x + m * dir <= q.x + q.w && q.y < g - up && q.y + q.h > g - 60);
            if (wall) return { x, wall };
            g = this.ground(x, g, up, base);
          }
          return { x: b, wall: null };
        },
      };
    }
    // Something thrown or dropped: gravity, floor, walls, ceiling, and people, who feel the blow. Step by step from t0, so any t gives the same.
    function fly({
      t: t0,
      x,
      y,
      vx = 0,
      vy = 0,
      r = 34,
      bounce = 0.55,
      g = 2600,
      roll = true,
      angle = 0,
      rest = 0,
      on = [],
      place: W,
      base,
      until = 7,
    }) {
      const h = 1 / 120,
        path = [[x, y, angle]],
        hits = [],
        cool = new Map();
      let q = [x, y],
        v = [vx, vy],
        an = angle;
      W = W || place({ floor: base ?? 1300 });
      const fl = base ?? W.floor;
      for (let i = 1; i <= until / h; i++) {
        const t = t0 + i * h,
          py = q[1];
        v[1] += g * h;
        q = [q[0] + v[0] * h, q[1] + v[1] * h];
        const G = W.ground(q[0], py + r, 3, fl);
        let ground = false;
        if (q[1] > G - r) {
          q[1] = G - r;
          ground = true;
          if (v[1] > 0) v[1] *= -bounce;
          if (abs(v[1]) < 90) v[1] = 0;
          v[0] *= roll ? 0.994 : 0.9;
        }
        for (const b of W.solids) {
          if (q[1] > b.y + 4 && q[1] < b.y + b.h) {
            if (v[0] > 0 && q[0] + r > b.x && q[0] < b.x + b.w / 2) {
              q[0] = b.x - r;
              v[0] *= -bounce;
            } else if (v[0] < 0 && q[0] - r < b.x + b.w && q[0] > b.x + b.w / 2) {
              q[0] = b.x + b.w + r;
              v[0] *= -bounce;
            }
          }
        }
        if (W.left != null && q[0] < W.left + r) {
          q[0] = W.left + r;
          v[0] = abs(v[0]) * bounce;
        }
        if (W.right != null && q[0] > W.right - r) {
          q[0] = W.right - r;
          v[0] = -abs(v[0]) * bounce;
        }
        if (W.ceiling != null && q[1] < W.ceiling + r) {
          q[1] = W.ceiling + r;
          v[1] = abs(v[1]) * bounce;
        }
        for (const p of on) {
          if ((cool.get(p) || -9) > t - 0.35) continue;
          const R = p.pose(t),
            s = R.P.s,
            B = p.L.B;
          for (const [n, c, rr] of [
            ['head', R.C, B.R],
            ['chest', R.spine(0.72), B.chest + B.sh * 0.25],
            ['chest', R.spine(0.35), B.waist],
            ['hip', R.H, B.hip],
          ]) {
            const cx = R.P.px + c[0] * s,
              cy = p.y - c[1] * s,
              dx = q[0] - cx,
              dy = q[1] - cy,
              d = hypot(dx, dy),
              m = rr * s + r;
            if (d < m) {
              const nx = dx / d,
                ny = dy / d,
                vn = v[0] * nx + v[1] * ny;
              if (vn < 0) {
                const f = clamp(-vn / 1500, 0.15, 1.3);
                hits.push({ t, who: p, on: n, force: f });
                p.hit(t, f, nx < 0 ? -1 : 1, n);
                v = [v[0] - 1.55 * vn * nx, v[1] - 1.55 * vn * ny];
                q = [cx + nx * m, cy + ny * m];
                cool.set(p, t);
              }
              break;
            }
          }
        }
        if (roll) an += (v[0] * h) / r / rad;
        else if (ground) an = lerp(an, rest + 360 * Math.round((an - rest) / 360), 0.12);
        else an += (v[0] * 0.25 + 40 * Math.sign(v[0] || 1)) * h;
        path.push([...q, an]);
      }
      return {
        hits,
        path,
        at(t) {
          const k = clamp((t - t0) / h, 0, path.length - 1),
            i = Math.floor(k),
            a = path[i],
            b = path[min(i + 1, path.length - 1)],
            f = k - i;
          return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), angle: lerp(a[2], b[2], f) };
        },
      };
    }

    /* ---------- weight: hair and cloth ---------- */
    const proj = (p) => [p[0], -p[1] + p[2] * 0.09, p[2]]; // straight view, a little from above
    function headPt(r, q, lat, g = 0) {
      const a = (q + r.ht) * rad,
        b = (lat - r.nod * cos(q * rad)) * rad,
        R = r.L.B.R,
        ro = r.roll * rad,
        x = sin(a) * cos(b) * (R + g),
        y = -sin(b) * (R * 1.08 + g),
        C = proj(r.C);
      return [C[0] + x * cos(ro) - y * sin(ro), C[1] + x * sin(ro) + y * cos(ro), cos(a) * cos(b) * (R + g)];
    }
    const HANG = 1.1,
      STEP = 1 / 60,
      NODE = 5;
    // From rest a moment before t, step by step, up to t: the same answer whatever frame was asked before.
    function swing(L, at, t) {
      const st = L.st,
        Q = (st && st.strands) || [],
        n = Math.ceil(HANG / STEP);
      let X = null,
        V,
        hem = null,
        hv = 0,
        last = null;
      for (let i = 0; i <= n; i++) {
        const r = at(t - (n - i) * STEP),
          R = L.B.R,
          px = r.P.px / r.P.s,
          sy = sin(r.th),
          back = -Math.sign(sy) || 0,
          side = smooth(clamp(abs(sy) * 1.6 - 0.5)) * (1 - min(1, abs(r.P.lie) * 2)),
          hold = (st && st.keep) || 0.1,
          ro = r.roll * rad;
        const C = proj(r.C),
          root = Q.map(([q, lat]) => {
            const p = headPt(r, q, lat, st.tie ? st.th * 0.35 : st.locs ? 1 : -3);
            return [p[0] + px, p[1], p[2]];
          });
        if (last != null && abs(px - last) > 60) {
          X.forEach((c) =>
            c.forEach((p) => {
              p[0] += px - last;
            }),
          );
          hem += px - last;
        }
        last = px; // it appeared somewhere else
        if (!X) {
          X = Q.map(([, , l], j) => Array.from({ length: NODE }, (_, m) => [root[j][0], root[j][1] + (l * m) / (NODE - 1)]));
          V = X.map((c) => c.map(() => [0, 0]));
          hem = px + r.H[0];
        }
        Q.forEach(([q, lat, l], j) => {
          const c = X[j],
            v = V[j],
            seg = l / (NODE - 1),
            // what grows on the near side falls straight, over the shoulder; the rest goes around the head and the back
            free = 1 - smooth(clamp((abs(root[j][2]) / R - 0.2) / 0.4)),
            turn = st.end ? 0 : side * (st.tie || root[j][2] > 0 ? free : 1); // the outline of loose hair already goes around
          c[0] = root[j].slice(0, 2);
          for (let m = 1; m < NODE; m++) {
            const p = c[m],
              w = v[m],
              o = [p[0], p[1]],
              rx = c[0][0] + (root[j][0] - (C[0] + px)) * (st.spread ?? 0.1) * m,
              ry = c[0][1] + seg * m,
              k = hold * 260;
            w[0] += ((rx - p[0]) * k - w[0] * 8.5) * STEP;
            w[1] += ((ry - p[1]) * k * 0.5 + 2600 - w[1] * 8.5) * STEP;
            p[0] += w[0] * STEP;
            p[1] += w[1] * STEP;
            const fix = () => {
              const dx = p[0] - c[m - 1][0],
                dy = p[1] - c[m - 1][1],
                d = hypot(dx, dy) || 1;
              p[0] = c[m - 1][0] + (dx / d) * seg;
              p[1] = c[m - 1][1] + (dy / d) * seg;
            };
            fix(); // a strand does not stretch
            // out of the head, always towards the back and never over the face
            const hx = (p[0] - px - C[0]) * back,
              hy = (p[1] - C[1]) / 1.08,
              rr = R * 0.92;
            if (turn > 0 && abs(hy) < rr && (root[j][0] - px - C[0]) * back > -R * 0.2)
              p[0] += back * max(0, sqrt(rr * rr - hy * hy) - hx) * turn;
            if (turn > 0 && (root[j][0] - px - C[0]) * back > -R * 0.25) {
              const kk = (-p[1] - r.H[1]) / L.B.torso;
              if (kk > 0 && kk < 1) {
                const cx = r.spine(kk)[0] + px,
                  edge = cx + back * (r.Dp(kk) * abs(sy) * 0.94 + 4);
                if ((p[0] - edge) * back < 0) p[0] = lerp(p[0], edge, turn);
              }
            }
            const fl = -r.P.base - 4;
            if (p[1] > fl) p[1] = fl; // nor goes through the floor
            w[0] = clamp((p[0] - o[0]) / STEP, -1500, 1500);
            w[1] = clamp((p[1] - o[1]) / STEP, -1500, 1500);
          }
        });
        const hx = px + r.H[0];
        hv += ((hx - hem) * 150 - hv * 13) * STEP;
        hem += hv * STEP;
        if (i === n)
          return { S: X.map((c) => c.map((p) => [p[0] - px, p[1]])), z: root.map((p) => p[2]), hem: clamp(hem - hx, -60, 60) };
      }
    }

    return {
      LIMIT,
      build,
      ik,
      solve,
      clear,
      place,
      fly,
      swing,
      proj,
      headPt,
      keys,
      pick,
      v3: { add, sub, mul, dot, len, unit, mix3 },
    };
  })(),
);
