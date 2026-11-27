// F-07 (D-188): favicon & ikon perangkat dari simbol lockup 03A + lembar pratinjau.
// Jalankan dari root repo. Butuh paket sharp + puppeteer-core dan Google Chrome.
//   NODE_PATH=<node_modules> node design/v2/scripts/meta-favicon.mjs
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const puppeteer = require('puppeteer-core');

const OUT = 'design/assets/v2/meta';
const INK = '#231F20';   // Neutral/900 = Logo/logo-primary (Light)
const PAPER = '#F7F5F0'; // Neutral/50  = Logo/logo-primary (Dark)

const lockup = fs.readFileSync('design/assets/v2/logo/stillway-lockup-03a-dark.svg', 'utf8');
const D = lockup.match(/<path id="Vector" d="([^"]+)"/)[1]; // path simbol, tidak digambar ulang
const BB = { x: 4.7627, y: 5.6988, w: 37.8552, h: 29.9201 }; // getBBox path di atas
const cx = BB.x + BB.w / 2, cy = BB.y + BB.h / 2;
const n = v => +v.toFixed(3);

// Penyederhanaan optis khusus PNG kecil. Elips luar dan dalam tidak diubah.
const t = [0.9135, -0.4068], r = [0.4068, 0.9135];
const move = (s, from, wide, deep) => {
  const to = from.map((v, i) => n(v + wide * t[i] + deep * r[i]));
  const a = from.join(' ');
  if (!s.includes(a)) throw new Error('titik takik tidak ditemukan: ' + a);
  return s.replace(a, to.join(' '));
};
// 32 px: takik dilebarkan ke arah luar +0,6 unit dan diperdalam 1 unit.
let D32 = D;
D32 = move(D32, [29.9618, 23.4316], 0.6, 0);
D32 = move(D32, [31.8243, 27.6149], 0.6, 1);
D32 = move(D32, [29.7225, 28.5507], 0, 1);
D32 = move(D32, [25.9392, 30.2351], 0, 1);
D32 = move(D32, [23.8374, 31.1709], -0.6, 1);
D32 = move(D32, [22.0094, 27.0652], -0.6, 0);
// 16 px: takik miring diganti dua celah tegak 1×3 px pada grid piksel (jarak 2 px).
const D16 = D.replace('L31.8243 27.6149L29.7225 28.5507', '').replace('L25.9392 30.2351L23.8374 31.1709', '');
if (D16.length === D.length) throw new Error('takik 16 px tidak terhapus');
const SLOTS16 = [[7, 10], [10, 9]]; // [kolom, baris] piksel

