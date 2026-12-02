// node m23.mjs <url> <tag> <outDir> [sizes]   emulate iPhone: viewport = visible (svh); 100lvh = svh + bars
import { launch, yOf, jump } from './lib.mjs';
import fs from 'node:fs';
const [url, tag, out, only] = process.argv.slice(2);
const SIZES = [[390, 640, 90, 'iPhone15-Chrome'], [428, 700, 90, 'iPhone12ProMax'], [375, 600, 90, 'small'], [390, 664, 90, 'Safari'], [412, 915, 0, 'Android'], [412, 915, 56, 'Android-bar56']].filter(([w, h, , n]) => !only || only.split(',').includes(`${w}x${h}`) || only.split(',').includes(n));
const b = await launch();
const res = [];
for (const [w, h, bars, name] of SIZES) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((bars) => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight'); Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { const v = d.get.call(this); if (this.style && this.style.height === '100lvh') return v + bars; return v; } }); }, bars);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  const vars = await p.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--svh'), getComputedStyle(document.documentElement).getPropertyValue('--lvh')]);
  const row = { size: `${w}x${h}`, name, svh: vars[0], lvh: vars[1], states: [] };
  const shots = [];
  for (const [i, u] of [[0, 1.5], [1, 3.5], [2, 5.5]]) {
    await jump(p, await yOf(p, 'app', u), 2600);
    const m = await p.evaluate((i) => {
      const r = (e) => { const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right }; };
      const vis = (e) => parseFloat(getComputedStyle(e).opacity) > 0.5;
      const left = [...document.querySelectorAll('[data-p-left]')].find(vis); const txt = left?.querySelector('.ap__ltext'); const tr = txt ? r(txt) : null;
      const right = [...document.querySelectorAll('[data-p-right]')].find(vis); const cr = right ? r(right) : null;
      const sc = r(document.querySelector('[data-p-screen]')); const ph = r(document.querySelector('.ap__phone'));
      const page = [...document.querySelectorAll('[data-p-page]')].find((e) => parseFloat(getComputedStyle(e).opacity) > 0.5);
      // last visible text line inside the screen
      const pagesEl = r(document.querySelector('[data-p-pages]'));
      let lastLabel = null; if (page) { const els = [...page.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim()); const shown = els.map((e) => ({ t: e.textContent.trim().slice(0, 24), ...r(e) })).filter((x) => x.b > x.t && x.t < pagesEl.b); lastLabel = shown.sort((a, b) => b.b - a.b)[0]; }
      return { textBottom: tr && Math.round(tr.b), textLeft: left && Math.round(left.getBoundingClientRect().height), captionTop: cr && Math.round(cr.t), captionBottom: cr && Math.round(cr.b), screenTop: Math.round(sc.t), screenBottom: Math.round(sc.b), screenH: Math.round(sc.b - sc.t), pagesBottom: Math.round(pagesEl.b), photoTop: Math.round(ph.t), photoH: Math.round(ph.b - ph.t), lastLabel: lastLabel && { t: lastLabel.t, bottom: Math.round(lastLabel.b) }, innerH: innerHeight, mask: getComputedStyle(document.querySelector('.ap__hand')).maskImage.slice(0, 80) };
    }, i);
    m.gapTextToScreen = m.textBottom != null ? m.screenTop - m.textBottom : null;
    m.visibleScreenBottom = Math.min(m.screenBottom, h);
    row.states.push(m);
    const file = `${out}/m23-${tag}-${w}x${h}${bars ? '' : ''}-${name}-s${i}.png`; shots.push(file);
    await p.screenshot({ path: file });
  }
  row.errs = errs; res.push(row); console.log(JSON.stringify(row));
  await ctx.close();
}
fs.writeFileSync(`${out}/m23-${tag}.json`, JSON.stringify(res, null, 1));
await b.close();
