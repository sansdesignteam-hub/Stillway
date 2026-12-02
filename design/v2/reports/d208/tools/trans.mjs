// node trans.mjs <url> <out.jpg> <w> <h> <touch 0|1> <id> <u...> : one strip of the page at the given u of a section
import { launch, open, yOf, jump } from './lib.mjs'; import sharp from 'sharp';
const [url, out, w, h, touch, id, ...us] = process.argv.slice(2);
const b = await launch(false); const p = await open(b, url, +w, +h, touch === '1', 1);
const shots = [];
for (const u of us) { await jump(p, await yOf(p, id, +u), 900); shots.push(await p.screenshot()); }
const cols = Math.min(shots.length, +w > 1000 ? 4 : 8), rows = Math.ceil(shots.length / cols);
await sharp({ create: { width: +w * cols, height: +h * rows, channels: 3, background: '#000' } }).composite(shots.map((s, i) => ({ input: s, left: (i % cols) * +w, top: Math.floor(i / cols) * +h }))).jpeg({ quality: 80 }).toFile(out);
console.log(p.errs.join('|') || 'no page errors'); await b.close();
