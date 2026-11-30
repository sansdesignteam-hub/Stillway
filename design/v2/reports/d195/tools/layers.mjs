// composited layers per section (Chrome LayerTree): how many layers draw, and their texture memory at this DPR.
// Also counts WebGL draws while the page is still.   node layers.mjs <url> <w> <h> <dpr> [mobile 1|0] [out.json]
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [url, W, H, dpr, mob = '1', out] = process.argv.slice(2); const mobile = mob === '1';
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +dpr, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.addInitScript(() => { // count draws of the ring canvas
  const orig = HTMLCanvasElement.prototype.getContext; window.__draws = 0;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) { const gl = orig.call(this, type, ...a); if (gl && /webgl/.test(type) && !gl.__c && this.hasAttribute('data-ring-canvas')) { gl.__c = 1; const c = gl.clear.bind(gl); gl.clear = (...x) => { if (!gl.getParameter(gl.FRAMEBUFFER_BINDING)) window.__draws++; return c(...x); }; } return gl; };
});
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(8000);
let layers = []; cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; });
await cdp.send('LayerTree.enable');
const pts = await p.evaluate(() => { const sc = document.querySelector('[data-scroller]'); const Y = () => (sc ? sc.scrollTop : scrollY); const vh = document.querySelector('.vh-probe').offsetHeight; const max = sc ? sc.scrollHeight - sc.clientHeight : document.documentElement.scrollHeight - innerHeight; const out = []; for (const t of document.querySelectorAll('.tracks > .track')) { const top = t.getBoundingClientRect().top + Y(); const tin = Number(t.dataset.tin || 0); const n = t.offsetHeight / vh; for (const k of [tin + 0.02, tin + (n - tin) * 0.5]) out.push([t.id, +(k - tin).toFixed(2), Math.min(max, Math.round(top + k * vh))]); } return out; });
const rows = [];
for (const [id, u, y] of pts) {
  await p.evaluate((y) => { const sc = document.querySelector('[data-scroller]'); (sc ?? window).scrollTo({ top: y, behavior: 'instant' }); }, y);
  await p.waitForTimeout(1600);
  const d0 = await p.evaluate(() => window.__draws); await p.waitForTimeout(2000); const d1 = await p.evaluate(() => window.__draws);
  const draw = layers.filter((l) => l.drawsContent && l.width > 0 && l.height > 0);
  const mem = draw.reduce((a, l) => a + l.width * l.height * 4 * dpr * dpr, 0) / 1048576;
  const big = draw.filter((l) => l.width * l.height >= 0.5 * W * H).length;
  rows.push({ section: id, u, layers: layers.length, drawing: draw.length, fullScreenish: big, memMB: Math.round(mem), webglDrawsPerSecStill: +((d1 - d0) / 2).toFixed(1) });
  console.log(JSON.stringify(rows.at(-1)));
}
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
await b.close();
