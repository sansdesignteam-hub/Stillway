import { chromium } from 'playwright-core';
export const launch = (headless = true) => chromium.launch({ headless, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
export const open = async (b, url, w, h, touch = false, dsf) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf ?? (touch ? 2 : 1), isMobile: touch, hasTouch: touch });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.errs = errs;
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 });
  await p.waitForTimeout(1500); return p;
};
// y of section top (+ n viewports, i.e. state n) in the scroller
export const yOf = (p, id, vhs = 0) => p.evaluate(([id, vhs]) => { const sc = document.querySelector('[data-scroller]'); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; return Math.round(t.getBoundingClientRect().top + sc.scrollTop + (Number(t.dataset.tin || 0) + vhs) * vh); }, [id, vhs]);
export const jump = async (p, y, wait = 1800) => { await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
