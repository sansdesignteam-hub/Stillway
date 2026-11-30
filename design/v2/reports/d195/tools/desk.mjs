// desktop footer at the last stop: Developer (document scrolls) vs this branch (.scroller). node desk.mjs <devUrl> <url> <outDir>
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [dev, url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [W, H] of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const res = {};
  for (const [tag, u] of [['dev', dev], ['new', url]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(u, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(5000);
    await p.evaluate(() => { const s = document.querySelector('[data-scroller]'); if (s) s.scrollTo({ top: s.scrollHeight, behavior: 'instant' }); else scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); }); await p.waitForTimeout(3500);
    const buf = await p.screenshot(); fs.writeFileSync(`${out}/${W}x${H}-${tag}.png`, buf);
    res[tag] = { raw: await sharp(buf).removeAlpha().raw().toBuffer(), rects: await p.evaluate(() => [...document.querySelectorAll('[data-cl-foot], [data-cl-foot] p, [data-cl-foot] a, [data-cl-foot] ul')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(','); }).join(' ')), errs };
    await ctx.close();
  }
  let n = 0, max = 0, below = 0; const a = res.dev.raw, c = res.new.raw;
  for (let i = 0; i < a.length; i += 3) { const d = Math.max(Math.abs(a[i] - c[i]), Math.abs(a[i + 1] - c[i + 1]), Math.abs(a[i + 2] - c[i + 2])); if (d > 8) { n++; if (i / 3 / W > 80) below++; } max = Math.max(max, d); }
  console.log(`${W}x${H} boxes equal: ${res.dev.rects === res.new.rects} (${res.new.rects.split(' ').length}) pixels over 8/255: ${n} (${(100 * n / (a.length / 3)).toFixed(3)} %), below the navbar: ${below}, max ${max}, errors ${res.dev.errs.length}/${res.new.errs.length}`);
}
await b.close();
