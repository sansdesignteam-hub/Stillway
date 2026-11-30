// Main-thread work per section in CPU time (thread time from the Chrome trace), which does not change when
// another program is using the machine. One automatic phone scroll (touch, 1000 px/s), first visit, scroll starts
// 2.5 s after the ring appears. No DevTools throttle: a phone 4x / 6x slower is the same work x4 / x6.
//   node cputable.mjs <url> <w> <h> <out.json>
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [url, W, H, out] = process.argv.slice(2);
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 120000 }); await p.waitForTimeout(2500);
await p.evaluate(() => { const sc = document.querySelector('[data-scroller]'); window.__Y = () => (sc ? sc.scrollTop : scrollY); window.__max = () => (sc ? sc.scrollHeight - sc.clientHeight : document.documentElement.scrollHeight - innerHeight); const tr = [...document.querySelectorAll('.tracks > .track')]; let tops = null; let sec = ''; const f = () => { if (!tops) tops = tr.map((t) => [t.id, t.getBoundingClientRect().top + window.__Y()]); const y = window.__Y(); let s = tops[0][0]; for (const [i, t] of tops) if (y >= t - 0.5) s = i; if (s !== sec) { sec = s; performance.mark('sec:' + s); } performance.mark('f'); requestAnimationFrame(f); }; requestAnimationFrame(f); });
const events = []; cdp.on('Tracing.dataCollected', (e) => events.push(...e.value));
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'blink.user_timing', 'toplevel'] } });
const step = Math.round(+H * 0.6); const t0 = Date.now();
for (;;) { await cdp.send('Input.synthesizeScrollGesture', { x: +W / 2, y: Math.round(+H * 0.7), yDistance: -step, speed: 1000, gestureSourceType: 'touch', preventFling: true }); const at = await p.evaluate(() => [window.__Y(), window.__max()]); if (at[0] >= at[1] - 2 || Date.now() - t0 > 240000) break; }
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; await b.close();
const byTid = {}; for (const e of events) if (e.name === 'FireAnimationFrame') byTid[e.pid + ':' + e.tid] = (byTid[e.pid + ':' + e.tid] ?? 0) + 1;
const [pid, tid] = Object.entries(byTid).sort((a, b) => b[1] - a[1])[0][0].split(':').map(Number);
const marks = events.filter((e) => e.cat === 'blink.user_timing' && e.name?.startsWith('sec:')).sort((a, b) => a.ts - b.ts);
const frames = events.filter((e) => e.cat === 'blink.user_timing' && e.name === 'f').sort((a, b) => a.ts - b.ts);
const start = frames[0].ts, end = frames.at(-1).ts;
const secAt = (ts) => { let s = 'hero'; for (const m of marks) { if (m.ts > ts) break; s = m.name.slice(4); } return s; };
const S = {}; const sec = (ts) => (S[secAt(ts)] ??= { frames: 0, cpu: 0, tasks: [], layouts: 0, styles: 0, layoutCpu: 0, paintCpu: 0 });
for (const f of frames) sec(f.ts).frames++;
for (const e of events) { if (e.ph !== 'X' || e.pid !== pid || e.tid !== tid || e.ts < start || e.ts > end) continue; const s = sec(e.ts); const cpu = (e.tdur ?? e.dur ?? 0) / 1000;
  if (e.name === 'RunTask') { s.cpu += cpu; s.tasks.push(cpu); } else if (e.name === 'Layout') { s.layouts++; s.layoutCpu += cpu; } else if (e.name === 'UpdateLayoutTree') { s.styles++; s.layoutCpu += cpu; } else if (e.name === 'Paint' || e.name === 'PrePaint' || e.name === 'Layerize') s.paintCpu += cpu; }
const rows = Object.entries(S).filter(([, s]) => s.frames > 5).map(([id, s]) => { const t = s.tasks.sort((a, b) => a - b); const mx = t.at(-1) ?? 0; return { section: id, frames: s.frames, cpuMsPerFrame: +(s.cpu / s.frames).toFixed(2), layoutsPerFrame: +(s.layouts / s.frames).toFixed(2), styleLayoutMsPerFrame: +(s.layoutCpu / s.frames).toFixed(2), paintMsPerFrame: +(s.paintCpu / s.frames).toFixed(2), longestTaskCpuMs: +mx.toFixed(1), tasksOver12ms: t.filter((x) => x >= 12.5).length, tasksOver8ms: t.filter((x) => x >= 8.34).length }; });
fs.writeFileSync(out, JSON.stringify({ url, viewport: `${W}x${H}`, rows }, null, 1)); for (const r of rows) console.log(JSON.stringify(r));
