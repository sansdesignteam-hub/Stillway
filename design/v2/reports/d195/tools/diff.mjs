// node diff.mjs <dirA> <dirB> : share of pixels that differ by more than 8/255 in any channel, per shot
import sharp from 'sharp'; import fs from 'node:fs';
const [A, B] = process.argv.slice(2); let worst = 0; const rows = [];
for (const f of fs.readdirSync(A).filter((f) => f.endsWith('.png')).sort()) {
  if (!fs.existsSync(`${B}/${f}`)) { rows.push([f, 'missing']); continue; }
  const a = await sharp(`${A}/${f}`).raw().toBuffer({ resolveWithObject: true }); const b = await sharp(`${B}/${f}`).raw().toBuffer({ resolveWithObject: true });
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) { rows.push([f, `size ${a.info.width}x${a.info.height} vs ${b.info.width}x${b.info.height}`]); continue; }
  let n = 0; const ch = a.info.channels; for (let i = 0; i < a.data.length; i += ch) if (Math.abs(a.data[i] - b.data[i]) > 8 || Math.abs(a.data[i + 1] - b.data[i + 1]) > 8 || Math.abs(a.data[i + 2] - b.data[i + 2]) > 8) n++;
  const pct = (n / (a.data.length / ch)) * 100; worst = Math.max(worst, pct); rows.push([f, pct.toFixed(3) + '%']);
}
const bad = rows.filter((r) => !/%$/.test(r[1]) || parseFloat(r[1]) > 0.05);
console.log(`${rows.length} shots, worst ${worst.toFixed(3)}%, over 0.05%: ${bad.length}`); for (const r of bad) console.log(' ', r.join('  '));
