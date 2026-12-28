// Things, the place where people live, and two people touching.
(() => {
  const D = M.people;
  const { clamp, inv, lerp, smooth } = M;
  const { proj, place, fly } = D;
  const { sin, cos, abs, min, max, atan2 } = Math;
  const rad = Math.PI / 180;
  const { f1, mk, sheet } = M.draw2d;
  const { next } = D.parts;

  // A thing with weight that people grab, carry, drop, throw and hand over. x is its middle; y, the surface where it stands.
  const GRIP = 0.42; // seen from the side, the hands hold a little under the middle; near the floor, at the middle
  function prop(parent, kind, { x = 540, y, s = 1, color, text, world = null, angle = 0 } = {}) {
    y ??= world ? world.ground(x, 1e9, 1e9) : 1300;
    const def = D.pick('props', kind),
      [box, svg] = sheet(parent, 'prop art'),
      shadow = mk('ellipse', svg, { fill: '#1B1838', opacity: 0.13 }),
      g = mk('g', svg),
      fl = new Map(),
      b = def.base * s,
      W = world || place({ floor: y });
    g.innerHTML = def.svg(color, text);
    const api = {
      box,
      kind,
      def,
      s,
      id: next(),
      svg: g.innerHTML,
      owners: new Set(),
      y,
      events() {
        return [...api.owners]
          .flatMap((who) => who.grabs.filter((q) => q.p === api).map((q) => ({ who, g: q })))
          .sort((a, c) => a.g.t - c.g.t);
      },
      holder(t) {
        let h = null;
        for (const e of api.events()) {
          if (e.g.t > t) break;
          h = e;
        }
        return h && (h.g.end == null || t < h.g.end) ? h : null;
      },
      // both hands are around it, just before the lift or just after it was put down: then the person draws it, one hand in front and one behind
      reach(t) {
        return api.holder(t)
          ? null
          : api
              .events()
              .find(({ g }) => g.hand === 2 && ((t >= g.t - 0.5 && t < g.t) || (g.spot && t >= g.end && t < g.end + 0.22))) ||
              null;
      },
      hold(e, t) {
        const { who, g } = e,
          r = who.pose(t),
          k = who.s;
        if (g.hand === 2) {
          const a = who.at(t, 'hand', 0),
            c = who.at(t, 'hand', 1),
            lv = clamp(atan2(c.y - a.y, c.x - a.x) / rad, -40, 40) * smooth(inv(cos(r.th), 0.5, 0.8));
          const z = abs(sin(r.th));
          return {
            x: (a.x + c.x) / 2 + sin(r.th) * def.two * s * 0.2,
            y:
              (a.y + c.y) / 2 -
              lerp(
                6 * k,
                def.base *
                  s *
                  lerp(
                    -0.15,
                    GRIP,
                    min(g.l0 ? smooth(inv(t, g.t, g.t + 0.35)) : 1, g.l1 ? 1 - smooth(inv(t, g.end - 0.55, g.end - 0.15)) : 1),
                  ),
                z,
              ),
            angle: lv,
          };
        }
        const a = who.at(t, 'hand', g.hand),
          q = who.at(t - 0.1, 'hand', g.hand),
          sway = clamp(((q.x - a.x) * 0.22) / k, -16, 16);
        let an = def.up ? (r.P.lie && !who.kind ? 90 * r.P.lie : 0) + (def.lift ? sway : 0) : def.hang ? sway : a.angle;
        if (!def.up && !def.hang) {
          an = ((an + 540) % 360) - 180;
          if (abs(an) > 90) an -= 180 * Math.sign(an);
        }
        return { x: a.x, y: a.y, angle: an };
      },
      flight(g) {
        let f = fl.get(g.t);
        if (!f) {
          const o = api.hold({ who: [...api.owners].find((w) => w.grabs.includes(g)), g }, g.end - 0.001);
          if (def.lift)
            f = {
              at: (t) => ({
                x: o.x + sin((t - g.end) * 1.6) * 26 * s,
                y: o.y - 190 * (t - g.end) ** 1.25,
                angle: sin((t - g.end) * 1.9) * 6,
              }),
            };
          else
            f = fly({
              t: g.end,
              x: o.x,
              y: o.y,
              vx: g.v[0],
              vy: g.v[1],
              r: b,
              roll: !!def.roll,
              angle: o.angle,
              bounce: def.roll ? 0.6 : 0.22,
              on: [].concat(g.on || []),
              place: W,
              base: W.floor,
            });
          fl.set(g.t, f);
        }
        return f;
      },
      spot(t) {
        let e = null;
        for (const q of api.events()) {
          if (q.g.t > t) break;
          e = q;
        }
        if (!e) return { x, y: y - b, angle };
        if (e.g.end != null && t >= e.g.end) {
          if (!e.g.spot) return api.flight(e.g).at(t);
          const k = smooth(inv(t, e.g.end, e.g.end + 0.12)),
            a = k < 1 ? api.hold(e, e.g.end - 0.001) : e.g.spot,
            z = e.g.spot;
          return { x: lerp(a.x, z.x, k), y: lerp(a.y, z.y, k), angle: lerp(a.angle || 0, 0, k) };
        }
        const h = api.hold(e, t),
          k = inv(t, e.g.t, e.g.t + 0.14);
        if (k >= 1) return h;
        const a = api.spot(e.g.t - 0.001),
          z = api.hold(e, e.g.t),
          d = 1 - smooth(k);
        return { x: h.x + (a.x - z.x) * d, y: h.y + (a.y - z.y) * d, angle: h.angle + (a.angle - z.angle) * d };
      },
      draw(t, o = 1) {
        const h = api.holder(t);
        M.show(box, h ? 0 : o);
        if (h) return;
        g.style.display = api.reach(t) ? 'none' : '';
        const q = api.spot(t),
          fy = W.ground(q.x, q.y + b - 4, 4, W.floor < y && !api.events().length ? y : W.floor),
          up = clamp(1 - (fy - q.y - b) / 600);
        g.setAttribute('transform', `translate(${f1(q.x)} ${f1(q.y)}) rotate(${f1(q.angle)}) scale(${s})`);
        shadow.setAttribute('cx', f1(q.x));
        shadow.setAttribute('cy', f1(fy + 3));
        shadow.setAttribute('rx', f1((def.two || def.base * 0.8) * s * (0.6 + 0.4 * up)));
        shadow.setAttribute('ry', f1(9 * s * up));
        shadow.setAttribute('opacity', def.lift ? 0 : 0.13 * up);
      },
    };
    return api;
  }
  // Something round that is thrown at people and bounces: call it once; `hits` tells when each blow happened (good for sound).
  const toss = ({ floor = 1300, world, ...o }) =>
    fly({ ...o, place: world || place({ floor }), base: world ? world.floor : floor });

  // The place where they live. floor, ceiling, left, right and solids (what stands on the floor and can be stepped on) in stage pixels.
  // art: {floor, solid, wall} draws them in flat colours; without it, draw them yourself in the same numbers.
  function world(parent, opt = {}) {
    const W = place(opt),
      A = opt.art,
      all = [];
    let host = parent;
    if (A) {
      const [, svg] = sheet(parent, 'place art'),
        R = (x, y, w, h, f, rx = 0) => mk('rect', svg, { x, y, width: w, height: h, fill: f, rx });
      if (A.floor) R(-1080, W.floor, 3240, 1920, A.floor);
      for (const q of W.solids) {
        R(q.x, q.y, q.w, q.h ?? W.floor - q.y, q.color || A.solid || '#B9C1D3', q.r ?? 6);
        R(q.x, q.y, q.w, min(12, q.h ?? 12), 'rgba(255,255,255,.35)', q.r ?? 6);
      }
      if (W.ceiling != null) R(-1080, -1080, 3240, 1080 + W.ceiling, A.wall || A.solid || '#B9C1D3');
      if (W.left != null) R(-1080, -1080, 1080 + W.left, 1080 + W.floor, A.wall || A.solid || '#B9C1D3');
      if (W.right != null) R(W.right, -1080, 2160, 1080 + W.floor, A.wall || A.solid || '#B9C1D3');
    }
    for (const q of W.solids) q.h ??= W.floor - q.y;
    const keep = (o) => {
      all.push(o);
      return o;
    };
    return Object.assign(W, {
      all,
      person: (look, keys, o = {}) => keep(M.person(host, look, keys, { ...o, world: W })),
      prop: (kind, o = {}) => keep(prop(host, kind, { ...o, world: W })),
      toss: (o) => toss({ ...o, world: W }),
      keep,
      draw(t, o = 1) {
        for (const q of all) q.draw(t, o);
      },
      notes() {
        return all.flatMap((q) => q.notes || []);
      },
    });
  }
  // Two people touch at the same point, at the same time: 'handshake', 'highfive', 'fistbump', 'hug'. They must already be close.
  function meet(p, q, { t, do: kind = 'handshake', for: d = 1.3 } = {}) {
    if (p.pose(t).P.px > q.pose(t).P.px) [p, q] = [q, p];
    const a = p.pose(t).P.px,
      b = q.pose(t).P.px,
      mx = (a + b) / 2,
      gap = b - a,
      far = (p.L.B.arm[0] + p.L.B.arm[1]) * p.s * 0.86 + (q.L.B.arm[0] + q.L.B.arm[1]) * q.s * 0.86;
    const sh = (w) => w.y - w.pose(t).P.base * w.s - (w.L.B.leg[0] + w.L.B.leg[1] + 21 + w.L.B.torso * 0.8) * w.s,
      hy = max(sh(p), sh(q));
    if (gap > far) p.notes.push(`${t}s: too far apart for a ${kind}; bring them to ${Math.round(far)}px or less`);
    if (kind !== 'hug' && gap < far * 0.62)
      p.notes.push(`${t}s: too close for a ${kind}; leave about ${Math.round(far * 0.8)}px between them`);
    if (kind === 'hug') {
      const back = new Map([p, q].map((o) => [o, o.pose(t)])),
        arm = (w) => {
          const o = w === p ? q : p,
            r = back.get(o);
          return (s2) => {
            const c = proj(r.spine(s2 ? 0.74 : 0.52)),
              X = r.P.px + c[0] * o.s + (w === p ? 1 : -1) * o.L.B.chest * o.s * 0.8,
              Y = o.y + c[1] * o.s;
            return () => [X, Y, s2 ? 40 : -30];
          };
        };
      for (const w of [p, q])
        w.add([
          {
            t,
            turn: w === p ? 72 : -72,
            lean: w === p ? 6 : -6,
            face: 'happy',
            a: { to: arm(w)(w === p), hand: 'open' },
            b: { to: arm(w)(w !== p), hand: 'open' },
            d: 0.45,
          },
          { t: t + d, arms: 'rest', lean: 0, turn: 0, face: 'smile', d: 0.5 },
        ]);
      return;
    }
    const lift =
        { handshake: p.L.B.torso * 0.38 * p.s, fistbump: p.L.B.torso * 0.1 * p.s, highfive: -p.L.B.arm[0] * 1.05 * p.s }[kind] ??
        0,
      pt_ = (o) => (T) => [
        mx - o * (kind === 'highfive' ? 7 : 5),
        hy + lift + (kind === 'handshake' ? sin(clamp(T - t - 0.35, 0, d - 0.6) * 15) * 12 * p.s : 0),
        34,
      ];
    p.add([
      { t: t - 0.05, turn: 42, b: { to: pt_(1), hand: kind === 'highfive' ? 'open' : 'grip' }, d: 0.32, face: 'happy' },
      { t: t + d, b: 'rest', turn: 0, d: 0.4 },
    ]);
    q.add([
      { t: t - 0.05, turn: -42, a: { to: pt_(-1), hand: kind === 'highfive' ? 'open' : 'grip' }, d: 0.32, face: 'happy' },
      { t: t + d, a: 'rest', turn: 0, d: 0.4 },
    ]);
  }

  Object.assign(M, { prop, toss, world, meet });
})();
