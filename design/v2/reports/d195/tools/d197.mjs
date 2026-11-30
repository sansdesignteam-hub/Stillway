// D-197 inside the scroll wrapper: scrim and photo opacity, left-edge luma from hero u 2 to S02. node d197.mjs <url> <outDir>
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [W, H, m] of [[390, 746, true], [1440, 900, false]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: m, hasTouch: m }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(4000);
  const rows = [];
  for (const [id, u] of [['hero', 2], ['hero', 2.2], ['hero', 2.4], ['hero', 2.6], ['hero', 2.8], ['why', 0], ['why', 1.5], ['why', 3]]) {
    await p.evaluate(([id, u]) => { const s = document.querySelector('[data-scroller]'); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; s.scrollTo({ top: t.getBoundingClientRect().top + s.scrollTop + (u + Number(t.dataset.tin || 0)) * vh, behavior: 'instant' }); }, [id, u]);
    await p.waitForTimeout(1100); const shot = await p.screenshot(); if (id === 'hero' || u === 1.5) fs.writeFileSync(`${out}/${W}-${id}-${u}.png`, shot);
    const lum = async (y0, y1) => { const part = await sharp(shot).extract({ left: 0, top: Math.round(y0 * H), width: Math.round(W * 0.03), height: Math.round((y1 - y0) * H) }).toBuffer(); const [r, g, bl] = (await sharp(part).stats()).channels.map((c) => c.mean); return +(0.2126 * r + 0.7152 * g + 0.0722 * bl).toFixed(1); };
    const o = await p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); const c = getComputedStyle(e); return c.visibility === 'hidden' ? 0 : +(+c.opacity).toFixed(2); }; const sc = getComputedStyle(document.querySelector('.scene--hero')).visibility; return { photo: v('[data-h-photo]'), scrim: v('[data-h-scrim]'), hero: sc }; });
    rows.push(`${id} ${u}: photo ${o.photo} scrim ${o.scrim} (hero scene ${o.hero}) top ${await lum(0.12, 0.18)} bottom ${await lum(0.95, 1)}`);
  }
  console.log(`${W}x${H} errors ${errs.length}\n  ` + rows.join('\n  ')); await ctx.close();
}
await b.close();
