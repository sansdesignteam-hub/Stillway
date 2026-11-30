// node check.mjs <beforeUrl> <afterUrl> <outDir>
// Footer screenshots before/after, plus href/target/rel/name, tap size, overflow and hover checks. Needs playwright-core.
import { chromium } from 'playwright-core';
const [before, after, out] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
const go = async (p) => {
  await p.evaluate(() => { const t = document.getElementById('close'); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY + (3 + Number(t.dataset.tin || 0)) * document.documentElement.clientHeight, behavior: 'instant' }); });
  await p.waitForTimeout(2500);
};
for (const [w, h, m] of [[1440, 900, false], [375, 812, true], [320, 700, true], [768, 1024, true], [1024, 768, false]]) {
  for (const [tag, url] of [['before', before], ['after', after]]) {
    const full = w === 1440 || w === 375;
    if (tag === 'before' && !full) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 720 ? 2 : 1, isMobile: m, hasTouch: m });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(5000);
    await go(p);
    await p.screenshot({ path: `${out}/${tag}-${w}x${h}.png` });
    const r = await p.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      footerOverflow: [...document.querySelectorAll('[data-cl-foot] *')].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5).length,
      links: [...document.querySelectorAll('[data-cl-foot] .cl__col:not(.cl__menu) a')].map((a) => {
        const q = a.getBoundingClientRect();
        // height of the area that really hits this link, probed down its middle
        let hit = 0;
        for (let y = q.top - 30; y < q.bottom + 30; y++) if (document.elementFromPoint(q.left + q.width / 2, y)?.closest('a') === a) hit++;
        const s = getComputedStyle(a);
        return { text: a.textContent.trim(), href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), name: a.getAttribute('aria-label'), w: Math.round(q.width), hit, top: Math.round(q.top), weight: s.fontWeight, color: s.color };
      }),
    }));
    console.log(JSON.stringify({ tag, size: `${w}x${h}`, ...r, errs }));
    if (tag === 'after' && w === 1440) {
      for (const sel of ['.cl__studio', '.cl__social a']) {
        await p.hover(sel);
        console.log('hover', sel, await p.$eval(sel, (e) => getComputedStyle(e).textDecorationLine));
      }
      await p.screenshot({ path: `${out}/after-1440x900-hover.png` });
      await p.mouse.move(5, 5);
      const order = [];
      await p.focus('.cl__studio');
      for (let i = 0; i < 7; i++) { order.push(await p.evaluate(() => document.activeElement.textContent.trim())); await p.keyboard.press('Tab'); }
      console.log('tab order', order.join(' > '));
    }
    await ctx.close();
  }
}
await b.close();
