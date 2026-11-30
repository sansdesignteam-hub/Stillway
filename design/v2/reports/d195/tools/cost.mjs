// per-section cost of the automatic phone scroll: where each millisecond of a frame goes.
//   node cost.mjs <url> <w> <h> <throttle> [first|return] [mobile|desktop]
import { chromium } from 'playwright-core';
const [url, W, H, thr, visit = 'return', mode = 'mobile'] = process.argv.slice(2); const mobile = mode === 'mobile';
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: mobile ? 3 : 2, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
const ready = async () => { await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 120000 }); if (visit === 'early') await p.waitForTimeout(1500); else if (visit === 'first') { await p.waitForFunction(() => performance.getEntriesByName('stillway:warm-done').length > 0, null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(1500); } else await p.waitForTimeout(9000); };
await p.goto(url, { waitUntil: 'load' }); await ready();
if (visit === 'return') { await p.reload({ waitUntil: 'load' }); await ready(); }
await p.evaluate(() => { const sc = document.querySelector('[data-scroller]'); window.__Y = () => (sc ? sc.scrollTop : scrollY); window.__max = () => (sc ? sc.scrollHeight - sc.clientHeight : document.documentElement.scrollHeight - innerHeight); window.__gaps = []; let last = performance.now(); let sec = ''; const f = (n) => { const s = location.hash || '#hero'; if (n - last > 90) window.__gaps.push([Math.round(n - last), s, Math.round(window.__Y())]); last = n; if (s !== sec) { sec = s; performance.mark('sec:' + s); } performance.mark('f'); requestAnimationFrame(f); }; requestAnimationFrame(f); });
const events = []; cdp.on('Tracing.dataCollected', (e) => events.push(...e.value));
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-v8.cpu_profiler', 'blink.user_timing', 'gpu', 'viz', 'cc', 'benchmark'] } });
const step = Math.round(+H * 0.6); const t0 = Date.now();
for (;;) { await cdp.send('Input.synthesizeScrollGesture', { x: +W / 2, y: Math.round(+H * 0.7), yDistance: -step, speed: mobile ? 1000 : 1500, gestureSourceType: mobile ? 'touch' : 'mouse', preventFling: true }); const at = await p.evaluate(() => [window.__Y(), window.__max()]); if (at[0] >= at[1] - 2 || Date.now() - t0 > 200000) break; }
const gaps = await p.evaluate(() => window.__gaps);
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; await b.close();
const byTid = {}; for (const e of events) if (e.name === 'FireAnimationFrame') byTid[e.pid + ':' + e.tid] = (byTid[e.pid + ':' + e.tid] ?? 0) + 1;
const [pid, tid] = Object.entries(byTid).sort((a, b) => b[1] - a[1])[0][0].split(':').map(Number);
const marks = events.filter((e) => e.cat === 'blink.user_timing' && e.name?.startsWith('sec:')).sort((a, b) => a.ts - b.ts);
const frames = events.filter((e) => e.cat === 'blink.user_timing' && e.name === 'f').sort((a, b) => a.ts - b.ts);
const secAt = (ts) => { let s = '#hero'; for (const m of marks) { if (m.ts > ts) break; s = m.name.slice(4); } return s; };
const S = {}; const sec = (ts) => (S[secAt(ts)] ??= { frames: 0, js: 0, style: 0, layout: 0, prepaint: 0, paint: 0, layerize: 0, commit: 0, raster: 0, decode: 0, gpu: 0, fn: {} });
for (const f of frames) sec(f.ts).frames++;
const mainNames = { UpdateLayoutTree: 'style', Layout: 'layout', PrePaint: 'prepaint', Paint: 'paint', Layerize: 'layerize', Commit: 'commit' };
for (const e of events) { if (e.ph !== 'X' || !e.dur) continue; const s = sec(e.ts);
  if (e.pid === pid && e.tid === tid) { if (mainNames[e.name]) s[mainNames[e.name]] += e.dur; else if (e.name === 'FunctionCall' || e.name === 'FireAnimationFrame' || e.name === 'TimerFire' || e.name === 'FireIdleCallback' || e.name === 'EventDispatch') s.jsRaw = (s.jsRaw ?? 0) + e.dur; }
  else if (e.name === 'RasterTask') s.raster += e.dur; else if (e.name === 'ImageDecodeTask' || e.name === 'Decode Image') { if (e.name === 'ImageDecodeTask') s.decode += e.dur; } else if (e.name === 'GPUTask') s.gpu += e.dur; }
