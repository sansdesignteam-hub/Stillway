// node net.mjs <url> <out.md> : what S06 requests, and when. Chrome, desktop 1440x900 and phone 390x844.
// Phase A: open the page, wait 8 s at the top. Phase B: go down one section at a time (state 1 of each), 4 s each.
import { launch, yOf, jump } from './lib.mjs'; import fs from 'node:fs';
const [url, out, extra] = process.argv.slice(2);
const b = await launch(false); let md = '';
const runs = [['desktop 1440x900', 1440, 900, false, {}], ['phone 390x844', 390, 844, true, {}], ['desktop 1440x900, reduced motion', 1440, 900, false, { reducedMotion: 'reduce' }]];
if (extra === 'noav1') runs.length = 2;
for (const [name, w, h, touch, opt] of runs) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: touch, hasTouch: touch, ...opt });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
  if (extra === 'noav1') await p.addInitScript(() => { const o = HTMLMediaElement.prototype.canPlayType; HTMLMediaElement.prototype.canPlayType = function (t) { return /av01/.test(t) ? '' : o.call(this, t); }; });
  let phase = 'A: page open (8 s at the top)'; const reqs = new Map(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  cdp.on('Network.requestWillBeSent', (e) => reqs.set(e.requestId, { url: new URL(e.request.url).pathname, range: e.request.headers.Range ?? e.request.headers.range ?? '', phase, bytes: 0, status: 0 }));
  cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) { r.status = e.response.status; r.len = e.response.headers['content-length'] ?? e.response.headers['Content-Length']; } });
  cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
  await p.goto(url, { waitUntil: 'load' });
  if (!opt.reducedMotion) await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 });
  await p.waitForTimeout(8000);
  const total = () => [...reqs.values()].reduce((a, r) => a + r.bytes, 0);
  const openCount = reqs.size, openBytes = total();
  for (const id of ['why', 'sleep', 'activity', 'insight', 'details', 'specs']) { phase = `B: at ${id}, state 1`; await jump(p, await yOf(p, id, 0), 4000); }
  await jump(p, await yOf(p, 'details', 3.5), 3000);
  const v = await p.evaluate(() => { const v = document.querySelector('[data-d-video]'); const im = document.querySelector('.det__still'); return { video: v ? { src: v.currentSrc.split('/').pop(), ready: v.classList.contains('is-ready'), t: +v.currentTime.toFixed(2), buffered: v.buffered.length ? +v.buffered.end(v.buffered.length - 1).toFixed(2) : 0 } : 'no video element', still: im?.currentSrc.split('/').pop() }; });
  const s06 = [...reqs.values()].filter((r) => /\/s06\//.test(r.url));
  md += `\n### Chrome${extra === 'noav1' ? ' with AV1 switched off (canPlayType patched, as in Safari without AV1)' : ''}, ${name}\n\nPage open: ${openCount} requests, ${(openBytes / 1024).toFixed(0)} KB transferred; of them /s06/: **${s06.filter((r) => r.phase.startsWith('A')).length}**. Whole run: ${reqs.size} requests. At state 5: \`${JSON.stringify(v)}\`. Console/page errors: ${errs.length ? errs.join(' | ') : 'none'}.\n\n| phase | request | status | Range | transferred |\n|---|---|---|---|---|\n`;
  for (const r of s06) md += `| ${r.phase} | \`${r.url}\` | ${r.status} | ${r.range || '-'} | ${r.bytes.toLocaleString('en')} B |\n`;
  md += `\nmp4 files requested: **${new Set(s06.filter((r) => /mp4$/.test(r.url)).map((r) => r.url)).size}**; mp4 bytes: ${s06.filter((r) => /mp4$/.test(r.url)).reduce((a, r) => a + r.bytes, 0).toLocaleString('en')} (file on disk: ${[...new Set(s06.filter((r) => /mp4$/.test(r.url)).map((r) => r.url))].map((u) => fs.statSync('/Users/zaimmaulana/Orca/workspaces/Smart Ring/dev-d208-s06-video/web-v2/dist' + u).size.toLocaleString('en')).join(', ') || '-'}).\n`;
  await ctx.close();
}
await b.close(); fs.writeFileSync(out, md); console.log(md);
