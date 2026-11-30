// node strips.mjs <beforeUrl> <afterUrl> <outDir>
// Frame strips before/after across hero → S02, luma of a top and a bottom band, reduced-motion check.
// Needs playwright-core and sharp; uses ../../d192-transitions/tools/common.mjs (copied next to it).
import fs from 'fs';
import sharp from 'sharp';
import { launch, open, go } from './common.mjs';
const [before, after, out] = process.argv.slice(2);
const FRAMES = [['hero', 2], ['hero', 2.3], ['hero', 2.45], ['hero', 2.6], ['hero', 2.8], ['why', 0], ['why', 3], ['why', 3.6]];
const SWEEP = [];
for (let u = 2; u <= 3.001; u += 0.05) SWEEP.push(['hero', +u.toFixed(2)]);
for (const u of [-0.45, -0.3, -0.15, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.4, 3.6]) SWEEP.push(['why', u]);
// bands: left 3 % of the width (no copy, no ring there), below the navbar and at the very bottom
const BANDS = { top: [0.12, 0.18], bottom: [0.95, 1] };
async function luma(buf, [y0, y1]) {
  const { width, height } = await sharp(buf).metadata();
  const part = await sharp(buf).extract({ left: 0, top: Math.round(y0 * height), width: Math.round(width * 0.03), height: Math.round((y1 - y0) * height) }).toBuffer();
  const [r, g, b] = (await sharp(part).stats()).channels.map((c) => c.mean);
  return +(0.2126 * r + 0.7152 * g + 0.0722 * b).toFixed(1);
}
const b = await launch();
const data = {};
for (const [label, w, h, dpr, m] of [['1440x900', 1440, 900, 1, false], ['375x812', 375, 812, 2, true]]) {
  const tw = m ? 240 : 480, th = Math.round((tw * h) / w);
  const rows = [];
  for (const [tag, url] of [['before', before], ['after', after]]) {
    const { ctx, p, errs } = await open(b, url, w, h, dpr, m);
    const cells = [];
    for (const [id, u] of FRAMES) {
      await go(p, id, u);
      const shot = await p.screenshot();
      cells.push(await sharp(shot).resize(tw, th).toBuffer());
    }
    const sweep = [];
    for (const [id, u] of SWEEP) {
      await go(p, id, u, 500);
      const shot = await p.screenshot();
      sweep.push({ id, u, top: await luma(shot, BANDS.top), bottom: await luma(shot, BANDS.bottom) });
    }
    data[`${label} ${tag}`] = sweep;
    rows.push(cells);
    if (errs.length) console.log(label, tag, 'errors', errs);
    await ctx.close();
  }
  const gap = 8, head = 28, cols = 4;
  const rowsPer = Math.ceil(FRAMES.length / cols);
  const block = head + rowsPer * (th + head);
  const W = cols * tw + (cols + 1) * gap, H = 2 * block + gap;
  const layers = [];
  const text = (s, x, y, size = 15, weight = 400) => `<text x="${x}" y="${y}" font-family="Helvetica" font-size="${size}" font-weight="${weight}" fill="#111">${s}</text>`;
  let svg = '';
  rows.forEach((cells, r) => {
    const y0 = r * block + gap;
    svg += text(r ? 'AFTER (D-197)' : 'BEFORE', gap, y0 + 18, 18, 700);
    cells.forEach((c, i) => {
      const x = gap + (i % cols) * (tw + gap), y = y0 + head + Math.floor(i / cols) * (th + head);
      layers.push({ input: c, left: x, top: y + 22 });
      svg += text(`${i + 1} · ${FRAMES[i][0]} u ${FRAMES[i][1]}`, x, y + 16);
    });
  });
  layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svg}</svg>`), left: 0, top: 0 });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#ff2d8a' } }).composite(layers).jpeg({ quality: 88 }).toFile(`${out}/strip-${label}.jpg`);

  // reduced motion, after only
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: m, hasTouch: m, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(after, { waitUntil: 'networkidle' }); await p.waitForTimeout(6000);
  for (const [id, u] of [['hero', 0], ['hero', 2], ['hero', 3], ['why', 0], ['why', 3]]) {
    await go(p, id, u, 900);
    const shot = await p.screenshot();
    const s = await p.evaluate(() => getComputedStyle(document.querySelector('.hero__scrim')).opacity);
    console.log('reduced', label, id, u, 'scrim', s, 'top', await luma(shot, BANDS.top), 'bottom', await luma(shot, BANDS.bottom));
  }
  console.log('reduced', label, 'errors', errs.join('|') || 'none');
  await ctx.close();
}
fs.writeFileSync(`${out}/luma.json`, JSON.stringify(data, null, 1));
await b.close();
// markdown table + monotonic check over hero → end of S02
for (const label of ['1440x900', '375x812']) {
  const a = data[`${label} before`], z = data[`${label} after`];
  console.log(`\n### ${label}\n\n| frame | top before | top after | bottom before | bottom after |\n|---|---|---|---|---|`);
  a.forEach((r, i) => console.log(`| ${r.id} u ${r.u} | ${r.top} | ${z[i].top} | ${r.bottom} | ${z[i].bottom} |`));
  for (const [tag, d] of [['before', a], ['after', z]])
    for (const k of ['top', 'bottom']) {
      let drop = 0, step = 0;
      for (let i = 1; i < d.length; i++) { drop = Math.max(drop, d[i - 1][k] - d[i][k]); step = Math.max(step, Math.abs(d[i][k] - d[i - 1][k])); }
      console.log(`${label} ${tag} ${k}: largest drop ${drop.toFixed(1)}, largest step ${step.toFixed(1)}`);
    }
}
