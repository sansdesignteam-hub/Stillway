// node s06shots.mjs <url> <outDir> : S06 states 1-5 at 1440x900 and 390x844 (DPR 2, like the mockups)
import { launch, open, yOf, jump } from './lib.mjs'; import fs from 'node:fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const U = [0, 0.7, 1.4, 1.9, 3.5];
const b = await launch(false);
for (const [name, w, h, touch] of [['desktop-1440x900', 1440, 900, false], ['mobile-390x844', 390, 844, true]]) {
  const p = await open(b, url, w, h, touch, 2);
  for (let i = 0; i < U.length; i++) {
    await jump(p, await yOf(p, 'details', U[i]), 3600);
    const st = await p.evaluate(() => { const v = document.querySelector('[data-d-video]'); return v ? { t: +v.currentTime.toFixed(3), ready: v.classList.contains('is-ready'), src: v.currentSrc.split('/').pop(), rs: v.readyState } : null; });
    console.log(name, i + 1, JSON.stringify(st), p.errs.join('|'));
    await p.screenshot({ path: `${out}/S06-${name}-${i + 1}.png` });
  }
  await p.context().close();
}
await b.close();
