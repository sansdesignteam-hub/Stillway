// node chromescrub.mjs <outDir> : the same scripted scroll as the Safari test (serve-safari.mjs ?s06test), in Chrome with CPU throttle
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const out = process.argv[2];
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
for (const [w, h, mobile] of [[390, 746, true], [1440, 900, false]]) for (const thr of [1, 4, 6]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: mobile ? 3 : 2, isMobile: mobile, hasTouch: mobile }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: thr });
  fs.rmSync(`${out}/safari-scrub.json`, { force: true });
  await p.goto('http://localhost:4407/?s06test', { waitUntil: 'load' });
  await p.waitForFunction(() => document.title === 'S06TEST done', null, { timeout: 180000 });
  fs.renameSync(`${out}/safari-scrub.json`, `${out}/scrub-chrome-${w}x${h}-cpu${thr}.json`); console.log(w, h, thr, 'ok'); await ctx.close();
}
await b.close();
