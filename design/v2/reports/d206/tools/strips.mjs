import { launch } from './lib.mjs'; import fs from 'node:fs';
const R = process.argv[2]; const b = await launch(); const p = await (await b.newContext()).newPage();
const d = (f) => 'data:image/png;base64,' + fs.readFileSync(`${R}/${f}`).toString('base64');
const names = [['390x640', 'iPhone15-Chrome'], ['428x700', 'iPhone12ProMax'], ['375x600', 'small'], ['390x664', 'Safari'], ['412x915', 'Android']];
for (const [size, n] of names) {
  const html = `<body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:flex;gap:40px;padding:10px;align-items:flex-start">${['before', 'after'].map((t) => `<div><div style="padding:4px 0"><b>${t}</b> ${size} ${n}</div><div style="display:flex;gap:8px">${[0, 1, 2].map((i) => `<img style="width:${size.startsWith('412') ? 206 : 195}px" src="${d(`m23-${t}-${size}-${n}-s${i}.png`)}">`).join('')}</div></div>`).join('')}</div>`;
  await p.setViewportSize({ width: 1500, height: 900 }); await p.setContent(html); await p.waitForTimeout(300);
  await (await p.$('div')).screenshot({ path: `${R}/strip-${size}-${n}.png` });
}
// Android: pixel diff before/after
const diffs = [];
for (let i = 0; i < 3; i++) { await p.setContent(`<canvas id=c></canvas>`); diffs.push(await p.evaluate(async ([a, b]) => { const L = (s) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; }); const [A, B] = await Promise.all([L(a), L(b)]); const c = document.createElement('canvas'); c.width = A.width; c.height = A.height; const x = c.getContext('2d'); x.drawImage(A, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data; x.clearRect(0, 0, c.width, c.height); x.drawImage(B, 0, 0); const db = x.getImageData(0, 0, c.width, c.height).data; let n = 0, mx = 0; for (let k = 0; k < da.length; k += 4) { const m = Math.max(Math.abs(da[k] - db[k]), Math.abs(da[k + 1] - db[k + 1]), Math.abs(da[k + 2] - db[k + 2])); if (m > 8) n++; if (m > mx) mx = m; } return { diffPixels: n, maxDelta: mx, total: da.length / 4 }; }, [d(`m23-before-412x915-Android-s${i}.png`), d(`m23-after-412x915-Android-s${i}.png`)])); }
console.log(JSON.stringify(diffs)); fs.writeFileSync(`${R}/android-pixel-diff.json`, JSON.stringify(diffs));
await b.close();
