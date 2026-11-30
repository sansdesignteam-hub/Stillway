// 100 % (device pixel) crops of the engraving: hero poster + live, S03 state 1
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/zaimmaulana/Orca/workspaces/Smart Ring/Developer/web-v2/package.json')('sharp');
const [S, O] = process.argv.slice(2);
const lab = (t, w) => Buffer.from(`<svg width="${w}" height="36"><rect width="100%" height="100%" fill="#111"/><text x="10" y="24" font-family="Helvetica" font-size="18" fill="#eee">${t}</text></svg>`);
async function row(name, n, w, box) {
  const parts = [];
  let x = 0;
  for (const t of ['before', 'after']) for (const k of n) {
    const [l, tp, cw, ch] = box;
    const buf = await sharp(`${S}/${t}/${t}-${k}-${w}.png`).extract({ left: l, top: tp, width: cw, height: ch }).png().toBuffer();
    parts.push({ input: lab(`${t}: ${k}`, cw), left: x, top: 0 }, { input: buf, left: x, top: 36 });
    x += cw + 10;
  }
  await sharp({ create: { width: x - 10, height: box[3] + 36, channels: 3, background: '#fff' } }).composite(parts).png().toFile(`${O}/${name}.png`);
}
await row('engraving-100-1440', ['poster', 'live'], 1440, [1160, 780, 330, 450]);
await row('engraving-100-375', ['poster', 'live'], 375, [360, 1290, 260, 340]);
await row('s03-engraving-100-1440', ['s03-state1'], 1440, [1960, 480, 220, 620]);
