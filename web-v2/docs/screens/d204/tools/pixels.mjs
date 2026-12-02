// node pixels.mjs <urlBefore> <urlAfter> <width> <height> — D-204 headline spacing: screenshots of the hero, why
// (S02) and specs tracks at 10 scroll positions each, normal and reduced motion, before and after; counts the pixels
// that differ (any channel) and the largest channel difference. Needs playwright-core and Google Chrome.
import { chromium } from 'playwright-core';
const [A, B, W, H] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
const shots = async (url, reduce) => {
  const ctx = await b.newContext({ viewport: { width: +W, height: +H }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(4000);
  const spots = await p.evaluate(() => {
    const s = document.querySelector('[data-scroller]');
    const out = [];
    for (const id of ['hero', 'why', 'specs']) {
      const t = document.getElementById(id).getBoundingClientRect().top + s.scrollTop, h = document.getElementById(id).offsetHeight;
      for (let k = 0; k < 10; k++) out.push([id + '-' + k, Math.round(t + (h - innerHeight) * (k / 9))]);
    }
    return out;
  });
  const res = {};
  for (const [name, y] of spots) {
    await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), y);
    await p.waitForTimeout(1600);
    res[name] = (await p.screenshot({ type: 'png' })).toString('base64');
  }
  await ctx.close();
  return res;
};
const cmp = await (await b.newContext()).newPage();
let total = 0;
for (const reduce of [true, false]) {
  const a = await shots(A, reduce), c = await shots(B, reduce);
  const rows = await cmp.evaluate(async ([a, c]) => {
    const load = (b64) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + b64; });
    const data = async (b64) => { const i = await load(b64); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const out = [];
    for (const k of Object.keys(a)) {
      const x = await data(a[k]), y = await data(c[k]);
      let n = 0, max = 0;
      for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (d) { n++; if (d > max) max = d; } }
      out.push([k, n, max]);
    }
    return out;
  }, [a, c]);
  for (const [k, n, max] of rows) { total += n; console.log(`${W}x${H} ${reduce ? 'reduced' : 'motion '} ${k} differentPixels ${n} maxChannelDiff ${max}`); }
}
console.log('total differentPixels', total);
await b.close();
