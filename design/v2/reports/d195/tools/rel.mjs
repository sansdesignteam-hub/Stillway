// release check: footer at the last stop (inside .scroller), screenshots, navbar ground and name. node rel.mjs <url> <outDir>
import { chromium } from 'playwright-core'; import sharp from 'sharp'; import fs from 'node:fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [W, H] of [[390, 746], [390, 833], [375, 667], [412, 915], [375, 812]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(5000);
  let r;
  for (const [name, back] of [['footer-mid', 0.5], ['footer-end', 0]]) {
    await p.evaluate((back) => { const s = document.querySelector('[data-scroller]'); const vh = document.querySelector('.vh-probe').offsetHeight; s.scrollTo({ top: s.scrollHeight - s.clientHeight - back * vh, behavior: 'instant' }); }, back);
    await p.waitForTimeout(1400); await sharp(await p.screenshot()).resize({ width: W }).png().toFile(`${out}/${W}x${H}-${name}.png`);
  }
  r = await p.evaluate(() => { const box = (s) => document.querySelector(s).getBoundingClientRect(); const n = document.querySelector('[data-nav]'); const g = getComputedStyle(n, '::before'); const cta = document.querySelector('.nav-cta');
    const nav = Math.max(...[...document.querySelectorAll('.nav-burger, .nav-bar')].map((e) => e.getBoundingClientRect().bottom));
    return { navBottom: Math.round(nav), footH: document.querySelector('[data-cl-foot]').offsetHeight, statementTop: Math.round(box('.cl__statement').top), creditTop: Math.round(box('.cl__studio').top), sigTop: Math.round(box('.cl__sig').top), faqCtaBottom: Math.round(document.querySelector('[data-cl-faq] .btn').getBoundingClientRect().bottom), wordBottom: Math.round(box('.cl__word').bottom), under: n.hasAttribute('data-under') ? n.dataset.ground : '-', groundOpacity: g.opacity, groundH: g.height, cta: cta.getAttribute('aria-label') }; });
  console.log(`${W}x${H}`, JSON.stringify(r), 'errors', errs.length); await ctx.close();
}
await b.close();
