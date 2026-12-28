// A person on the stage: chooses the painter of each layer, puts in order what is in front and what is behind, and draws the moment t.
(() => {
  const D = M.people;
  const { inv, lerp, smooth } = M;
  const { build, solve, swing, proj, timeline } = D;
  const { add } = D.v3;
  const { sin, cos, abs, min, max, hypot } = Math;
  const { f1, shade, light, circle, oval, line, mk, sheet, brush } = M.draw2d;
  const { PARTS, turned, handOf, doll, dressed, muscle, bones, next } = D.parts;

  const LAYERS = ['clothes', 'body', 'muscle', 'bones', 'xray'];
  function painter(svg, look, layer) {
    const id = 'pp' + next(),
      out = mk('g', svg),
      df = mk('defs', svg),
      cp = (n) => mk('path', mk('clipPath', df, { id: id + n })),
      ids = {
        head: id + 'h',
        mouth: id + 'm',
        beard: id + 'r',
        hair: id + 'a',
        shine: id + 'g',
        flow: id + 'f',
        trunk: id,
        beardPath: cp('r'),
        hairPath: cp('a'),
        headPath: cp('h'),
        mouthPath: cp('m'),
        trunkPath: cp(''),
        bodyPath: cp('b'),
      },
      grad = mk('linearGradient', df, { id: id + 'g', x1: 0.2, y1: 0, x2: 0.45, y2: 1 }),
      grad2 = mk('linearGradient', df, { id: id + 'f', x1: 0, y1: 0, x2: 0, y2: 1 }),
      wipe = mk('rect', mk('clipPath', df, { id: id + 'w' }), { x: -2000, width: 6000, y: -2000, height: 6000 }),
      g = mk('g', out),
      b = brush(g, PARTS),
      L = build(layer === 'body' ? doll(look) : look);
    const slot = {};
    if (L.st) {
      const cl = !!L.st.cloth,
        falls = L.st.strands && !L.st.tie;
      for (const [o, c] of [
        [0, light(L.hairC, cl ? 0.08 : 0.15)],
        [0.42, L.hairC],
        [1, falls ? L.hairC : shade(L.hairC, cl ? 0.1 : 0.26)],
      ])
        mk('stop', grad, { offset: o, 'stop-color': c });
      if (falls)
        for (const [o, c] of [
          [0.3, L.hairC],
          [1, shade(L.hairC, 0.24)],
        ])
          mk('stop', grad2, { offset: o, 'stop-color': c });
    }
    return {
      show(v) {
        out.style.display = v ? '' : 'none';
      },
      cut(y0, y1) {
        if (y0 == null) {
          out.removeAttribute('clip-path');
          return;
        }
        out.setAttribute('clip-path', `url(#${id}w)`);
        wipe.setAttribute('y', f1(y0));
        wipe.setAttribute('height', f1(max(0, y1 - y0)));
      },
      draw(r0, w, held, s, y, skeleton) {
        const r = { ...r0, L: { ...L, B: r0.L.B } },
          P = r.P;
        if (abs(sin(r.th)) > 0.5 && held.some((q) => q.hand === 2)) r.arm = r.arm.map((a) => ({ ...a, hand: 'relax' }));
        const sq = P.squash,
          cz = cos(r.th),
          sz = sin(r.th),
          B = r.L.B;
        g.setAttribute(
          'transform',
          `translate(${f1(P.px)} ${y}) scale(${(s * (1 + sq * 0.6)).toFixed(4)} ${(s * (1 - sq)).toFixed(4)})`,
        );
        const how =
          layer === 'muscle'
            ? muscle(b, ids, r)
            : layer === 'bones' || layer === 'xray'
              ? bones(b, ids, r, w, layer === 'xray')
              : dressed(b, ids, r, w);
        for (const n of ['head', 'hairB', 'hairF']) b.part[n].setAttribute('transform', turned(r));
        for (const n of ['held0', 'held1', 'held2']) {
          const h = held.find((q) => 'held' + q.hand === n),
            G = b.part[n];
          if (!h) {
            G.style.display = 'none';
            b.put(n.replace('held', 'fing') === 'fing2' ? 'bones' : n.replace('held', 'fing'), []);
            continue;
          }
          G.style.display = '';
          if (slot[n] !== h.p.id) {
            G.innerHTML = h.p.svg;
            slot[n] = h.p.id;
          }
          const q = h.at;
          G.setAttribute(
            'transform',
            `translate(${f1((q.x - P.px) / s)} ${f1((q.y - y) / s)}) rotate(${f1(q.angle)}) scale(${(h.p.s / s).toFixed(4)})`,
          );
          G.setAttribute('opacity', layer === 'xray' ? 0.45 : 1);
          if (h.hand < 2) b.put('fing' + h.hand, b['fing' + h.hand] || []);
        }
        /* what is farther goes first */
        const far = (k) => abs(sz) > 0.35 && k !== (sz > 0 ? 0 : 1),
          hz = (i) => max(r.arm[i].end[2], r.arm[i].mid[2] * 0.9),
          two = held.some((q) => q.hand === 2),
          behind = (i) =>
            (!(two && cz > -0.2) && ((far(i) && r.arm[i].end[2] < r.C[2] + B.R * 0.2) || hz(i) < -B.chest * 0.3)) ||
            (two && far(i) && cz > -0.2 && abs(sz) > 0.6),
          backView = cz < -0.2,
          C = proj(r.C),
          over = (i) => {
            const e = proj(r.arm[i].end);
            return !behind(i) && hypot(e[0] - C[0], e[1] - C[1]) < B.R * 1.75 && r.arm[i].end[2] > r.C[2] - 6;
          },
          arm = (i) => ['arm' + i, 'held' + i, 'fing' + i];
        const lz = (i) => r.leg[i].mid[2] + r.leg[i].end[2],
          lf = lz(0) < lz(1) ? [0, 1] : [1, 0],
          legs = ['leg' + lf[0], 'leg' + lf[1]],
          o = [];
        if (backView && two) o.push('held2');
        if (!backView) o.push('hairB');
        for (const i of [0, 1]) if (behind(i)) o.push(...arm(i));
        if (P.sit > 0.4 && cz > 0.2) o.push('pelvis', 'torso', ...legs, 'skirt');
        else if (how.skirt && !r.L.Top.over) o.push(...legs, 'pelvis', 'torso', 'skirt');
        else o.push(...legs, 'pelvis', 'skirt', 'torso');
        if (how.skirt && r.L.Top.skirt) o.push('torso');
        const mid = [0, 1].filter((i) => !behind(i) && !over(i)),
          front = (i) => r.arm[i].end[2] > r.C[2] - 6 || (two && abs(sz) > 0.5),
          low = mid.filter((i) => !front(i)),
          hi = mid.filter(front);
        if (backView) o.push(...mid.flatMap(arm), 'head', 'hairB', 'hairF');
        else o.push('head', ...low.flatMap(arm), 'hairF');
        if (two && !backView) o.push('held2');
        if (!backView) o.push(...hi.flatMap(arm));
        for (const i of [0, 1]) if (over(i)) o.push(...arm(i));
        o.push('bones');
        b.order(o);
        b.put('bones', skeleton ? overlay(r, w) : []);
      },
    };
  }
  function overlay(r, w) {
    const L = r.L,
      B = L.B,
      p = proj;
    let ell = '';
    for (const k of [-0.05, 0.2, 0.45, 0.7, 0.88]) ell += oval(p(r.spine(k)), hypot(r.W(k) * cos(r.th), r.Dp(k) * sin(r.th)), 6);
    const seg = [
      [r.H, r.spine(0.5)],
      [r.spine(0.5), r.N],
      [r.N, r.C],
      [r.shoulder[0], r.shoulder[1]],
      [r.hipJ[0], r.hipJ[1]],
    ];
    r.arm.forEach((a) => seg.push([a.a, a.mid], [a.mid, a.end]));
    r.leg.forEach((a, i) => seg.push([r.hipJ[i], a.mid], [a.mid, a.end]));
    return [
      [ell + circle(p(r.C), B.R * 1.04), '#FFB300', { stroke: 3, o: 0.9 }],
      [seg.map(([a, z]) => line([p(a), p(z)])).join(''), '#12D6C5', { stroke: 8 }],
      [
        seg
          .flat()
          .map((q) => circle(p(q), 8))
          .join(''),
        '#FF3D7F',
      ],
      w.S.length && [w.S.map((q) => line(q)).join(''), '#7C4DFF', { stroke: 4 }],
    ];
  }

  const side = (h) => (h === 'b' || h === 1 ? 1 : 0);
  function person(parent, look = {}, play = [], { x = 540, y, s = 1, skeleton = false, layer = 'clothes', world = null } = {}) {
    y ??= world ? world.floor : 1300;
    const base = build(look),
      [box, svg] = sheet(parent, 'person art'),
      shadow = mk('ellipse', svg, { fill: '#1B1838', opacity: 0.14 }),
      paints = new Map(),
      main = mk('g', svg),
      edge = mk('path', main, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 6, 'stroke-linecap': 'round' });
    let K = [...play],
      line_,
      cache = new Map(),
      win = null,
      frame = null,
      winClip = null,
      hole = null;
    const check = (l) => {
      if (!LAYERS.includes(l)) throw Error('people: no layer "' + l + '". There is: ' + LAYERS.join(', '));
      return l === 'muscle' && base.B.young ? 'body' : l;
    };
    check(layer);
    const paint = (wear, l, host = main, tag = '') => {
      const k = tag + l + JSON.stringify(wear);
      let p = paints.get(k);
      if (!p) {
        p = painter(
          host,
          { ...look, ...wear, colors: { ...look.colors, ...wear.colors }, body: base.body, build: base.build },
          l,
        );
        paints.set(k, p);
        if (host === main) main.append(edge);
      }
      return p;
    };
    const api = {
      box,
      L: base,
      y,
      s,
      skeleton,
      plan() {
        line_ = timeline(base, K, { x, y, s, place: world });
        cache.clear();
        api.notes = line_.notes;
        api.grabs = line_.grabs;
        api.end = line_.end;
        for (const g of line_.grabs) g.p.owners.add(api);
        for (const g of line_.grabs) if (g.on) g.p.flight(g);
        return api;
      },
      pose(t) {
        const k = Math.round(t * 6000);
        let r = cache.get(k);
        if (!r) {
          if (cache.size > 600) cache.clear();
          r = solve(base, line_.at(k / 6000));
          cache.set(k, r);
        }
        return r;
      },
      // more keys, at any moment: they join the ones it had
      add(keys) {
        K = [...K, ...keys];
        return api.plan();
      },
      hit(t, force, from = -1, on = 'chest') {
        return api.add([{ t, hit: force, from, on }]);
      },
      // a place of the body on the stage: attach things, speech bubbles or the camera to it
      at(t, part = 'hand', i = 1) {
        const r = api.pose(t),
          h = part === 'hand' ? handOf(r, side(i)) : null,
          p = h
            ? h.grip
            : proj(
                part === 'head'
                  ? r.C
                  : part === 'top'
                    ? add(r.C, [0, 1, 0], base.B.R * 1.5)
                    : part === 'chest'
                      ? r.spine(0.7)
                      : part === 'foot'
                        ? r.leg[side(i)].end
                        : r.H,
              );
        return { x: r.P.px + p[0] * s, y: y + p[1] * s, z: h ? r.arm[side(i)].end[2] : 0, angle: h ? h.angle : r.roll };
      },
      lens(f, l = 'xray') {
        check(l);
        win = { f: typeof f === 'function' ? f : () => f, l };
        return api;
      },
      draw(t, o = 1) {
        M.show(box, o);
        if (o <= 0.001) return;
        const r = api.pose(t),
          P = r.P,
          w = swing(base, api.pose, t),
          lie = abs(P.lie),
          fw = (base.B.hip * 1.5 + 22 + lie * base.H * 0.34) * s * (1 - min(0.5, P.air / 600)),
          gy = y - P.base * s;
        shadow.setAttribute('cx', f1(P.px + (r.H[0] * 0.6 + (r.spine(0.6)[0] - r.H[0]) * lie * 0.2) * s));
        shadow.setAttribute('cy', f1(gy + 5 * s));
        shadow.setAttribute('rx', f1(fw));
        shadow.setAttribute('ry', f1(min(fw * 0.16, (base.B.hip * 1.5 + 22) * s * 0.2)));
        const held = P.held
          .filter((q) => !q.p.holder || q.p.holder(t)?.who === api)
          .map((q) => ({ p: q.p, hand: q.hand, at: q.p.spot(t) }));
        for (const q of line_.grabs)
          if (q.hand === 2 && q.p.reach && q.p.reach(t)?.g === q) held.push({ p: q.p, hand: 2, at: q.p.spot(t) }); // still on the floor, already between the hands
        let a = { wear: {}, layer: check(layer) },
          b = null,
          k = 1;
        for (const q of line_.looks) {
          if (t < q.t && q.t > 0) break;
          const n = {
            wear: { ...a.wear, ...q.wear, colors: { ...a.wear.colors, ...(q.wear || {}).colors } },
            layer: q.layer ? check(q.layer) : a.layer,
          };
          k = q.t > 0 ? inv(t, q.t, q.t + q.d) : 1;
          b = k < 1 ? a : null;
          a = n;
          if (k < 1) break;
        }
        for (const p of paints.values()) p.show(false);
        edge.style.display = 'none';
        const pa = paint(a.wear, a.layer);
        pa.show(true);
        pa.cut(null);
        pa.draw(r, w, held, s, y, api.skeleton);
        if (b) {
          const pb = paint(b.wear, b.layer),
            ys = [r.C, ...r.leg.map((q) => q.end), ...r.arm.map((q) => q.end)].map((q) => y + proj(q)[1] * s),
            y0 = min(...ys) - base.B.R * 2.1 * s,
            y1 = max(...ys) + 44 * s,
            cut = lerp(y0, y1, smooth(k));
          pb.show(true);
          pb.draw(r, w, held, s, y, false);
          pa.cut(-3000, cut);
          pb.cut(cut, 4000);
          edge.style.display = '';
          const xs = [
            r.C[0] - base.B.R * 1.3,
            r.C[0] + base.B.R * 1.3,
            ...r.leg.map((q) => q.end[0]),
            ...r.arm.map((q) => q.end[0]),
          ];
          edge.setAttribute('d', `M${f1(P.px + min(...xs) * s - 26 * s)} ${f1(cut)}H${f1(P.px + max(...xs) * s + 26 * s)}`);
          edge.setAttribute('opacity', f1(min(1, k * 8, (1 - k) * 8)));
        }
        if (win) {
          const q = win.f(t);
          if (!frame) {
            const id = 'pl' + next();
            const df = mk('defs', svg);
            winClip = mk('rect', mk('clipPath', df, { id }), {});
            hole = mk('path', mk('clipPath', df, { id: id + 'o' }), { 'clip-rule': 'evenodd' });
            main.setAttribute('clip-path', `url(#${id}o)`);
            frame = [mk('g', svg, { 'clip-path': `url(#${id})` }), mk('rect', svg, { fill: 'none', stroke: '#FFFFFF' })];
            frame.push(mk('rect', frame[0], {}));
          }
          const on = q && (q.o ?? 1) > 0.001;
          frame[0].style.display = frame[1].style.display = on ? '' : 'none';
          hole.setAttribute(
            'd',
            'M-3000-3000H4000V5000H-3000Z' +
              (on && (q.o ?? 1) > 0.5 ? `M${f1(q.x)} ${f1(q.y)}h${f1(q.w)}v${f1(q.h)}h${f1(-q.w)}Z` : ''),
          );
          if (on) {
            for (const e of [winClip, frame[1], frame[2]])
              for (const [n, v] of [
                ['x', q.x],
                ['y', q.y],
                ['width', q.w],
                ['height', q.h],
                ['rx', q.r ?? 28],
              ])
                e.setAttribute(n, f1(v));
            frame[1].setAttribute('stroke-width', q.border ?? 10);
            frame[1].setAttribute('stroke', q.color || '#FFFFFF');
            frame[2].setAttribute('fill', q.fill || (win.l === 'xray' ? '#0B2236' : '#EEF1F6'));
            frame[0].setAttribute('opacity', q.o ?? 1);
            frame[1].setAttribute('opacity', q.o ?? 1);
            const p = paint(a.wear, win.l, frame[0], 'lens');
            p.show(true);
            p.draw(r, w, held, s, y, false);
            svg.append(frame[0], frame[1]);
          }
        }
        return r;
      },
    };
    D.live.push(api);
    return api.plan();
  }

  Object.assign(M, { person });
})();
