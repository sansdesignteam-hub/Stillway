import { launch } from './lib.mjs'; import fs from 'node:fs';
const SF = process.argv[2], OUT = process.argv[3];
const C = { 's03': [1628, 620], 's08-green': [1410, 533], 's08-blue': [1436, 533], 's08-violet': [1430, 533], 's08-red': [1298, 878] };
const W = 640, H = 440;
const b = await launch(); const p = await (await b.newContext()).newPage();
for (const [name, [cx, cy]] of Object.entries(C)) {
  const img = (f) => `data:image/png;base64,${fs.readFileSync(`${SF}/${f}`).toString('base64')}`;
  const cell = (label, f) => `<div><div class=l>${label}</div><div class=c style="background:url(${img(f)}) -${cx - W / 2}px -${cy - H / 2}px no-repeat"></div></div>`;
  const html = `<style>body{margin:0;background:#222;color:#fff;font:14px sans-serif}.g{display:grid;grid-template-columns:${W}px ${W}px;gap:8px;padding:8px}.c{width:${W}px;height:${H}px}.l{padding:2px 0}</style><div class=g>${cell('Safari BEFORE', `safari-before-${name}-c.png`)}${cell('Chrome BEFORE', `chrome-before-${name}.png`)}${cell('Safari AFTER', `safari-after-${name}-c.png`)}${cell('Chrome AFTER', `chrome-after-${name}.png`)}</div>`;
  await p.setViewportSize({ width: W * 2 + 24, height: (H + 24) * 2 + 24 }); await p.setContent(html); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/g20-${name}.png` });
}
await b.close();
