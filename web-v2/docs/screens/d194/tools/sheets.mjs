import { createRequire } from 'node:module';
const sharp = createRequire('/Users/zaimmaulana/Orca/workspaces/Smart Ring/Developer/web-v2/package.json')('sharp');
const S = process.argv[2], O = process.argv[3];
const lab = (t, w) => Buffer.from(`<svg width="${w}" height="40"><rect width="100%" height="100%" fill="#111"/><text x="12" y="27" font-family="Helvetica" font-size="22" fill="#eee">${t}</text></svg>`);
async function grid(rows, cw, name, crop) {
  const cells = []; let y = 0, W = 0;
  for (const row of rows) { let x = 0, h = 0;
    for (const [file, text] of row) { let im = sharp(file); if (crop) im = im.extract(crop(file)); const buf = await im.resize({ width: cw }).png().toBuffer(); const m = await sharp(buf).metadata();
      cells.push({ input: lab(text, cw), left: x, top: y }, { input: buf, left: x, top: y + 40 }); x += cw + 12; h = Math.max(h, m.height + 40); }
    y += h + 12; W = Math.max(W, x - 12); }
  await sharp({ create: { width: W, height: y - 12, channels: 3, background: '#fff' } }).composite(cells).jpeg({ quality: 88 }).toFile(`${O}/${name}.jpg`);
}
const f = (t, n, w) => [`${S}/${t}/${t}-${n}-${w}.png`, `${t}: ${n} ${w}`];
await grid([[f('before', 'poster', 1440), f('after', 'poster', 1440)], [f('before', 'live', 1440), f('after', 'live', 1440)]], 1100, 'hero-before-after-1440');
await grid([[f('before', 'poster', 375), f('after', 'poster', 375), f('before', 'live', 375), f('after', 'live', 375)]], 450, 'hero-before-after-375');
for (const n of ['s03-state1', 's02', 's01-uncap']) { await grid([[f('before', n, 1440), f('after', n, 1440)]], 1100, `${n}-1440`); await grid([[f('before', n, 375), f('after', n, 375)]], 450, `${n}-375`); }
