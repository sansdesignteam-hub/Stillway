// node check.mjs <url> <outDir> <tag> — the last scroll stop of S11 at phone and tablet sizes, plus
// headline position/alignment, group gaps, tap sizes and overflow. Needs playwright-core.
import { chromium } from 'playwright-core';
const [url, out, tag] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
for (const [w, h] of [[320, 700], [375, 667], [375, 812], [390, 746], [390, 833], [390, 844], [412, 915], [767, 900], [768, 1024]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(4000);
  for (let i = 0; i < 2; i++) { await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(2500); }
  await p.screenshot({ path: `${out}/${tag}-${w}x${h}.png` });
  const r = await p.evaluate(() => {
    const q = (s) => document.querySelector(s).getBoundingClientRect();
    const n = Math.round;
    const cols = [...document.querySelectorAll('.cl__cols > *')].map((e) => e.getBoundingClientRect());
    const st = document.querySelector('.cl__statement');
    return {
      navBottom: n(q('.site-header__inner').bottom), footerHeight: n(q('[data-cl-foot]').height), studioTop: n(q('.cl__studio').top), headlineTop: n(q('.cl__statement').top), headlineLeft: n(q('.cl__statement').left), align: getComputedStyle(st).textAlign,
      cols: cols.map((c) => [n(c.left), n(c.top), n(c.width), n(c.height)]),
      follow: n(q('.cl__follow').top), mailBottom: n(q('.cl__mail').bottom), wordTop: n(q('.cl__word').top), wordBottom: n(q('.cl__word').bottom),
      small: [...document.querySelectorAll('.cl__mail, .cl__social a, .cl__menu a')].map((a) => [a.textContent.trim(), n(a.getBoundingClientRect().left), n(a.getBoundingClientRect().top), n(a.getBoundingClientRect().height)]),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  console.log(JSON.stringify({ tag, size: `${w}x${h}`, ...r, errs }));
  await ctx.close();
}
await b.close();
