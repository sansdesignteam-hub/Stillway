// D-195 M-11 functional checks of the scroll wrapper.  node func.mjs <url>
import { chromium } from 'playwright-core';
const url = process.argv[2];
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const res = []; const ok = (name, pass, info = '') => { res.push({ name, pass: !!pass, info: String(info) }); console.log(pass ? 'PASS' : 'FAIL', name, info); };
const Y = (p) => p.evaluate(() => Math.round(document.querySelector('[data-scroller]').scrollTop));
const live = (p) => p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 });
const settle = async (p) => { let a = -1; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); const y = await Y(p); if (y === a) return y; a = y; } return a; };
const topOf = (p, id) => p.evaluate((id) => { const sc = document.querySelector('[data-scroller]'); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; return Math.round(t.getBoundingClientRect().top + sc.scrollTop + Number(t.dataset.tin || 0) * vh); }, id);
{ // ---- phone
  const ctx = await b.newContext({ viewport: { width: 390, height: 746 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await live(p); await p.waitForTimeout(1500);
  const d = await p.evaluate(() => ({ docScroll: document.documentElement.scrollHeight - innerHeight, bodyScroll: document.body.scrollHeight - innerHeight, winY: scrollY, sc: document.querySelector('[data-scroller]').scrollHeight, canvas: [document.querySelector('[data-ring-canvas]').width, document.querySelector('[data-ring-canvas]').height] }));
  ok('phone: the document has nothing to scroll (address bar cannot move)', d.docScroll <= 0 && d.bodyScroll <= 0, JSON.stringify(d));
  const flick = (x, y, dist) => cdp.send('Input.synthesizeScrollGesture', { x, y, yDistance: -dist, speed: 1200, gestureSourceType: 'touch', preventFling: true });
  await flick(195, 520, 400); ok('phone: touch scroll moves the page', (await Y(p)) > 300, await Y(p));
  ok('phone: window.scrollY stays 0', (await p.evaluate(() => scrollY)) === 0);
  // a touch that starts on the navbar pill, and one that starts on a scene button
  let y0 = await Y(p); await flick(250, 38, -200); ok('phone: a drag that starts on the navbar scrolls the page', (await Y(p)) < y0 - 100, `${y0} -> ${await Y(p)}`);
  await p.evaluate(() => document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(600);
  const cta = await p.evaluate(() => { const a = [...document.querySelectorAll('.scene--hero a, .scene--hero button')].find((e) => e.getBoundingClientRect().width > 40 && getComputedStyle(e).visibility !== 'hidden'); if (!a) return null; const r = a.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
  if (cta) { await flick(cta[0], cta[1], 300); ok('phone: a drag that starts on the hero button scrolls the page', (await Y(p)) > 200, `at ${cta} -> ${await Y(p)}`); }
  // canvas buffer and viewport numbers do not change during a scroll to the end
  const before = await p.evaluate(() => { const c = document.querySelector('[data-ring-canvas]'); return [c.width, c.height, innerHeight, getComputedStyle(document.documentElement).getPropertyValue('--svh')].join(','); });
  for (let i = 0; i < 12; i++) await flick(195, 520, 600);
  const after = await p.evaluate(() => { const c = document.querySelector('[data-ring-canvas]'); return [c.width, c.height, innerHeight, getComputedStyle(document.documentElement).getPropertyValue('--svh')].join(','); });
  ok('phone: canvas buffer and viewport units unchanged while scrolling', before === after, `${before} | ${after}`);
  // menu: open, link, lands on the section
  await p.evaluate(() => document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(500);
  await p.click('[data-menu-open]'); await p.waitForTimeout(500);
  y0 = await Y(p); await flick(195, 520, 300); ok('phone: page does not scroll under the open menu', (await Y(p)) === y0);
  await p.click('.menu__list a[href="#details"]'); const yd = await settle(p); const td = await topOf(p, 'details');
  ok('phone: menu link lands on its section', Math.abs(yd - td) < 3, `${yd} vs ${td}`);
  ok('phone: URL hash follows the section', (await p.evaluate(() => location.hash)) === '#details', await p.evaluate(() => location.hash));
  // reload keeps the place
  await p.reload({ waitUntil: 'load' }); await live(p); await p.waitForTimeout(1200);
  ok('phone: reload keeps the scroll position', Math.abs((await Y(p)) - td) < 3, `${await Y(p)} vs ${td}`);
  // the browser bars follow the section
  const bars = []; for (const id of ['hero', 'why', 'sleep', 'details', 'specs', 'close']) { await p.evaluate((id) => { const sc = document.querySelector('[data-scroller]'); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; sc.scrollTo({ top: t.getBoundingClientRect().top + sc.scrollTop + (Number(t.dataset.tin || 0) + 0.3) * vh, behavior: 'instant' }); }, id); await p.waitForTimeout(500); bars.push(id + ' ' + (await p.evaluate(() => document.querySelector('meta[name=theme-color]').content))); }
  ok('phone: theme-color follows the section', new Set(bars.map((b) => b.split(' ')[1])).size === 3, bars.join(', '));
  ok('phone: no page errors', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{ // ---- phone, deep link in a new tab
  const ctx = await b.newContext({ viewport: { width: 390, height: 746 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.goto(url + '#finishes', { waitUntil: 'load' }); await live(p); await p.waitForTimeout(1500);
  const t = await topOf(p, 'finishes'); ok('phone: deep link #finishes opens on the section', Math.abs((await Y(p)) - t) < 3, `${await Y(p)} vs ${t}`);
  await ctx.close();
}
{ // ---- desktop
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await live(p); await p.waitForTimeout(1500);
  await p.mouse.move(720, 500); await p.mouse.wheel(0, 600); let y = await settle(p); ok('desktop: wheel scrolls (Lenis on the wrapper)', y > 400, y);
  await p.mouse.move(720, 40); await p.mouse.wheel(0, 600); const y2 = await settle(p); ok('desktop: wheel over the navbar scrolls', y2 > y + 400, `${y} -> ${y2}`);
  ok('desktop: Lenis smooths the wheel', await p.evaluate(() => document.querySelector('[data-scroller]').classList.contains('lenis')), '');
  // keyboard with nothing focused
  await p.evaluate(() => { document.activeElement?.blur?.(); document.querySelector('[data-scroller]').scrollTo({ top: 0, behavior: 'instant' }); }); await settle(p);
  await p.keyboard.press('Space'); y = await settle(p); ok('desktop: Space scrolls a page', y > 600, y);
  await p.keyboard.press('ArrowDown'); const y3 = await settle(p); ok('desktop: ArrowDown scrolls', y3 > y, `${y} -> ${y3}`);
  await p.keyboard.press('Shift+Space'); const y3b = await settle(p); ok('desktop: Shift+Space scrolls back', y3b < y3 - 400, `${y3} -> ${y3b}`);
  await p.keyboard.press('End'); const yEnd = await settle(p); const max = await p.evaluate(() => { const s = document.querySelector('[data-scroller]'); return s.scrollHeight - s.clientHeight; }); ok('desktop: End goes to the end', Math.abs(yEnd - max) < 3, `${yEnd} / ${max}`);
  await p.keyboard.press('Home'); ok('desktop: Home goes to the top', (await settle(p)) === 0);
  // navbar link, progress link, logo
  await p.click('.site-nav a[href="#app"]'); let t = await topOf(p, 'app'); y = await settle(p); ok('desktop: navbar link lands on its section', Math.abs(y - t) < 3, `${y} vs ${t}`);
  await p.evaluate(() => document.querySelector('[data-gprog] a[data-id="sleep"]').click()); t = await topOf(p, 'sleep'); y = await settle(p); ok('desktop: progress marker lands on its section', Math.abs(y - t) < 3, `${y} vs ${t}`);
  ok('desktop: progress marks the current section', await p.evaluate(() => document.querySelector('[data-gprog] a.is-on')?.dataset.id === 'sleep'));
  await p.click('.wordmark'); ok('desktop: logo returns to the top', (await settle(p)) === 0);
  // FAQ: link, accordion, keyboard focus
  await p.click('.site-nav a[href="#faq"]'); y = await settle(p); await p.waitForTimeout(600);
  const q = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-cl-q]')].find((b) => b.getAttribute('aria-expanded') !== 'true'); const r = b.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2, vis: r.top > 0 && r.bottom < innerHeight }; });
  ok('desktop: FAQ link shows the questions', q.vis, JSON.stringify(q));
  await p.mouse.click(q.x, q.y); await p.waitForTimeout(500); ok('desktop: FAQ accordion opens', await p.evaluate(() => [...document.querySelectorAll('[data-cl-q]')].filter((b) => b.getAttribute('aria-expanded') === 'true').length === 1));
  // tab into the footer: the page follows the focus
  const yFaq = await Y(p);
  await p.evaluate(() => { const a = [...document.querySelectorAll('.scene--close [data-cl-foot] a')][0]; a?.focus(); }); y = await settle(p); console.log('     footer focus', yFaq, '->', y); ok('desktop: keyboard focus in the footer brings the footer into view', y > max * 0.9, `${y} / ${max}`);
  // skip link
  ok('desktop: the wrapper is not a tab stop', await p.evaluate(() => document.querySelector('[data-scroller]').tabIndex === -1));
  ok('desktop: no page errors', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
{ // ---- reduced motion (no Lenis, no WebGL)
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.mouse.move(720, 500); await p.mouse.wheel(0, 900); await p.waitForTimeout(500); ok('reduced motion: native wheel scroll in the wrapper', (await Y(p)) > 800, await Y(p));
  await p.click('.site-nav a[href="#details"]'); await p.waitForTimeout(800); const t = await topOf(p, 'details'); ok('reduced motion: navbar link lands on its section', Math.abs((await Y(p)) - t) < 3, `${await Y(p)} vs ${t}`);
  ok('reduced motion: html.reduced, no Lenis', await p.evaluate(() => document.documentElement.classList.contains('reduced') && !document.querySelector('.lenis')));
  await ctx.close();
}
{ // ---- no JavaScript: a plain document
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }); const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load' }); await p.mouse.move(720, 500); await p.mouse.wheel(0, 900); await p.waitForTimeout(600);
  const scrolled = await p.screenshot(); await p.mouse.wheel(0, -900); await p.waitForTimeout(600); const top = await p.screenshot();
  ok('no JS: the page is a plain scrolling document', Buffer.compare(scrolled, top) !== 0);
  await ctx.close();
}
await b.close();
console.log(`\n${res.filter((r) => r.pass).length}/${res.length} passed`);
if (process.argv[3]) (await import('node:fs')).writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
