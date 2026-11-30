// footer at the last stop and half a screen before it. node foot.mjs <url> <outDir> <label>
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [url, out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [W, H] of [[390, 746], [375, 667], [412, 915], [390, 833]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(5000);
  for (const [name, back] of [['footer-mid', 0.5], ['footer-end', 0]]) {
    await p.evaluate((back) => { const s = document.querySelector('[data-scroller]'); const vh = document.querySelector('.vh-probe').offsetHeight; s.scrollTo({ top: s.scrollHeight - s.clientHeight - back * vh, behavior: 'instant' }); }, back);
    await p.waitForTimeout(1400); await sharp(await p.screenshot()).resize({ width: W }).png().toFile(`${out}/${label}-${W}x${H}-${name}.png`);
  }
  console.log(label, `${W}x${H}`, JSON.stringify(await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { statementTop: Math.round(r('.cl__statement').top), footH: document.querySelector('[data-cl-foot]').offsetHeight, wordBottom: Math.round(r('.cl__word').bottom), under: document.querySelector('[data-nav]').dataset.ground }; })), 'errors', errs.length);
  await ctx.close();
}
await b.close();
