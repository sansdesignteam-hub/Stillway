// GPU work per frame, by proxy: Chrome with a software GPU (SwiftShader), so every pixel the compositor fills is
// CPU time in the GPU process, which a trace can add up. Relative numbers only: what share of a frame a CSS effect costs.
//   node gpuproxy.mjs <url> <section> <u0> <u1> [css to inject]
import { chromium } from 'playwright-core';
const [url, id, u0, u1, css = ''] = process.argv.slice(2);
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=swiftshader', '--use-gl=angle', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 746 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live') || performance.now() > 25000, null, { timeout: 120000 }).catch(() => {}); await p.waitForTimeout(3000);
if (css) await p.addStyleTag({ content: css });
const yOf = (u) => p.evaluate(([id, u]) => { const sc = document.querySelector('[data-scroller]'); const Y = () => (sc ? sc.scrollTop : scrollY); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; return Math.round(t.getBoundingClientRect().top + Y() + (Number(t.dataset.tin || 0) + u) * vh); }, [id, u]);
const y0 = await yOf(+u0), y1 = await yOf(+u1);
await p.evaluate((y) => { const sc = document.querySelector('[data-scroller]'); (sc ?? window).scrollTo({ top: y, behavior: 'instant' }); }, y0); await p.waitForTimeout(2500);
await p.evaluate(() => { window.__f = 0; const f = () => { window.__f++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
const events = []; cdp.on('Tracing.dataCollected', (e) => events.push(...e.value));
const bs = await b.newBrowserCDPSession();
bs.on('Tracing.dataCollected', (e) => events.push(...e.value));
await bs.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['toplevel', 'gpu', 'viz', 'cc', 'devtools.timeline'] } });
const f0 = await p.evaluate(() => window.__f);
// a slow programmatic scroll: the same number of positions in every variant
const steps = 60; for (let i = 1; i <= steps; i++) { await p.evaluate((y) => { const sc = document.querySelector('[data-scroller]'); (sc ?? window).scrollTo({ top: y, behavior: 'instant' }); }, Math.round(y0 + ((y1 - y0) * i) / steps)); await p.waitForTimeout(60); }
const f1 = await p.evaluate(() => window.__f);
const done = new Promise((r) => bs.once('Tracing.tracingComplete', r)); await bs.send('Tracing.end'); await done; await b.close();
// processes by name
const names = {}; for (const e of events) if (e.ph === 'M' && e.name === 'process_name') names[e.pid] = e.args.name;
const cpu = {}; for (const e of events) { if (e.ph !== 'X' || !e.tdur) continue; if (!/RunTask|ThreadControllerImpl::RunTask|ThreadPool_RunTask/.test(e.name)) continue; const n = names[e.pid] ?? 'other'; cpu[n] = (cpu[n] ?? 0) + e.tdur / 1000; }
console.log(id, `${u0}->${u1}`, (process.argv[7] ?? "baseline").padEnd(28), "GPU process CPU ms per scroll position:", +((cpu["GPU Process"] ?? 0) / steps).toFixed(1), " renderer:", +((cpu["Renderer"] ?? 0) / steps).toFixed(1));
