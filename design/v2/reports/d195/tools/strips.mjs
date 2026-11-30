// frame strips: the same scroll positions through one transition, before (top row) and after (bottom row)
//   node strips.mjs <beforeUrl> <afterUrl> <out.jpg> <w> <h> <mobile 0|1> <section> <u0> <u1> <n>
import { chromium } from 'playwright-core'; import sharp from 'sharp';
const [A, B, out, W, H, mob, id, u0, u1, n] = process.argv.slice(2); const mobile = mob === '1';
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const rows = [];
for (const url of [A, B]) {
  const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(6000);
  const shots = [];
  for (let i = 0; i < +n; i++) { const u = +u0 + ((+u1 - +u0) * i) / (+n - 1);
    await p.evaluate(([id, u]) => { const sc = document.querySelector('[data-scroller]'); const Y = () => (sc ? sc.scrollTop : scrollY); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; (sc ?? window).scrollTo({ top: Math.round(t.getBoundingClientRect().top + Y() + (Number(t.dataset.tin || 0) + u) * vh), behavior: 'instant' }); }, [id, u]);
    await p.waitForTimeout(1300); shots.push(await p.screenshot()); }
  rows.push(shots); await ctx.close();
}
await b.close();
const tw = mobile ? 195 : 360; const th = Math.round((tw * +H) / +W); const gap = 6; const label = 22;
const comps = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < +n; i++) comps.push({ input: await sharp(rows[r][i]).resize(tw, th).toBuffer(), left: gap + i * (tw + gap), top: label + r * (th + gap + label) });
const width = gap + +n * (tw + gap); const height = 2 * (th + gap + label);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>text{font:13px Helvetica,Arial,sans-serif;fill:#222}</style><text x="${gap}" y="15">Before (production 1ad8147) — ${id}, u ${u0} → ${u1}</text><text x="${gap}" y="${label + th + gap + 15}">After (D-195) — same scroll positions</text></svg>`;
await sharp({ create: { width, height, channels: 3, background: '#f4f1ea' } }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }, ...comps]).jpeg({ quality: 84 }).toFile(out);
console.log('wrote', out);
