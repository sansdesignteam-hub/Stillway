// node loaf.mjs <url> <cpu> : long animation frames while the scroll enters S05 (where the S06 video starts loading)
import { chromium } from 'playwright-core';
const [url, thr] = process.argv.slice(2);
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 120000 }); await p.waitForTimeout(6000);
await p.evaluate(() => { window.__l = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l.push({ t: Math.round(e.startTime), dur: Math.round(e.duration), block: Math.round(e.blockingDuration), render: Math.round(e.startTime + e.duration - e.renderStart), scripts: e.scripts.map((s) => `${s.invoker}|${s.sourceFunctionName}|${Math.round(s.duration)}`) }); }).observe({ type: 'long-animation-frame', buffered: false }); window.__v = []; const v = document.querySelector('[data-d-video]'); for (const t of ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'play', 'pause', 'seeked']) v.addEventListener(t, () => window.__v.push([t, Math.round(performance.now())])); });
const yOf = (id, u) => p.evaluate(([id, u]) => { const sc = document.querySelector('[data-scroller]'); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; return Math.round(t.getBoundingClientRect().top + sc.scrollTop + (Number(t.dataset.tin || 0) + u) * vh); }, [id, u]);
const y0 = await yOf('activity', 4.2), y1 = await yOf('insight', 2);
await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), y0); await p.waitForTimeout(2500);
const t0 = await p.evaluate(() => Math.round(performance.now()));
for (let y = y0; y < y1; y += 600) await cdp.send('Input.synthesizeScrollGesture', { x: 720, y: 450, yDistance: -600, speed: 1500, gestureSourceType: 'mouse', preventFling: true });
await p.waitForTimeout(1500);
console.log('t0', t0, JSON.stringify(await p.evaluate(() => ({ loaf: window.__l, video: window.__v })), null, 0)); await b.close();
