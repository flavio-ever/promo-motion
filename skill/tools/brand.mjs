// New brand folder, outside the skill: node brand.mjs <brand folder> "Name" [--app <code folder>]
// With --app it reads the product's code and writes brand/findings.md: candidate colors, fonts, logos and text files.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const a = process.argv.slice(2),
  k = a.indexOf('--app'),
  app = k >= 0 ? a.splice(k, 2)[1] : null,
  [root, name] = a,
  S = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  M = path.join(root ?? '', 'brand');
if (!root || (!name && !fs.existsSync(M))) {
  console.error('usage: node brand.mjs <brand folder> "Name" [--app <code folder>]');
  process.exit(1);
}
if (!fs.existsSync(M)) {
  fs.cpSync(path.join(S, 'template'), M, { recursive: true });
  for (const d of ['fonts', 'marks']) fs.mkdirSync(path.join(M, d), { recursive: true });
  for (const f of ['brand.md', 'brand.css', 'themes.md', 'brand.json']) {
    const p = path.join(M, f);
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('BRAND', name));
  }
  for (const d of ['projects', 'finished', 'campaign']) fs.mkdirSync(path.join(root, d), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'campaign/RIGHTS.md'),
    `# Licenses: ${name}\n\nVoice, music, font and image of each video. Write it down on the day it is made.\n\n| Date | File | Source | Plan or license |\n| --- | --- | --- | --- |\n`,
  );
  console.log('created', M);
}
if (app) {
  if (!fs.existsSync(app)) {
    console.error('no such folder:', app);
    process.exit(1);
  }
  const SKIP =
      /^(node_modules|\.git|build|dist|out|target|vendor|Pods|\.next|\.dart_tool|coverage|tests?|__tests__|e2e|\.gradle)$/,
    CODE = /\.(css|scss|less|dart|kt|swift|tsx?|jsx?|vue|svelte|xml|json|html|toml|ya?ml)$/i,
    files = [];
  const walk = (d, n = 0) => {
    if (n > 12 || files.length > 40000) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!SKIP.test(e.name) && !e.name.startsWith('.')) walk(path.join(d, e.name), n + 1);
      } else if (e.isFile()) files.push(path.join(d, e.name));
    }
  };
  walk(app);
  const rel = (f) => path.relative(app, f),
    colors = new Map(),
    fams = new Map(),
    KEY = /primary|brand|accent|theme|main|seed|surface|background|success|danger|error|ink|text/i;
  for (const f of files) {
    if (!CODE.test(f) || /(\.min\.|lock|\.svg)/.test(f)) continue;
    const s = fs.statSync(f);
    if (s.size > 400000) continue;
    const style = /theme|color|token|style|brand|global|tailwind|palette/i.test(rel(f));
    fs.readFileSync(f, 'utf8')
      .split('\n')
      .forEach((l, i) => {
        if (l.length > 600) return;
        for (const [, h] of l.matchAll(/(?:#|0x[fF]{2})([0-9a-fA-F]{6})\b/g)) {
          const key = '#' + h.toUpperCase(),
            c = colors.get(key) ?? { n: 0, p: 0, at: '' },
            w = (KEY.test(l) ? 3 : 0) + (/primary|brand|accent|seed/i.test(l) ? 5 : 0) + (style ? 3 : 0);
          c.n++;
          c.p += w;
          if (w > (c.w ?? -1)) {
            c.w = w;
            c.at = `${rel(f)}:${i + 1}`;
            c.l = l.trim().slice(0, 90);
          }
          colors.set(key, c);
        }
        const m = l.match(/font-?[fF]amily['"]?\s*[:=]\s*["'`]?([A-Z][\w -]{2,30})/);
        if (m) fams.set(m[1].trim(), (fams.get(m[1].trim()) ?? 0) + 1);
      });
  }
  const pick = (re, n) =>
    files
      .filter((f) => re.test(rel(f)))
      .sort((x, y) => x.length - y.length)
      .slice(0, n)
      .map((f) => `- \`${rel(f)}\``)
      .join('\n') || '- nothing found';
  const top = [...colors].sort((x, y) => y[1].p + y[1].n * 0.3 - x[1].p - x[1].n * 0.3).slice(0, 16);
  fs.writeFileSync(
    path.join(M, 'findings.md'),
    `# What the code shows\n\nCode read: \`${path.resolve(app)}\`, ${files.length} files. These are **clues**: confirm each one on the screen before moving it to \`brand.css\` and \`brand.md\`.\n\n## Colors\n| Color | Uses | Where | Line |\n| --- | --- | --- | --- |\n${top.map(([h, c]) => `| \`${h}\` | ${c.n} | \`${c.at}\` | \`${(c.l ?? '').replace(/[|\`]/g, ' ')}\` |`).join('\n')}\n\n## Fonts\n${
      [...fams]
        .sort((x, y) => y[1] - x[1])
        .slice(0, 8)
        .map(([f, n]) => `- ${f} (${n} uses)`)
        .join('\n') || '- no family declared'
    }\n\nFiles:\n${pick(/\.(ttf|otf|woff2?)$/i, 12)}\n\n## Logo and icon\n${pick(/(logo|icon|marca|brand|launcher|favicon|mark)[^/]*\.(svg|png|webp)$/i, 14)}\n\n## Texts of the app\n${pick(/(\.arb|strings\.xml|Localizable\.strings|(locales?|messages|i18n|lang)\/.*\.(json|ya?ml|ts))$/i, 12)}\n\n## About the product\n${pick(/(^|\/)(README|PRODUCT|ABOUT|CONTEXT)[^/]*\.mdx?$/i, 10)}\n`,
  );
  console.log('wrote', path.join(M, 'findings.md'), `(${files.length} files read)`);
}
