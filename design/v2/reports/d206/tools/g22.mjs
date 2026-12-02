import { launch, open, yOf, jump } from './lib.mjs';
const [url, tag] = process.argv.slice(2); const out = process.env.OUT;
const b = await launch();
const rows = [];
for (const [w, h, touch] of [[1512, 982, 0], [1440, 900, 0], [1280, 800, 0], [1024, 768, 0], [768, 1024, 0], [390, 844, 1], [375, 667, 1]]) {
  const p = await open(b, url, w, h, !!touch);
  await jump(p, await yOf(p, 'finishes', 1.0), 2500);
  const m = await p.evaluate(() => { const pn = document.querySelector('.fn__panel'); const r = pn.getBoundingClientRect(); const kids = [...pn.children].filter((e) => getComputedStyle(e).display !== 'none'); const cta = pn.querySelector('.fn__cta').getBoundingClientRect(); const first = pn.firstElementChild.getBoundingClientRect(); const note = pn.querySelector('.fn__note'); const nr = note.getBoundingClientRect(); const cs = getComputedStyle(pn); return { panel: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], padCSS: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft], top: Math.round(first.top - r.top), left: Math.round(first.left - r.left), right: Math.round(r.right - first.right), bottomToButton: Math.round(r.bottom - cta.bottom), noteH: Math.round(nr.height), noteDisplay: getComputedStyle(note).display, ctaVisible: cta.bottom <= innerHeight && cta.top >= 0 }; });
  rows.push({ size: `${w}x${h}`, ...m });
  console.log(JSON.stringify({ size: `${w}x${h}`, ...m }));
  if (out) { const pn = await p.$('.fn__panel'); const bb = await pn.boundingBox(); await p.screenshot({ path: `${out}/g22-${tag}-${w}x${h}.png`, clip: { x: Math.max(0, bb.x - 20), y: Math.max(0, bb.y - 20), width: Math.min(w, bb.width + 40), height: Math.min(h - Math.max(0, bb.y - 20), bb.height + 40) } }); }
  await p.context().close();
}
await b.close();
