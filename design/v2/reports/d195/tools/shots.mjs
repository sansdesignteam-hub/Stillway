// same-look check: screenshots at the same scroll positions (every half screen of every section)
//   node shots.mjs <url> <outDir> <w> <h> <mobile 0|1> [step=0.5]
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [url, out, W, H, mob, stepArg, only] = process.argv.slice(2); const mobile = mob === '1'; const step = +(stepArg ?? 0.5);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(7000);
const pts = await p.evaluate((step) => { const sc = document.querySelector('[data-scroller]'); const Y = () => (sc ? sc.scrollTop : scrollY); const vh = document.querySelector('.vh-probe').offsetHeight; const max = sc ? sc.scrollHeight - sc.clientHeight : document.documentElement.scrollHeight - innerHeight; const out = []; for (const t of document.querySelectorAll('.tracks > .track')) { const top = t.getBoundingClientRect().top + Y(); const n = t.offsetHeight / vh; for (let k = 0; k < n - 0.01; k += step) out.push([t.id, k, Math.min(max, Math.round(top + k * vh))]); } return out; }, step);
for (const [id, k, y] of pts) {
  if (only && !new RegExp(only).test(id)) continue;
  await p.evaluate((y) => { const sc = document.querySelector('[data-scroller]'); (sc ?? window).scrollTo({ top: y, behavior: 'instant' }); }, y);
  await p.waitForTimeout(id === 'hero' ? 2600 : 1500);
  await p.screenshot({ path: `${out}/${id}-${k.toFixed(2)}.png` });
}
console.log(pts.length, 'shots', 'errors', JSON.stringify(errs.slice(0, 5))); await b.close();
