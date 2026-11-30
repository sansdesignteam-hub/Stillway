// node check.mjs <beforeUrl> <afterUrl> <outDir>
// Accessible name of the navbar CTA (getByRole + Chrome's accessibility tree) and a header pixel
// comparison before/after at 375 and 1440 px. Needs playwright-core.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const [before, after, out] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const [w, h, m] of [[375, 812, true], [1440, 900, false]]) {
  const shots = {};
  for (const [tag, url] of [['before', before], ['after', after]]) {
    // reduced motion: no WebGL and no breathing loop, so the two shots are comparable
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(3000);
    const header = p.locator('.site-header');
    const cta = p.locator('.site-header .nav-cta');
    const cdp = await ctx.newCDPSession(p);
    const { result } = await cdp.send('Runtime.evaluate', { expression: 'document.querySelector(".site-header .nav-cta")' });
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false });
    shots[tag] = await header.screenshot({ path: `${out}/${tag}-header-${w}.png`, animations: 'disabled', mask: [p.locator('.clock')] });
    console.log(JSON.stringify({
      tag, width: w,
      byRoleExact: await header.getByRole('link', { name: 'Find your size', exact: true }).count(),
      computedName: nodes[0].name?.value ?? '',
      textShown: await cta.locator('.btn__label').first().isVisible(),
      iconHidden: await cta.locator('svg').getAttribute('aria-hidden'),
      box: await cta.boundingBox(),
    }));
    await ctx.close();
  }
  console.log(JSON.stringify({ width: w, headerPixelsIdentical: shots.before.equals(shots.after) }));
}
await b.close();
