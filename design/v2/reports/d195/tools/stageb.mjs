// D-195 stage B: screenshots and empty-space numbers for S07, S10 -> S11, navbar. node stageb.mjs <url> <outDir>
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [url, out, only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const sizes = [[390, 746], [390, 833], [375, 667], [412, 915]];
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const all = {};
for (const [W, H] of sizes) {
  const tag = `${W}x${H}`; if (only && !only.includes(tag)) continue;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(6000);
  const tops = await p.evaluate(() => { const sc = document.querySelector('[data-scroller]'); const o = {}; for (const t of document.querySelectorAll('.tracks > .track')) o[t.id] = [Math.round(t.getBoundingClientRect().top + sc.scrollTop), t.offsetHeight]; o.max = sc.scrollHeight - sc.clientHeight; o.col = document.querySelector('[data-fn-col]').offsetHeight; o.foot = document.querySelector('[data-cl-foot]').offsetHeight; return o; });
  const go = async (y, wait = 900) => { await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), Math.round(y)); await p.waitForTimeout(wait); };
  const shot = async (name) => { const buf = await p.screenshot(); await sharp(buf).resize({ width: W }).png().toFile(`${out}/${tag}-${name}.png`); return buf; };
  /* rows below the navbar that differ from the ground at the left edge: top and bottom empty px */
  const ink = async (buf) => { const { data, info } = await sharp(buf).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let first = -1, last = -1; for (let y = 64; y < info.height; y++) { const r = y * info.width * 3; let hit = false; for (let x = 2; x < info.width - 2 && !hit; x++) { const i = r + x * 3; if (Math.abs(data[i] - data[r + 3]) + Math.abs(data[i + 1] - data[r + 4]) + Math.abs(data[i + 2] - data[r + 5]) > 24) hit = true; } if (hit) { if (first < 0) first = y; last = y; } } return { above: first - 64, below: info.height - 1 - last }; };
  /* longest run of rows below the navbar with nothing in them: no edge along the row (a smooth ground or ramp has none) */
  const hole = async (buf) => { const { data, info } = await sharp(buf).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let run = 0, best = 0; for (let y = 64; y < info.height; y++) { const r = y * info.width * 3; let hit = false; for (let x = 0; x < info.width - 3 && !hit; x++) { const i = r + x * 3, j = i + 9; if (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]) > 30) hit = true; } run = hit ? 0 : run + 1; best = Math.max(best, run); } return best; };
  const res = { tops, s07: {} };
  const [st] = tops.specs;
  // walk S07 once so the pictures are in
  await go(st + 3 * H, 1500);
  for (const [name, u] of [['words', -0.05], ['row', 1.0], ['night', 2.0], ['desk', 3.0], ['move', 4.0], ['rinse', 5.0]]) {
    await go(st + (u + 1.6) * H, 1100); res.s07[name] = await ink(await shot('s07-' + name));
  }
  /* S10 -> S11: scroll from the end of the panel fully on screen until the S11 line is half in */
  const [fnTop, fnLen] = tops.finishes; const sEnd = fnTop + tops.col; // column bottom = screen bottom
  await go(sEnd - 1.5 * H);
  const probe = () => p.evaluate(() => { const c = document.querySelector('[data-fn-panel]').getBoundingClientRect(); const t = document.querySelector('[data-cl-title]'); return { panel: c.bottom, title: +getComputedStyle(t).opacity * (getComputedStyle(t).visibility === 'hidden' ? 0 : 1), under: document.querySelector('[data-nav]').hasAttribute('data-under') }; });
  let seenAt = null, titleAt = null;
  for (let y = sEnd - 60; y < sEnd + 2.2 * H; y += 8) { await go(y, 40); const r = await probe(); if (seenAt === null && r.panel <= H - 24) seenAt = [y, r.panel]; if (titleAt === null && r.title >= 0.5) { titleAt = [y, r.panel]; break; } }
  res.s10 = { trackMinusColumn: fnLen - tops.col, scrollPanelEndToS11Line: titleAt[0] - sEnd, emptyUnderPanelWhenS11LineShows: Math.round(H - Math.max(60, titleAt[1])) };
  /* the largest empty band at any position from "end of panel on screen" until the S11 line is half in */
  let worst = [0, 0];
  for (let y = sEnd; y <= titleAt[0]; y += 40) { await go(y, 500); const h = await hole(await p.screenshot()); if (h > worst[0]) worst = [h, y - sEnd]; }
  res.s10.largestEmptyBand = worst[0]; res.s10.largestEmptyShare = +(worst[0] / H).toFixed(2);
  const [clTop] = tops.close;
  for (const [name, y] of [['s10-top', fnTop + H], ['s10-ring', fnTop + H + 260], ['s10-end', sEnd], ['s10-s11-a', sEnd + 0.25 * H], ['s10-s11-b', sEnd + 0.5 * H], ['s10-s11-c', sEnd + 0.7 * H], ['s10-s11-d', sEnd + 0.85 * H], ['s11-hero', clTop + 1.0 * H], ['s11-leaving', clTop + 2.5 * H], ['s11-faq', clTop + 3.0 * H], ['s11-faq-scroll', clTop + 3.45 * H], ['footer-mid', clTop + 3.75 * H], ['footer-end', tops.max]]) {
    await go(y, 1300); await shot(name); (res.under ??= {})[name] = await p.evaluate(() => { const n = document.querySelector('[data-nav]'); return n.hasAttribute('data-under') ? n.dataset.ground : '-'; });
  }
  res.footerStatementTop = await p.evaluate(() => Math.round(document.querySelector('.cl__statement').getBoundingClientRect().top));
  res.errs = errs; all[tag] = res; await ctx.close();
}
fs.writeFileSync(`${out}/numbers.json`, JSON.stringify(all, null, 1)); console.log(JSON.stringify(all)); await b.close();
