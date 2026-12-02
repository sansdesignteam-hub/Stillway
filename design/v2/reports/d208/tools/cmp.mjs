// node cmp.mjs <mockDir> <shotDir> <outDir> : mockup | build | difference (x4) and the share of pixels that differ by more than 16/255
import sharp from 'sharp'; import fs from 'node:fs';
const [A, B, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
for (const d of ['desktop-1440x900', 'mobile-390x844']) for (let i = 1; i <= 5; i++) {
  const f = `S06-${d}-${i}.png`;
  const a = await sharp(`${A}/${f}`).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const b = await sharp(`${B}/${f}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = a.info; const df = Buffer.alloc(w * h * 3); let n = 0, sum = 0; let box = [w, h, 0, 0];
  for (let p = 0; p < w * h; p++) { let m = 0; for (let c = 0; c < 3; c++) { const v = Math.abs(a.data[p * 3 + c] - b.data[p * 3 + c]); m = Math.max(m, v); df[p * 3 + c] = Math.min(255, v * 4); } sum += m; if (m > 16) { n++; const x = p % w, y = (p / w) | 0; box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; } }
  await sharp({ create: { width: w * 3, height: h, channels: 3, background: '#000' } }).composite([{ input: `${A}/${f}`, left: 0, top: 0 }, { input: `${B}/${f}`, left: w, top: 0 }, { input: df, raw: { width: w, height: h, channels: 3 }, left: w * 2, top: 0 }]).jpeg({ quality: 82 }).toFile(`${out}/compare-${d}-${i}.jpg`);
  console.log(`| ${d} | ${i} | ${((n / (w * h)) * 100).toFixed(2)} % | ${(sum / (w * h)).toFixed(2)} | ${n ? box.map((v) => Math.round(v / 2)).join(', ') : '-'} |`);
}
