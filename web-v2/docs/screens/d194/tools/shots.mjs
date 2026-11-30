// hero: poster frame (no WebGL canvas), 3D frame after the cross-fade, engraving at 100 % (device px), S03 state 1
import { chromium } from 'playwright-core';
const [base, out, tag] = process.argv.slice(2);
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
for (const [w, h, dpr, m] of [[1440, 900, 2, false], [375, 812, 3, true]]) {
  const opt = { viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: m, hasTouch: m };
  const errs = [];
  // poster: WebGL blocked, so the page stays on the poster
  let ctx = await b.newContext(opt), p = await ctx.newPage();
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(5000);
  await p.screenshot({ path: `${out}/${tag}-poster-${w}.png` }); await ctx.close();
  ctx = await b.newContext(opt); p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (x) => ['error', 'warning'].includes(x.type()) && errs.push(x.text()));
  p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  const got = []; p.on('request', (r) => /hero|env|models/.test(r.url()) && got.push(new URL(r.url()).pathname));
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 40000 });
  await p.waitForTimeout(5000);
  await p.screenshot({ path: `${out}/${tag}-live-${w}.png` });
  const y = (id, u) => p.evaluate(([id, u]) => { const t = document.getElementById(id); const vh = document.documentElement.clientHeight; return t.getBoundingClientRect().top + scrollY + (u + Number(t.dataset.tin || 0)) * vh; }, [id, u]);
  for (const [n, id, u] of [['s03-state1', 'sleep', 0], ['s02', 'why', 0], ['s01-uncap', 'hero', 2]]) {
    const yy = await y(id, u); await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), yy); await p.waitForTimeout(3000);
    await p.screenshot({ path: `${out}/${tag}-${n}-${w}.png` });
  }
  console.log(w, 'fetched', got.join(' '), '\nerrors', errs.join(' | ') || 'none');
  await ctx.close();
}
await b.close();
