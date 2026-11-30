// node diff.mjs <beforeUrl> <afterUrl> — desktop footer pixel comparison at ≥1024 (reduced motion, so
// both builds render the same still). Needs playwright-core.
import { chromium } from 'playwright-core';
const [before, after] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const [w, h] of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const shots = [];
  for (const url of [before, after]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000);
    for (let i = 0; i < 2; i++) { await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(2000); }
    await p.mouse.move(1, 1);
    shots.push((await p.screenshot({ animations: 'disabled' })).toString('base64'));
    await ctx.close();
  }
  const p = await b.newPage();
  const diff = await p.evaluate(async (s) => {
    const d = await Promise.all(s.map(async (x) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode();
      const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0);
      return c.getImageData(0, 0, i.width, i.height).data;
    }));
    let n = 0;
    for (let k = 0; k < d[0].length; k += 4) if (d[0][k] !== d[1][k] || d[0][k + 1] !== d[1][k + 1] || d[0][k + 2] !== d[1][k + 2]) n++;
    return n;
  }, shots);
  console.log(JSON.stringify({ size: `${w}x${h}`, differentPixels: diff }));
  await p.close();
}
await b.close();
