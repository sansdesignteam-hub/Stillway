import { launch, yOf, jump } from './lib.mjs';
const b = await launch();
for (const [w, h, bars] of [[390, 640, 90], [428, 700, 90], [375, 600, 90], [390, 664, 90], [412, 915, 0]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((bars) => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight'); Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { const v = d.get.call(this); return this.style && this.style.height === '100lvh' ? v + bars : v; } }); }, bars);
  const p = await ctx.newPage(); await p.goto('http://localhost:4401/'); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live')); await p.waitForTimeout(1500);
  const out = [];
  for (const u of [1.5, 3.5, 5.5]) { await jump(p, await yOf(p, 'app', u), 2200);
    out.push(await p.evaluate(() => { const hand = document.querySelector('.ap__hand'); const r = hand.getBoundingClientRect(); const m = getComputedStyle(hand).maskImage; const px = [...m.matchAll(/([\d.]+)px/g)].map((x) => +x[1]); const pct = [...m.matchAll(/([\d.]+)%/g)].map((x) => +x[1]); const end = px.length ? px[px.length - 1] : pct[pct.length - 1] / 100 * r.height; const cap = [...document.querySelectorAll('[data-p-right]')].find((e) => parseFloat(getComputedStyle(e).opacity) > 0.5).getBoundingClientRect(); return { fadeEndY: Math.round(r.top + end), captionTop: Math.round(cap.top), clearance: Math.round(cap.top - (r.top + end)), captionBottom: Math.round(cap.bottom), vh: innerHeight }; })); }
  console.log(w + 'x' + h, JSON.stringify(out)); await ctx.close();
}
await b.close();
