// first visit, no scrolling: when is the background preparation finished, and what does it cost meanwhile?
import { chromium } from 'playwright-core';
const [url, W, H, thr, secs = '40'] = process.argv.slice(2);
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
await p.addInitScript(() => { window.__g = []; let last = performance.now(); const f = (n) => { if (n - last > 60) window.__g.push([Math.round(last), Math.round(n - last)]); last = n; requestAnimationFrame(f); }; requestAnimationFrame(f); window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); });
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(+secs * 1000);
const r = await p.evaluate(() => ({ marks: performance.getEntriesByType('mark').filter((m) => m.name.startsWith('stillway')).map((m) => [m.name, Math.round(m.startTime), m.detail]), live: document.documentElement.classList.contains('ring-live'), gaps: window.__g, long: window.__lt, imgs: [...document.querySelectorAll('img')].filter((i) => !i.currentSrc).length + '/' + document.querySelectorAll('img').length + ' imgs not fetched' }));
console.log(JSON.stringify(r.marks), r.imgs); console.log('frame gaps >60ms [t, ms]:', JSON.stringify(r.gaps)); console.log('long tasks [t, ms]:', JSON.stringify(r.long));
await b.close();
