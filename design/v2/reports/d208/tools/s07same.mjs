// D-204 check follow-up: the "hit-testable text" test samples every half screen. S06 is 3.6 screens shorter, so
// the samples fall on other moments of S07 (u = x.4 instead of x.3): title letters half behind their line mask.
// Same S07 positions on the build before D-208 and after: is the result the same? (S07 code is unchanged.)
import { launch, open, yOf, jump } from './lib.mjs';
const b = await launch(true);
for (const [tag, url] of [['before', 'http://localhost:4405/'], ['after', 'http://localhost:4406/']]) for (const [w, h, touch] of [[1440, 900, false], [375, 812, true]]) {
  const p = await open(b, url, w, h, touch, 1); const out = [];
  for (const u of [2.3, 2.4, 3.4, 4.4]) {
    await jump(p, await yOf(p, 'specs', u), 900);
    out.push(`u ${u}: ` + await p.evaluate(() => { let bad = 0, n = 0; for (const el of document.querySelectorAll('.scene--specs .sp__ch, .scene--specs .lni')) { const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || getComputedStyle(el).visibility !== 'visible') continue; let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; if (o < 0.02) continue; n++; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) bad++; } return `${bad} of ${n} covered`; }));
  }
  console.log(tag, `${w}x${h}`, out.join(' | ')); await p.context().close();
}
await b.close();
