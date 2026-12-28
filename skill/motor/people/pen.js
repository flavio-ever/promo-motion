// The pen: simple shapes in SVG, colours, and groups of paths reused from frame to frame. Also open to scenes, as M.draw2d.
(() => {
  const D = M.people;
  const { clamp, lerp } = M;
  const { sin, cos, abs, PI, min, max, hypot, atan2 } = Math;

  const f1 = (x) => x.toFixed(1),
    pt = (p) => f1(p[0]) + ' ' + f1(p[1]),
    mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
    tone = (a, b, k) =>
      '#' +
      hx(a)
        .map((v, i) =>
          Math.round(lerp(v, hx(b)[i], k))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    shade = (c, k) => tone(c, '#241A3E', k),
    light = (c, k) => tone(c, '#FFFFFF', k);
  const circle = (c, r) =>
      `M${f1(c[0] - r)} ${f1(c[1])}a${f1(r)} ${f1(r)} 0 1 1 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 1 ${f1(-2 * r)} 0Z`,
    oval = (c, a, b) =>
      `M${f1(c[0] - a)} ${f1(c[1])}a${f1(a)} ${f1(b)} 0 1 1 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 1 ${f1(-2 * a)} 0Z`;
  // a limb: the outline that touches both circles, so it is wide at one end and thin at the other
  function rod(a, b, ra, rb) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy);
    if (d <= abs(ra - rb) + 0.01) return ra > rb ? circle(a, ra) : circle(b, rb);
    const g = atan2(dy, dx),
      h = Math.acos(clamp((ra - rb) / d, -1, 1)),
      P = (c, r, q) => f1(c[0] + cos(q) * r) + ' ' + f1(c[1] + sin(q) * r);
    return `M${P(a, ra, g + h)}A${f1(ra)} ${f1(ra)} 0 ${h < PI / 2 ? 1 : 0} 1 ${P(a, ra, g - h)}L${P(b, rb, g - h)}A${f1(rb)} ${f1(rb)} 0 ${h > PI / 2 ? 1 : 0} 1 ${P(b, rb, g + h)}Z`;
  }
  // a piece of cloth on a limb, cut straight at the end
  function cuff(a, b, ra, rb) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy) || 1,
      n = [-dy / d, dx / d],
      P = (c, r) => f1(c[0] + n[0] * r) + ' ' + f1(c[1] + n[1] * r);
    return `M${P(b, rb)}L${P(a, ra)}A${f1(ra)} ${f1(ra)} 0 0 1 ${P(a, -ra)}L${P(b, -rb)}Q${f1(b[0] + (dx / d) * rb * 0.24)} ${f1(b[1] + (dy / d) * rb * 0.24)} ${P(b, rb)}Z`;
  }
  // a smooth line through points
  function curve(P, closed = true, from = 'M') {
    const n = P.length;
    let s = from + pt(P[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = P[closed ? (i - 1 + n) % n : max(0, i - 1)],
        b = P[i],
        c = P[(i + 1) % n],
        d = P[closed ? (i + 2) % n : min(n - 1, i + 2)];
      s += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (d[0] - b[0]) / 6)} ${f1(c[1] - (d[1] - b[1]) / 6)} ${pt(c)}`;
    }
    return s + (closed ? 'Z' : '');
  }
  const open = (P, from) => curve(P, false, from),
    line = (P) => 'M' + P.map(pt).join('L'),
    poly = (P) => line(P) + 'Z';
  // the skin around several balls, pulled tight: [x, y, radius, radius down]
  function hull(balls) {
    const Q = [];
    for (const [x, y, a, b = a] of balls)
      for (let i = 0; i < 40; i++) Q.push([x + cos((i / 20) * PI) * a, y + sin((i / 20) * PI) * b]);
    Q.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const half = (L) => {
      const H = [];
      for (const p of L) {
        for (;;) {
          const n = H.length;
          if (
            n < 2 ||
            (H[n - 1][0] - H[n - 2][0]) * (p[1] - H[n - 2][1]) - (H[n - 1][1] - H[n - 2][1]) * (p[0] - H[n - 2][0]) > 0
          )
            break;
          H.pop();
        }
        H.push(p);
      }
      return H.slice(0, -1);
    };
    return [...half(Q), ...half(Q.reverse())];
  }
  const NS = 'http://www.w3.org/2000/svg',
    mk = (n, p, at = {}) => {
      const e = document.createElementNS(NS, n);
      for (const k in at) e.setAttribute(k, at[k]);
      p.appendChild(e);
      return e;
    };
  const sheet = (parent, cls) => {
    const box = M.el(cls, parent, null, 'position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none');
    return [
      box,
      mk('svg', box, {
        width: 1080,
        height: 1920,
        viewBox: '0 0 1080 1920',
        style: 'overflow:visible;position:absolute;inset:0',
      }),
    ];
  };
  // Groups of paths reused from frame to frame. A path is [d, colour, {stroke, o:opacity, clip, edge:[colour,width], move}].
  function brush(g, names) {
    const part = {},
      pool = {};
    for (const n of names) {
      part[n] = mk('g', g);
      pool[n] = [];
    }
    return {
      part,
      put(n, list) {
        const E = pool[n];
        list = list.filter(Boolean);
        list.forEach(([d, fill, o = {}], i) => {
          const e = E[i] || (E[i] = mk('path', part[n])),
            st = o.stroke ? [fill, o.stroke] : o.edge,
            A = {
              d,
              fill: o.stroke ? 'none' : fill,
              stroke: st ? st[0] : 'none',
              'stroke-width': st ? st[1] : 0,
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              opacity: o.o ?? 1,
              'clip-path': o.clip ? `url(#${o.clip})` : 'none',
              transform: o.move || '',
            };
          for (const k in A)
            if (e['_' + k] !== A[k]) {
              e.setAttribute(k, A[k]);
              e['_' + k] = A[k];
            }
          e.style.display = '';
        });
        for (let i = list.length; i < E.length; i++) E[i].style.display = 'none';
      },
      order(list) {
        const seen = new Set();
        for (const n of [...list].reverse()) seen.add(n);
        [...seen].reverse().forEach((n, j) => {
          if (g.children[j] !== part[n]) g.insertBefore(part[n], g.children[j] || null);
        });
      },
    };
  }

  D.live = []; // everyone on the stage, for the reviewer
  let last = 0;
  D.parts = { next: () => ++last }; // what the drawing files share
  M.draw2d = { f1, pt, mix2, tone, shade, light, circle, oval, rod, cuff, curve, open, line, poly, hull, mk, sheet, brush };
})();
