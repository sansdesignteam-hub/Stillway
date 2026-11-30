import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/zaimmaulana/Orca/workspaces/Smart Ring/Developer/web-v2/package.json')('sharp');
const O = process.argv[2];
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist'] });
for (const [w, h, dpr] of [[1440,900,2],[375,812,3]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 760, hasTouch: w < 760 });
  const p = await ctx.newPage();
  p.on('console', (m) => /patched|THREE|shader/i.test(m.text()) && console.log('console:', m.text().slice(0, 600)));
  await p.goto(process.argv[3] || 'http://localhost:4463/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 });
  await p.evaluate(() => { window.__ringOverride = { envRot: 0, glint: 0, tiltX: 0, tiltY: 0 }; scrollBy(0, 1); scrollBy(0, -1); });
  await p.waitForTimeout(2500);
  const shot = async (css) => {
    await p.evaluate((css) => { document.getElementById('__m')?.remove(); const s = document.createElement('style'); s.id = '__m'; s.textContent = css + ' .hero__poster, .stage__ring { transition: none !important } astro-dev-toolbar { display:none !important }'; document.head.append(s); }, css);
    await p.waitForTimeout(500);
    return p.screenshot();
  };
  const page = '.site-header, header, .gprog, .scene__front, .hero__word, .hero__scrim { visibility: hidden !important }';
  const only = (sel, bg) => `html, body { background: ${bg} !important } body * { visibility: hidden !important } ${sel} { visibility: visible !important; opacity: 1 !important }`;
  const imgs = {
    poster: await shot(page + ' .hero__poster { opacity: 1 !important } .stage__ring { opacity: 0 !important }'),
    live: await shot(page + ' .hero__poster { opacity: 0 !important } .stage__ring { opacity: 1 !important }'),
    plate: await shot(page + ' .hero__poster { opacity: 0 !important } .stage__ring { opacity: 0 !important }'),
    pk: await shot(only('.hero__poster, .hero__poster img', '#000')), pw: await shot(only('.hero__poster, .hero__poster img', '#fff')),
    lk: await shot(only('.stage__ring', '#000')), lw: await shot(only('.stage__ring', '#fff')),
  };
  const fades = [];
  for (const f of [0, 0.25, 0.5, 0.75, 1]) fades.push(await shot(page + ` .hero__poster { opacity: ${1 - f} !important } .stage__ring { opacity: ${f} !important }`));
  for (const k of ["poster","live","plate"]) await sharp(imgs[k]).toFile(`${O}/full-${k}-${w}.png`);
  const raw = {};
  let W, H;
  for (const [k, v] of Object.entries(imgs)) { const r = await sharp(v).removeAlpha().raw().toBuffer({ resolveWithObject: true }); raw[k] = r.data; W = r.info.width; H = r.info.height; }
  const L = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  const N = W * H;
  const alpha = (k, wk) => { const a = new Float32Array(N); for (let n = 0; n < N; n++) a[n] = 1 - (L(raw[wk], n * 3) - L(raw[k], n * 3)) / 255; return a; };
  const ap = alpha('pk', 'pw'), al = alpha('lk', 'lw');
  const mp = new Uint8Array(N), ml = new Uint8Array(N);
  let low = 0;
  for (let n = 0; n < N; n++) if (al[n] > 0.95) low = Math.max(low, (n / W) | 0);
  for (let n = 0; n < N; n++) { const y = (n / W) | 0; mp[n] = ap[n] > 0.95 && y <= low; ml[n] = al[n] > 0.95 && y <= low; }
  const stats = (m, d) => { const v = []; const mr = [0, 0, 0]; let l = W, t = H, r = 0, bt = 0; for (let n = 0; n < N; n++) if (m[n]) { v.push(L(d, n * 3)); mr[0] += d[n * 3]; mr[1] += d[n * 3 + 1]; mr[2] += d[n * 3 + 2]; const x = n % W, y = (n / W) | 0; l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); bt = Math.max(bt, y + 1); } v.sort((a, b) => a - b); return { rgb: mr.map((c) => Math.round(c / v.length)).join('/'), mean: Math.round(v.reduce((a, c) => a + c, 0) / v.length), luma: [0.05, 0.25, 0.5, 0.75, 0.95].map((q) => Math.round(v[Math.floor(q * (v.length - 1))])).join('/'), box: [l, t, r, bt].map((c) => c / dpr).join(' / ') }; };
  let inter = 0, uni = 0;
  for (let n = 0; n < N; n++) { if (mp[n] && ml[n]) inter++; if (mp[n] || ml[n]) uni++; }
  const box = stats(ml, raw.lk);
  // shadow density against the bare plate, outside both ring silhouettes (grown by 3 px)
  const ring = new Uint8Array(N);
  for (let n = 0; n < N; n++) if (ap[n] > 0.95 || al[n] > 0.95) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const q = n + dy * W + dx; if (q >= 0 && q < N) ring[q] = 1; }
  let sp = 0, sl = 0, cnt = 0, diff = 0, ap20 = 0, al20 = 0, both = 0, bg = [], bgN = 0;
  for (let n = 0; n < N; n++) { if (ring[n]) continue; const pl = L(raw.plate, n * 3); if (pl < 12) continue; const dp = 1 - L(raw.poster, n * 3) / pl, dl = 1 - L(raw.live, n * 3) / pl; if (dp > 0.2) ap20++; if (dl > 0.2) al20++; if (dp > 0.2 && dl > 0.2) both++; if (dp > 0.08 || dl > 0.08) { sp += dp; sl += dl; diff += Math.abs(L(raw.poster, n * 3) - L(raw.live, n * 3)); cnt++; } }
  console.log(`${w}x${h}@${dpr}`, JSON.stringify({ poster: stats(mp, raw.pk), live: box, IoU: +(inter / uni).toFixed(3), shadow: { px: cnt, meanDarkPoster: +(sp / cnt).toFixed(3), meanDarkLive: +(sl / cnt).toFixed(3), meanAbsLumaDiff: +(diff / cnt).toFixed(1), area20Poster: ap20, area20Live: al20, IoU20: +(both / (ap20 + al20 - both)).toFixed(3) } }));
  const reg = {};
  const bx = box.box.split(' / ').map((c) => +c * dpr), rw0 = bx[2] - bx[0];
  for (let n = 0; n < N; n++) { if (ring[n]) continue; const pl = L(raw.plate, n * 3); if (pl < 12) continue; const dp = 1 - L(raw.poster, n * 3) / pl, dl = 1 - L(raw.live, n * 3) / pl; if (!(dp > 0.08 || dl > 0.08)) continue; const x = n % W, y = (n / W) | 0; const k = (y > bx[3] - 0.17 * (bx[3] - bx[1]) && y < bx[3] + 0.02 * (bx[3] - bx[1]) && x > bx[0] - 0.4 * rw0) ? 'top' : y >= bx[3] + 0.02 * (bx[3] - bx[1]) ? 'low' : 'other'; const g = (reg[k] ||= [0, 0, 0]); g[0] += dp; g[1] += dl; g[2]++; }
  console.log('regions', JSON.stringify(Object.fromEntries(Object.entries(reg).map(([k, g]) => [k, [+(g[0] / g[2]).toFixed(3), +(g[1] / g[2]).toFixed(3), g[2]]]))));
  // images
  const [l, t, r, bt] = box.box.split(' / ').map((c) => +c * dpr);
  const rw = r - l, rh = bt - t;
  const ex = Math.max(0, Math.round(l - rw * 0.55)), ey = Math.max(0, Math.round(t - rh * 0.08));
  const crop = { left: ex, top: ey, width: Math.min(W - ex, Math.round(rw * 1.95)), height: Math.min(H - ey, Math.round(rh * 1.45)) };
  const mix = Buffer.alloc(N * 3), msk = Buffer.alloc(N * 3), sh = Buffer.alloc(N * 3);
  for (let i = 0; i < N * 3; i++) mix[i] = (raw.poster[i] + raw.live[i]) >> 1;
  for (let n = 0; n < N; n++) { const i = n * 3; const c = mp[n] && ml[n] ? [140,140,140] : mp[n] ? [255,40,40] : ml[n] ? [0,220,255] : [0,0,0]; msk.set(c, i);
    const pl = Math.max(12, L(raw.plate, i)); const g = ring[n] ? 60 : 0; const dp = Math.min(255, Math.max(0, (1 - L(raw.poster, i) / pl) * 320)), dl = Math.min(255, Math.max(0, (1 - L(raw.live, i) / pl) * 320)); sh.set(g ? [g, g, g] : [dp, dl, dl], i); }
  const row = async (bufs, hh, name) => { const parts = []; let x = 0; for (const bf of bufs) { const png = await sharp(bf.raw ? bf.data : bf.data, bf.raw ? { raw: { width: W, height: H, channels: 3 } } : {}).extract(crop).resize({ height: hh }).png().toBuffer(); const m = await sharp(png).metadata(); parts.push({ input: png, left: x, top: 0 }); x += m.width + 8; } await sharp({ create: { width: x - 8, height: hh, channels: 3, background: '#fff' } }).composite(parts).jpeg({ quality: 88 }).toFile(`${O}/${name}-${w}.jpg`); };
  await row([{ data: imgs.poster }, { data: imgs.live }, { data: mix, raw: 1 }, { data: msk, raw: 1 }, { data: sh, raw: 1 }], 620, 'onion');
  await row(fades.map((data) => ({ data })), 620, 'crossfade-strip');
  await ctx.close();
}
await b.close();
