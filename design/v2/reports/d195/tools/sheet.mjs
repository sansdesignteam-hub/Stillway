// contact sheet: node sheet.mjs out.png cols files...
import sharp from 'sharp'; import path from 'node:path';
const [out, cols, ...files] = process.argv.slice(2); const W = 260;
const imgs = await Promise.all(files.map(async (f) => { const b = await sharp(f).resize({ width: W }).png().toBuffer(); const m = await sharp(b).metadata(); const label = path.basename(path.dirname(f)) + '/' + path.basename(f, '.png'); return { b, h: m.height, label }; }));
const h = Math.max(...imgs.map((i) => i.h)) + 22, c = +cols, rows = Math.ceil(imgs.length / c);
const comp = imgs.flatMap((i, k) => { const x = (k % c) * (W + 12), y = Math.floor(k / c) * (h + 12); return [{ input: i.b, left: x, top: y + 22 }, { input: Buffer.from(`<svg width="${W}" height="22"><text x="2" y="15" font-size="13" font-family="Helvetica" fill="#fff">${i.label}</text></svg>`), left: x, top: y }]; });
await sharp({ create: { width: c * (W + 12), height: rows * (h + 12), channels: 3, background: '#ff00aa' } }).composite(comp).png().toFile(out);
