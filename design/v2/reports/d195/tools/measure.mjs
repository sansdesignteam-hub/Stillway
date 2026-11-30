// D-195 scroll measurement: one automatic scroll down the whole page, the same for every site.
//   node measure.mjs <url> <out.json> <mobile|desktop> <w> <h> <cpuThrottle> <first|return> [speed px/s]
// mobile: touch scroll gestures (CDP Input.synthesizeScrollGesture, compositor scrolling as on a phone), DPR 3
// desktop: wheel gestures through the page's own smooth scroll, DPR 2
// Per animation frame the page records its time and the section on screen; long tasks come from PerformanceObserver.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [url, out, mode, W, H, thr, visit, speedArg] = process.argv.slice(2);
const mobile = mode === 'mobile';
const speed = +(speedArg ?? (mobile ? 1000 : 1500));
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: mobile ? 3 : 2, isMobile: mobile, hasTouch: mobile, ...(mobile ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' } : {}) });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const cdp = await ctx.newCDPSession(p);
const stillway = !/ayocin|oryzo/.test(url);
const ready = async () => {
  if (stillway) { await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 120000 }); await p.waitForTimeout(visit === 'first' ? 2500 : 6000); }
  else { await p.waitForFunction(() => { const sc = document.querySelector('#top.wrapper'); return sc && sc.scrollHeight > sc.clientHeight * 8 && document.documentElement.classList.contains('is-loaded'); }, null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(visit === 'first' ? 4000 : 6000); }
};
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
await p.goto(url, { waitUntil: 'load', timeout: 120000 });
await ready();
if (visit === 'return') { await p.reload({ waitUntil: 'load' }); await ready(); }
// sampler
await p.evaluate(() => {
  const sc = document.querySelector('.tracks') ? document.querySelector('[data-scroller]') : document.querySelector('#top.wrapper'); // ayocin.com has a [data-scroller] of its own
  const Y = () => (sc ? sc.scrollTop : scrollY);
  const max = () => (sc ? sc.scrollHeight - sc.clientHeight : document.documentElement.scrollHeight - innerHeight);
  const tracks = [...document.querySelectorAll('.tracks > .track')];
  let tops = null;
  const secOf = (y) => {
    if (tracks.length) { if (!tops) tops = tracks.map((t) => [t.id, t.getBoundingClientRect().top + Y()]); let id = tops[0][0]; for (const [i, t] of tops) if (y >= t - 0.5) id = i; return id; }
    return 'P' + String(Math.min(12, 1 + Math.floor((y / Math.max(1, max())) * 12))).padStart(2, '0');
  };
  const S = (window.__m = { frames: [], long: [], Y, max, on: false });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) S.long.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] });
  let last = performance.now();
  const f = (n) => { if (S.on) S.frames.push([n, n - last, Y()]); last = n; requestAnimationFrame(f); };
  requestAnimationFrame(f);
  window.__sec = secOf;
});
const max = await p.evaluate(() => window.__m.max());
await p.evaluate(() => { window.__m.on = true; window.__m.t0 = performance.now(); });
const x = Math.round(+W / 2), y0 = Math.round(+H * 0.7);
const t0 = Date.now();
if (mobile) {
  // thumb flicks of 60% of the screen; no fling, so the speed is the same on every site
  const step = Math.round(+H * 0.6);
  for (let done = 0; stillway ? done < max + step : true; done += step) { // ayocin eases its touch scroll: drags until the end of the page
    if (stillway) await cdp.send('Input.synthesizeScrollGesture', { x, y: y0, yDistance: -step, speed, gestureSourceType: 'touch', preventFling: true });
    else {
      // ayocin.com handles touch itself and ignores synthesized gestures: the same drag (distance, speed, no
      // fling) as single touch events
      const ya = Math.round(+H * 0.85); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: ya }] });
      const t1 = Date.now(); for (;;) { const d = Math.min(step, ((Date.now() - t1) / 1000) * speed); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: ya - d }] }); if (d >= step) break; await new Promise((r) => setTimeout(r, 12)); }
      await new Promise((r) => setTimeout(r, 80)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    const at = await p.evaluate(() => [window.__m.Y(), window.__m.max()]);
    if (at[0] >= at[1] - 2) break;
    if (Date.now() - t0 > (stillway ? 240000 : 150000)) break;
  }
} else {
  for (;;) {
    await cdp.send('Input.synthesizeScrollGesture', { x, y: Math.round(+H / 2), yDistance: -600, speed, gestureSourceType: 'mouse', preventFling: true });
    const at = await p.evaluate(() => [window.__m.Y(), window.__m.max()]);
    if (at[0] >= at[1] - 2) break;
    if (Date.now() - t0 > 240000) break;
  }
}
await p.waitForTimeout(800);
const raw = await p.evaluate(() => { const S = window.__m; S.on = false; return { t0: S.t0, frames: S.frames.map(([n, dt, y]) => [n, dt, window.__sec(y)]), long: S.long.filter((l) => l[0] >= S.t0), endY: S.Y(), max: S.max() }; });
await b.close();
// per section
const order = []; const by = {};
for (const [n, dt, s] of raw.frames) { if (!by[s]) { by[s] = { frames: 0, ms: 0, dts: [], gaps100: 0, worst: 0, long: 0, longMax: 0, longSum: 0, t: [] }; order.push(s); } const o = by[s]; o.frames++; o.ms += dt; o.dts.push(dt); if (dt >= 100) o.gaps100++; o.worst = Math.max(o.worst, dt); o.t.push(n); }
const secAt = (t) => { let best = order[0], bd = 1e12; for (const [n, , s] of raw.frames) { const d = Math.abs(n - t); if (d < bd) { bd = d; best = s; } } return best; };
for (const [st, dur] of raw.long) { const o = by[secAt(st + dur)]; if (!o) continue; o.long++; o.longMax = Math.max(o.longMax, dur); o.longSum += dur; }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? 0; };
const rows = order.map((s) => { const o = by[s]; return { section: s, fps: +(o.frames / (o.ms / 1000)).toFixed(1), medianFps: +(1000 / med(o.dts)).toFixed(1), seconds: +(o.ms / 1000).toFixed(1), longTasks: o.long, longTaskMaxMs: Math.round(o.longMax), longTaskSumMs: Math.round(o.longSum), gaps100: o.gaps100, worstGapMs: Math.round(o.worst) }; });
const all = raw.frames.map((f) => f[1]); const total = all.reduce((a, c) => a + c, 0);
const summary = { url, mode, viewport: `${W}x${H}`, cpuThrottle: +thr, visit, speed, seconds: +(total / 1000).toFixed(1), fps: +(all.length / (total / 1000)).toFixed(1), medianFps: +(1000 / med(all)).toFixed(1), sections45: rows.filter((r) => r.fps >= 45).length + '/' + rows.length, gaps100: all.filter((d) => d >= 100).length, gaps100PerMin: +((all.filter((d) => d >= 100).length / (total / 60000))).toFixed(1), gaps150: all.filter((d) => d >= 150).length, worstGapMs: Math.round(Math.max(...all)), longTasks: raw.long.length, longTaskMaxMs: Math.round(Math.max(0, ...raw.long.map((l) => l[1]))), reachedEnd: raw.endY >= raw.max - 2, errors: errs.slice(0, 5) };
fs.writeFileSync(out, JSON.stringify({ summary, rows }, null, 1));
console.log(JSON.stringify(summary)); for (const r of rows) console.log(JSON.stringify(r));