// JS self time from the CPU profile (nested timeline events double count)
const prof = events.find((e) => e.name === 'Profile' && e.pid === pid && e.tid === tid); const nodes = new Map(); const samples = [];
for (const e of events) if (e.name === 'ProfileChunk' && e.pid === pid && e.id === prof?.id) { for (const n of e.args.data.cpuProfile?.nodes ?? []) nodes.set(n.id, n); const t = e.args.data.timeDeltas; (e.args.data.cpuProfile?.samples ?? []).forEach((id, i) => samples.push({ id, dt: t[i] })); }
let ts = prof?.args?.data?.startTime ?? 0;
const nameOf = (n) => { const out = []; let k = n; while (k && out.length < 3) { const f = k.callFrame.functionName; if (f && !/^\(/.test(f)) out.push(f); k = nodes.get(k.parent); } return out.join(' < '); };
for (const sm of samples) { ts += sm.dt; const n = nodes.get(sm.id); if (!n) continue; const f = n.callFrame.functionName; if (f === '(idle)' || f === '(program)' || f === '(root)') continue; const s = sec(ts); s.js += sm.dt; const k = f === '(garbage collector)' ? '(GC)' : nameOf(n); s.fn[k] = (s.fn[k] ?? 0) + sm.dt; }
const ms = (v, n) => (v / 1000 / Math.max(1, n)).toFixed(1);
console.log('per frame, ms (CPU x' + thr + '):  section frames | js style layout prepaint paint layerize commit | raster decode gpu');
for (const [k, s] of Object.entries(S)) { if (s.frames < 5) continue; console.log(k.padEnd(10), String(s.frames).padStart(5), '|', ms(s.js, s.frames), ms(s.style, s.frames), ms(s.layout, s.frames), ms(s.prepaint, s.frames), ms(s.paint, s.frames), ms(s.layerize, s.frames), ms(s.commit, s.frames), '|', ms(s.raster, s.frames), ms(s.decode, s.frames), ms(s.gpu, s.frames)); console.log('      top js: ' + Object.entries(s.fn).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([f, v]) => `${ms(v, s.frames)} ${f}`).join(' | ').slice(0, 420)); }
console.log('gaps >90ms [ms, section, y]:', JSON.stringify(gaps));
// what ran on any thread during each gap
const fts = frames.map((f) => f.ts);
for (let i = 1; i < fts.length; i++) { const d = fts[i] - fts[i - 1]; if (d < 90000) continue; const a = fts[i - 1], z = fts[i]; const who = {}; for (const e of events) if (e.ph === 'X' && e.dur > 25000 && e.ts < z && e.ts + e.dur > a && !/RunTask|ThreadControllerImpl|ThreadPool|SimpleThread|mojo|Closure|ProxyMain|Scheduler|TaskGraphRunner|MessageLoop|RunMicrotasks|v8\./i.test(e.name)) { const k = (e.pid === pid && e.tid === tid ? 'main:' : e.pid === pid ? 'rend:' : 'gpu/other:') + e.name + (e.args?.data?.url ? ' ' + String(e.args.data.url).split('/').pop().slice(0, 36) : ''); who[k] = Math.max(who[k] ?? 0, Math.round(e.dur / 1000)); } console.log(`gap ${Math.round(d / 1000)}ms in ${secAt(z)}:`, Object.entries(who).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => `${k} ${v}`).join(', ')); }
