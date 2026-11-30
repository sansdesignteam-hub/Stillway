// 10 -> 11 on phones at fixed offsets from "end of the panel on screen". node strip.mjs <url> <outDir> <label> [lamp]
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [url, out, label, lamp] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
for (const [W, H] of [[390, 746], [390, 833], [375, 667], [412, 915]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(6000);
  const sEnd = await p.evaluate(() => { const sc = document.querySelector('[data-scroller]'); return document.getElementById('finishes').getBoundingClientRect().top + sc.scrollTop + document.querySelector('[data-fn-col]').offsetHeight; });
  if (lamp) await p.evaluate(() => document.querySelector('[data-fn-light="1"]').click());
  for (const k of [0, 0.25, 0.4, 0.5, 0.6, 0.7, 0.85]) {
    await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), Math.round(sEnd + k * H)); await p.waitForTimeout(1300);
    await sharp(await p.screenshot()).resize({ width: W }).png().toFile(`${out}/${label}-${W}x${H}-${k.toFixed(2)}.png`);
  }
  console.log(W, H, 'errors', errs.length); await ctx.close();
}
await b.close();