// size = sisi kanvas; frac = lebar simbol / sisi kanvas
function icon({ size, frac, bg, radius = 0, d = D, slots = [] }) {
  const side = BB.w / frac, x = cx - side / 2, y = cy - side / 2;
  const rect = bg ? `<rect x="${n(x)}" y="${n(y)}" width="${n(side)}" height="${n(side)}" rx="${n(side * radius)}" fill="${bg}"/>` : '';
  const px = side / size;
  const cuts = slots.map(([c, row]) => `<rect x="${n(x + c * px)}" y="${n(y + row * px)}" width="${n(px)}" height="${n(3 * px)}" fill="${bg}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${n(x)} ${n(y)} ${n(side)} ${n(side)}">${rect}<path fill="${INK}" fill-rule="evenodd" d="${d}"/>${cuts}</svg>`;
}

// favicon.svg: tanpa latar, warna mengikuti tema.
const side = BB.w / 0.95;
fs.writeFileSync(`${OUT}/favicon.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(cx - side / 2)} ${n(cy - side / 2)} ${n(side)} ${n(side)}">` +
  `<style>path{fill:${INK}}@media (prefers-color-scheme:dark){path{fill:${PAPER}}}</style>` +
  `<path fill-rule="evenodd" d="${D}"/></svg>\n`);

const png = (name, opt, opaque) => {
  let img = sharp(Buffer.from(icon(opt)));
  if (opaque) img = img.flatten({ background: PAPER }).removeAlpha();
  return img.png({ compressionLevel: 9 }).toFile(`${OUT}/${name}`);
};
await png('favicon-16.png', { size: 16, frac: 0.9375, bg: PAPER, radius: 0.19, d: D16, slots: SLOTS16 });
await png('favicon-32.png', { size: 32, frac: 0.875, bg: PAPER, radius: 0.19, d: D32 });
await png('apple-touch-icon.png', { size: 180, frac: 0.66, bg: PAPER }, true);
await png('icon-192.png', { size: 192, frac: 0.66, bg: PAPER }, true);
await png('icon-512.png', { size: 512, frac: 0.66, bg: PAPER }, true);

// ---------- lembar pratinjau ----------
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage();
const uri = b => 'data:image/png;base64,' + Buffer.from(b).toString('base64');
const file = f => uri(fs.readFileSync(`${OUT}/${f}`));

// favicon.svg dirender Chrome dengan tema diemulasikan (menguji media query asli)
const svgSrc = 'data:image/svg+xml;base64,' + fs.readFileSync(`${OUT}/favicon.svg`).toString('base64');
const svgShot = {};
for (const theme of ['light', 'dark']) {
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
  for (const s of [16, 32, 128]) {
    await page.setViewport({ width: s, height: s });
    await page.setContent(`<body style="margin:0;background:transparent"><img src="${svgSrc}" width="${s}" height="${s}" style="display:block">`, { waitUntil: 'load' });
    svgShot[theme + s] = uri(await page.screenshot({ omitBackground: true }));
  }
}
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
await page.setViewport({ width: 1200, height: 800 });

const BAR = { light: ['#DEE1E6', '#FFFFFF', '#202124'], dark: ['#202124', '#35363A', '#E8EAED'] };
async function tabs(theme, s, src, label) {
  const [strip, tab, text] = BAR[theme];
  await page.setContent(`<body style="margin:0;font:12px -apple-system,sans-serif"><div style="width:250px;height:40px;background:${strip};padding:6px 8px 0;box-sizing:border-box">
  <div style="height:34px;background:${tab};border-radius:8px 8px 0 0;display:flex;align-items:center;gap:8px;padding:0 10px;color:${text};white-space:nowrap">
  <img src="${src}" width="${s}" height="${s}"><span style="flex:1;overflow:hidden">${label}</span><span style="opacity:.6">×</span></div></div>`, { waitUntil: 'load' });
  return uri(await page.screenshot({ clip: { x: 0, y: 0, width: 250, height: 40 } }));
}
const sims = [];
for (const [name, srcFor] of [
  ['favicon.svg · 16', th => [16, svgShot[th + 16]]],
  ['favicon-16.png', () => [16, file('favicon-16.png')]],
  ['favicon-32.png di 16 (retina ½)', () => [16, file('favicon-32.png')]],
  ['favicon.svg · 32', th => [32, svgShot[th + 32]]],
  ['favicon-32.png', () => [32, file('favicon-32.png')]],
]) {
  const row = { name };
  for (const th of ['light', 'dark']) { const [s, src] = srcFor(th); row[th] = await tabs(th, s, src, 'Stillway — Smart Ring'); }
  sims.push(row);
}

const img = (src, w, extra = '') => `<img src="${src}" width="${w}" height="${w}" style="${extra}">`;
const cell = (src, w, cap, extra) => `<figure>${img(src, w, extra)}<figcaption>${cap}</figcaption></figure>`;
const panel = (th, bg, fg) => `<section style="background:${bg};color:${fg}"><h2>Latar ${th === 'light' ? 'terang' : 'gelap'}</h2>
<div class="row">${cell(svgShot[th + 128], 128, 'favicon.svg 128')}${cell(svgShot[th + 32], 32, 'svg 32')}${cell(svgShot[th + 16], 16, 'svg 16')}
${cell(file('favicon-32.png'), 32, '32.png')}${cell(file('favicon-16.png'), 16, '16.png')}
${cell(file('apple-touch-icon.png'), 180, 'apple-touch 180 (mask iOS)', 'border-radius:40px')}${cell(file('icon-192.png'), 192, 'icon-192')}${cell(file('icon-512.png'), 256, 'icon-512 (50%) · maskable', 'border-radius:50%')}</div>
<h3>Perbesaran piksel 8×</h3><div class="row">${cell(svgShot[th + 16], 128, 'svg 16 (bentuk asli)', 'image-rendering:pixelated')}${cell(file('favicon-16.png'), 128, '16.png (optis)', 'image-rendering:pixelated')}${cell(svgShot[th + 32], 256, 'svg 32', 'image-rendering:pixelated')}${cell(file('favicon-32.png'), 256, '32.png', 'image-rendering:pixelated')}</div></section>`;
await page.setContent(`<style>body{margin:0;width:1200px;font:13px -apple-system,sans-serif;background:#fff;color:${INK}}section{padding:28px 32px}h1,h2,h3{margin:0 0 14px;font-weight:600}h1{font-size:20px;padding:24px 32px 0}h2{font-size:15px}h3{font-size:13px;margin-top:22px}
.row{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end}figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:8px}img{display:block}table{border-collapse:collapse}td{padding:5px 20px 5px 0}</style>
<h1>Stillway F-07 — favicon dan ikon perangkat, simbol 03A</h1>${panel('light', PAPER, INK)}${panel('dark', '#0C0906', PAPER)}
<section><h2>Simulasi tab peramban (1×, lalu 3× diperbesar)</h2><table><tr><td></td><td>Tema terang</td><td>Tema gelap</td><td>Terang 3×</td><td></td></tr></table>
${sims.map(s => `<div style="margin-bottom:14px"><div style="margin-bottom:5px">${s.name}</div><div class="row" style="gap:20px;flex-wrap:nowrap;align-items:center">
<img src="${s.light}" width="250" height="40"><img src="${s.dark}" width="250" height="40">
${['light', 'dark'].map(th => `<div style="width:270px;height:120px;overflow:hidden"><img src="${s[th]}" width="750" height="120" style="image-rendering:pixelated;max-width:none"></div>`).join('')}</div></div>`).join('')}</section>`.replace(/<table>.*?<\/table>/, ''), { waitUntil: 'load' });
await page.screenshot({ path: `${OUT}/preview-f07.png`, fullPage: true });
await browser.close();
