import { chromium } from 'playwright-core';
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
for (const url of process.argv.slice(2)) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 746 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 60000 }).catch((e) => console.log('goto', e.message));
  await p.waitForTimeout(6000);
  const r = await p.evaluate(() => {
    const cs = (e) => { const s = getComputedStyle(e); return { tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 80), pos: s.position, ovY: s.overflowY, ovX: s.overflowX, h: e.clientHeight, sh: e.scrollHeight, inset: s.inset, obs: s.overscrollBehaviorY, ta: s.touchAction, hgt: s.height, tr: s.transform !== 'none' ? 'T' : '', wc: s.willChange }; };
    const scrollers = [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 50; }).slice(0, 6).map((e) => ({ ...cs(e), path: (() => { const out = []; let n = e; while (n && n !== document.documentElement) { out.push(n.tagName + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.split(' ')[0] : '')); n = n.parentElement; } return out.join(' < '); })(), kids: [...e.children].slice(0, 8).map(cs) }));
    const fixed = [...document.querySelectorAll('*')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position)).slice(0, 25).map((e) => ({ ...cs(e), parent: e.parentElement?.tagName + '.' + String(e.parentElement?.className).split(' ')[0] }));
    return { html: cs(document.documentElement), body: cs(document.body), docSH: document.documentElement.scrollHeight, innerH: innerHeight, htmlCls: document.documentElement.className, scrollers, fixed, canvases: [...document.querySelectorAll('canvas')].map((c) => ({ w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight, pos: getComputedStyle(c).position, par: c.parentElement.className })), theme: document.querySelector('meta[name=theme-color]')?.content, viewport: document.querySelector('meta[name=viewport]')?.content, lenis: !!window.lenis || document.documentElement.classList.contains('lenis') };
  });
  console.log(url, JSON.stringify(r, null, 1));
  await ctx.close();
}
await b.close();
