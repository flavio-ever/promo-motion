// The promises of the characters, checked without a browser: bones keep their length, planted feet do not slide, hands stay out of the
// body, heads stay under the ceiling, joints within their limits, and the answer does not depend on the order of the frames.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '../motor'),
  bad = [],
  ok = (c, s) => {
    if (!c && !bad.includes(s) && bad.length < 12) bad.push(s);
  };
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  inv = (t, a, b) => clamp((t - a) / (b - a)),
  lerp = (a, b, x) => a + (b - a) * x,
  smooth = (x) => x * x * (3 - 2 * x),
  spring = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(7.2 * x) * (1 - x));
const M = { clamp, inv, lerp, smooth, spring },
  box = vm.createContext({ M, Math, Object, console });
for (const f of ['looks', 'body', 'moves']) vm.runInContext(fs.readFileSync(path.join(S, 'people', f + '.js'), 'utf8'), box);
const D = M.people,
  d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  who = (look, keys, o = {}) => {
    const L = D.build(look),
      T = D.timeline(L, keys, { x: 0, y: 1300, s: 1, ...o }),
      pose = (t) => D.solve(L, T.at(t));
    return { L, T, pose, y: 1300 };
  };
const bones = (p, r, n) => {
  const B = p.L.B;
  r.arm.forEach((a) => {
    ok(Math.abs(d3(a.a, a.mid) - B.arm[0]) < 0.5 && Math.abs(d3(a.mid, a.end) - B.arm[1]) < 0.5, `arm changed length: ${n}`);
  });
  r.leg.forEach((l, i) =>
    ok(
      Math.abs(d3(r.hipJ[i], l.mid) - B.leg[0]) < 0.5 && Math.abs(d3(l.mid, l.end) - B.leg[1]) < 0.5,
      `leg changed length: ${n}`,
    ),
  );
};
const inside = (r, q, g) => {
  const k = D.v3.dot(D.v3.sub(q, r.H), r.up) / r.L.B.torso;
  if (k < 0.1 || k > 0.72) return 0;
  const v = D.v3.sub(q, r.spine(k)),
    x = D.v3.dot(v, r.X) / r.W(k),
    z = D.v3.dot(v, r.F) / r.Dp(k);
  return Math.hypot(x, z) < g;
};
for (const body of Object.keys(D.body))
  for (const build of [-0.3, 0, 0.8])
    for (const h of Object.keys(D.hands))
      for (const turn of [0, 45, 90, 180, -60]) {
        const p = who({ body, build }, [{ t: 0, arms: h, turn }]),
          r = p.pose(1);
        bones(p, r, `${body} ${h}`);
        r.arm.forEach((a, i) => {
          ok(!inside(r, a.end, 0.93), `hand inside the body: ${body} ${h} turn ${turn} build ${build}`);
          ok(!inside(r, a.mid, 0.8), `elbow inside the body: ${body} ${h} turn ${turn} build ${build}`);
        });
      }
for (const m of Object.keys(D.moves)) {
  const p = who({ body: 'woman' }, [{ t: 0 }, { t: 0.2, do: m }]);
  for (let t = 0; t < 3.2; t += 0.05) {
    const r = p.pose(t);
    bones(p, r, m);
    for (const n in D.LIMIT) ok(r.P[n] >= D.LIMIT[n][0] - 1e-6 && r.P[n] <= D.LIMIT[n][1] + 1e-6, `${m}: ${n} past its limit`);
  }
}
for (const g of Object.keys(D.gaits))
  for (const body of ['man', 'child']) {
    const p = who({ body }, [{ t: 0, [g]: 1500 }]),
      down = [null, null];
    let last = null;
    for (let t = 0; t < p.T.end; t += 1 / 60) {
      const P = p.T.at(t);
      P.feet.forEach((f, i) => {
        const x = P.px + f.x;
        if (f.on && !f.pitch && down[i] != null) ok(Math.abs(x - down[i]) < 1.5, `${g}: the ${body}'s foot slides`);
        down[i] = f.on && !f.pitch ? x : null;
      });
      if (last != null) ok(Math.abs(P.px - last) < 32, `${g}: the ${body} jumps ahead`);
      last = P.px;
    }
  }
{
  const W = D.place({
      floor: 1300,
      ceiling: 700,
      left: -200,
      right: 900,
      solids: [
        { x: 300, y: 1250, w: 100 },
        { x: 400, y: 1200, w: 100 },
        { x: 700, y: 900, w: 80, h: 400 },
      ],
    }),
    p = who(
      { body: 'man' },
      [
        { t: 0, walk: 880 },
        { t: 9, jump: 400 },
      ],
      { place: W },
    );
  for (let t = 0; t < 12; t += 0.04) {
    const r = p.pose(t);
    ok(r.C[1] + p.L.B.R * 0.9 <= 600 + 4, 'head through the ceiling');
    ok(r.P.px < 700, 'walked through something high');
  }
  ok(Math.abs(p.T.at(20).px - 700) < 90, 'did not reach the obstacle');
  const q = who({ body: 'man' }, [{ t: 0, walk: 460 }], { place: W });
  ok(Math.abs(q.T.at(9).base - 100) < 1, 'did not climb the steps');
}
{
  const p = who({ body: 'woman', hair: 'long' }, [
      { t: 0, run: 1500, leap: 800 },
      { t: 1, hit: 0.8, from: -1 },
    ]),
    a = [1.7, 0.4, 1.1].map((t) => JSON.stringify(D.swing(p.L, p.pose, t))),
    b = [1.1, 1.7, 0.4].map((t) => JSON.stringify(D.swing(p.L, p.pose, t)));
  ok(a[0] === b[1] && a[1] === b[2] && a[2] === b[0], 'the hair depends on the order of the frames');
  ok(p.T.notes.length === 0, 'no room to leap: ' + p.T.notes);
}
{
  const L = D.build({ body: 'child', top: 'bare', bottom: 'briefs' });
  ok(L.top === 'tank' && L.bottom === 'shorts', 'a child must stay dressed');
}
console.log(bad.length ? bad.join('\n') : 'ok');
process.exit(bad.length ? 1 : 0);
