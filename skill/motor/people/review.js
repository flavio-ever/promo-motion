// What looks wrong at this moment, for the reviewer (tools/look.mjs): only what is on the screen counts. Returns [who, what].
M.people.review = (t) => {
  const out = [],
    on = [];
  for (const p of M.people.live) {
    const e = p.box;
    if (!e.isConnected) continue;
    let o = 1;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.visibility === 'hidden' || c.display === 'none') o = 0;
      o *= +c.opacity;
    }
    if (o < 0.5) continue;
    const r = p.pose(t),
      who = p.kind || p.L.body + (p.L.top ? ` in ${p.L.top}` : ''),
      m = e.querySelector('svg>g').getScreenCTM ? e.querySelector('svg').getScreenCTM() : null,
      at = (q) => {
        const a = p.at(t, q, 0);
        return m ? { x: a.x * m.a + m.e, y: a.y * m.d + m.f } : a;
      },
      h = at('head'),
      card =
        e.closest('[data-crop]') ||
        [
          ...(function* () {
            for (let n = e.parentElement; n && n.id !== 'stage'; n = n.parentElement) yield n;
          })(),
        ].some((n) => getComputedStyle(n).overflow === 'hidden');
    for (const n of p.notes || []) {
      const k = parseFloat(n);
      if (Math.abs(k - t) < 0.13) out.push([who, n]);
    }
    for (const n of r.notes || []) out.push([who, n.replace(/\d+px/, 'some pixels')]);
    if (!card && h.x > -40 && h.x < 1120) {
      const w = (p.kind ? p.L.len * 0.5 : p.L.B.sh) * p.s * (m ? m.a : 1);
      if (h.x - w < -w * 0.5 || h.x + w > 1080 + w * 0.5) out.push([who, 'half of the body is outside the frame']);
      if (h.y < 20) out.push([who, 'the head is cut by the top of the frame']);
      if (h.y > 1400 && h.y < 1640) out.push([who, 'the head is behind the caption']);
      on.push([p, h, who, w]);
    }
  }
  for (let i = 0; i < on.length; i++)
    for (let j = i + 1; j < on.length; j++) {
      const [a, ha, na, wa] = on[i],
        [b, hb, nb, wb] = on[j];
      if (Math.abs(ha.x - hb.x) < Math.min(wa, wb) * 0.7 && Math.abs(ha.y - hb.y) < 160)
        out.push([na, `stands on top of the ${nb}`]);
    }
  return out;
};
