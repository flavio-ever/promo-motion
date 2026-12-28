// Automated overflow / off-frame guard — catches cut-off text and elements that
// bleed past the 1080x1920 frame, WITHOUT relying on eyeballing thumbnails.
// Steps through the whole timeline; for every visible element (effective opacity
// > threshold) whose box crosses the frame edge, reports the worst moment.
//   node check.mjs <animation.html> <duration_s> [fps] [w] [h]
// Exit code 1 if any overflow is found (so it can gate a render).
import { openPage } from './page.mjs';
import path from 'node:path';

const html = path.resolve(process.argv[2]);
const dur = +(process.argv[3] || 20);
const fps = +(process.argv[4] || 10); // sampling fps (10 is plenty)
const W = +(process.argv[5] || 1080),
  H = +(process.argv[6] || 1920);
const MARGIN = 2; // px of tolerance at the edges

const { page: pg, close } = await openPage(html);

const worst = new Map(); // key -> {text, side, over, t}
const steps = Math.ceil(dur * fps);
for (let i = 0; i <= steps; i++) {
  const t = (dur * i) / steps;
  await pg.evaluate((tt) => window.seek(tt), t);
  const hits = await pg.evaluate(
    ({ W, H, MARGIN }) => {
      const effOpacity = (el) => {
        let o = 1,
          n = el;
        while (n && n.nodeType === 1) {
          const s = getComputedStyle(n);
          o *= parseFloat(s.opacity);
          if (s.display === 'none' || s.visibility === 'hidden') return 0;
          n = n.parentElement;
        }
        return o;
      };
      const out = [];
      for (const el of document.querySelectorAll('#stage *')) {
        // full-bleed scene backgrounds/veils are meant to scale past the frame during transitions
        if (el.classList.contains('scene') || el.classList.contains('veil')) continue;
        // only elements that hold their OWN text (bubbles, headlines, buttons, labels) —
        // skips layout containers (groups/cards/scenes) that just slide during transitions
        const hasOwnText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!hasOwnText) continue;
        // content under a moving camera is cropped on purpose: mark its root with data-bleed
        if (el.closest('[data-bleed]')) continue;
        const txt = (el.textContent || '').trim();
        // only flag text that is clearly VISIBLE — ignore low-opacity transition frames
        if (effOpacity(el) < 0.45) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        let side = '',
          over = 0;
        if (r.right > W + MARGIN) {
          side = 'right';
          over = Math.max(over, r.right - W);
        }
        if (r.left < -MARGIN) {
          side = (side ? side + '+' : '') + 'left';
          over = Math.max(over, -r.left);
        }
        if (r.bottom > H + MARGIN) {
          side = (side ? side + '+' : '') + 'bottom';
          over = Math.max(over, r.bottom - H);
        }
        if (r.top < -MARGIN) {
          side = (side ? side + '+' : '') + 'top';
          over = Math.max(over, -r.top);
        }
        if (over > 0) out.push({ text: txt.slice(0, 48), side, over: Math.round(over) });
      }
      return out;
    },
    { W, H, MARGIN },
  );
  for (const h of hits) {
    const k = h.text + '|' + h.side;
    const prev = worst.get(k);
    if (!prev || h.over > prev.over) worst.set(k, { ...h, t: +t.toFixed(2) });
  }
}
await close();

const list = [...worst.values()].sort((a, b) => b.over - a.over);
if (!list.length) {
  console.log('✓ no overflow — all text within the 1080x1920 frame');
  process.exit(0);
}
console.log(`✗ ${list.length} overflow(s) found:`);
for (const h of list) console.log(`  [${h.side}] +${h.over}px  @${h.t}s  "${h.text}"`);
process.exit(1);
