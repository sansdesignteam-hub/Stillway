// node check.mjs <url> <outDir> — D-204: clean URL, load at the top, selectable text, scrolling.
// Needs playwright-core and Google Chrome.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [url, out = '.'] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
const lines = [];
let failed = 0;
const log = (size, test, pass, info = {}) => {
  if (!pass) failed++;
  const l = JSON.stringify({ size, test, pass, ...info });
  lines.push(l);
  console.log(l);
};

const only = process.env.SIZES?.split(',');
for (const [w, h, touch] of [[1440, 900, false], [1024, 768, false], [375, 667, true], [375, 812, true]].filter(([w, h]) => !only || only.includes(`${w}x${h}`))) {
  const size = `${w}x${h}`;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const wait = (ms) => p.waitForTimeout(ms);
  const state = () => p.evaluate(() => ({ href: location.href, y: Math.round(document.querySelector('[data-scroller]').scrollTop), n: history.length }));
  const jump = async (y) => { await p.evaluate((y) => document.querySelector('[data-scroller]').scrollTo({ top: y, behavior: 'instant' }), y); await wait(900); };
  const topOf = (sel) => p.evaluate((s) => { const e = document.querySelector(s); const sc = document.querySelector('[data-scroller]'); return e.getBoundingClientRect().top + sc.scrollTop + Number(e.dataset.tin ?? 0) * document.querySelector('[data-vh]').offsetHeight; }, sel);
  const load = async (u) => { await p.goto('about:blank'); await p.goto(u, { waitUntil: 'networkidle' }); await wait(3500); };

  await load(url);
  const first = await state();

  // wheel / touch / keyboard scroll
  const cdp = await ctx.newCDPSession(p);
  const swipe = async (x, y, dy) => { await cdp.send('Input.synthesizeScrollGesture', { x, y, yDistance: -dy, gestureSourceType: touch ? 'touch' : 'mouse', speed: 1600 }); await wait(1500); };
  await swipe(Math.round(w / 2), Math.round(h * 0.7), 500);
  const a = await state();
  log(size, touch ? 'touch swipe scrolls' : 'wheel scrolls', a.y > 200, { y: a.y });
  const at = await p.evaluate(() => { const e = [...document.querySelectorAll('.scene h1, .scene h2, .scene p')].find((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).visibility === 'visible' && r.top > 100 && r.bottom < innerHeight && r.width > 40; }); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left + 20), Math.round(r.top + 10), e.textContent.trim().slice(0, 40)]; });
  if (at) { await swipe(at[0], at[1], 400); const c = await state(); log(size, 'scroll starting on text', c.y > a.y + 150, { from: a.y, to: c.y, on: at[2] }); }
  if (!touch) {
    const k0 = await state(); await p.keyboard.press('PageDown'); await wait(1500); const k1 = await state();
    log(size, 'keyboard PageDown scrolls', k1.y > k0.y + 200, { from: k0.y, to: k1.y });
    await p.keyboard.press('Home'); await wait(1500);
    log(size, 'keyboard Home returns to top', (await state()).y < 2);
  }
  log(size, 'URL clean and no history entry after scrolling', !(await state()).href.includes('#') && (await state()).n === first.n, await state());

  // navigation links: land on the section, URL unchanged
  await jump(0);
  const menu = !!(await p.$('[data-menu-open]:visible'));
  const hrefs = !menu ? await p.$$eval('.site-nav a', (as) => as.map((a) => a.getAttribute('href'))) : await p.$$eval('.menu__list a', (as) => as.map((a) => a.getAttribute('href')));
  const linked = menu || (await p.$('.site-nav a:visible'));
  for (const href of linked ? [...hrefs.filter((h) => h !== '#top'), '#top'] : []) {
    if (menu) { await p.click('[data-menu-open]:visible'); await wait(900); await p.click(`.menu__list a[href="${href}"]`); }
    else await p.click(href === '#top' ? '.site-header a[href="#top"]:visible' : `.site-nav a[href="${href}"]`);
    await wait(3000);
    const s = await state();
    const want = href === '#top' ? 0 : await topOf(href);
    log(size, `nav ${href}`, Math.abs(s.y - want) < 4 && !s.href.includes('#') && s.n === first.n, { y: s.y, want: Math.round(want), href: s.href });
  }
  // footer links and Back to top
  const max = await p.evaluate(() => { const s = document.querySelector('[data-scroller]'); return s.scrollHeight - s.clientHeight; });
  for (const sel of ['.cl__menu a[href="#sleep"]', '.cl__menu a.cl__top']) {
    await jump(max); await jump(max);
    await p.click(sel); await wait(3200);
    const s = await state();
    log(size, `footer ${sel}`, s.y < max - 500 && !s.href.includes('#') && s.n === first.n, { y: s.y, href: s.href });
  }
  // skip link
  await load(url);
  await p.focus('.skip-link'); await p.keyboard.press('Enter'); await wait(500);
  const f = await p.evaluate(() => document.activeElement.id);
  log(size, 'skip link focuses #main, no hash', f === 'main' && !(await state()).href.includes('#'), { focus: f, ...(await state()) });

  // reload in the middle
  await jump(Math.round(max / 2));
  const mid = await state();
  await p.reload({ waitUntil: 'networkidle' }); await wait(3500);
  const re = await state();
  log(size, 'reload starts at the top', mid.y > 1000 && re.y === 0 && !re.href.includes('#'), { before: mid.y, after: re.y });
  // old links with a hash
  for (const hash of ['#sleep', '#faq', '#main']) {
    await load(url + hash);
    const s = await state();
    log(size, `open /${hash}`, s.y === 0 && s.href === url, s);
  }
  await p.reload({ waitUntil: 'networkidle' }); await wait(2000);
  log(size, 'reload after hash link', (await state()).y === 0);
  await p.evaluate(() => (location.hash = '#app')); await wait(1500);
  const hc = await state();
  log(size, 'hash typed into the open tab', hc.y === 0 && hc.href === url, hc);

  // every visible text is hit-testable and selectable; every visible control still takes the pointer
  await load(url);
  const bad = new Map();
  const blocked = new Map();
  const ghosts = new Map();
  const blocks = new Map();
  let seen = 0;
  let hidden = 0;
  const vh = await p.evaluate(() => document.querySelector('[data-vh]').offsetHeight);
  for (let y = 0; y <= max + 1; y += Math.round(vh / 2)) {
    await jump(Math.min(y, max));
    const r = await p.evaluate(() => {
      const shown = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e); o *= Number(c.opacity); if (c.visibility === 'hidden' || e.inert) return false; } return o > 0.6; };
      const inView = (x, y) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;
      const name = (e) => e ? `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}` : 'null';
      const root = document.querySelector('[data-scroll-content]');
      const head = document.querySelector('.site-header__inner').getBoundingClientRect().bottom + 16;
      const clipped = (el, x, y) => { for (let e = el; e && e !== root; e = e.parentElement) { if (getComputedStyle(e).overflow !== 'visible') { const r = e.getBoundingClientRect(); if (x < r.left + 2 || x > r.right - 2 || y < r.top + 2 || y > r.bottom - 2) return true; } } return false; };
      const masked = (el, y) => y < head && !el.closest('.site-header');
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const bad = []; let seen = 0;
      for (let n; (n = tw.nextNode()); ) {
        const el = n.parentElement;
        if (!n.textContent.trim() || el.closest('svg, script, style, .vh-probe') || !shown(el)) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const r = rg.getClientRects()[0];
        if (!r || r.width < 2 || r.height < 2) continue;
        const x = r.left + r.width / 2, yy = r.top + r.height / 2;
        if (!inView(x, yy) || clipped(el, x, yy) || masked(el, yy)) continue;
        // clipped away (masked words, screen-reader text)
        const box = el.getBoundingClientRect(); if (box.width < 2 || box.height < 2) continue;
        seen++;
        const hit = document.elementFromPoint(x, yy);
        // a hit on the text itself, its box, or the same control (a button's second label)
        const ctl = el.closest('a, button');
        const ok = hit && (el.contains(hit) || (hit.contains(el) && hit.closest('a, button, p, h1, h2, h3, li, span')) || (ctl && ctl.contains(hit)));
        const sel = getComputedStyle(el).userSelect;
        if (!ok || sel === 'none' || hit.closest('.tracks')) bad.push([`${name(el)} "${n.textContent.trim().slice(0, 30)}"`, `hit ${name(hit)}, user-select ${sel}`]);
      }
      const blocked = [];
      for (const c of root.querySelectorAll('a, button')) {
        const r = c.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (!r.width || !inView(x, y) || clipped(c, x, y) || masked(c, y) || !shown(c) || getComputedStyle(c).pointerEvents === 'none') continue;
        const hit = document.elementFromPoint(x, y);
        if (!c.contains(hit)) blocked.push([`${name(c)} "${(c.getAttribute('aria-label') || c.textContent).trim().slice(0, 30)}"`, name(hit)]);
      }
      // text nobody can see: no selection, and never what the pointer finds
      const alpha = (el) => { let o = 1; for (let e = el; e && e !== root; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
      const ghosts = []; let hidden = 0;
      const tw2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw2.nextNode()); ) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !el.closest('.stage__scenes') || el.closest('svg') || !el.getClientRects().length) continue;
        if (getComputedStyle(el).visibility !== 'visible' || alpha(el) >= 0.02) continue; // under 2 %: not seen
        hidden++;
        if (getComputedStyle(el).userSelect !== 'none') ghosts.push([`${name(el)} "${n.textContent.trim().slice(0, 30)}"`, 'selectable']);
      }
      // a grid over the screen: what the pointer finds is never invisible text, and anything a long
      // press could select there has text of its own (no section-sized blue block, M-17)
      const blocks = [];
      for (let x = 6; x < innerWidth; x += Math.round(innerWidth / 14)) for (let y = head; y < innerHeight; y += 40) {
        const e = document.elementFromPoint(x, y);
        if (!e || !e.closest('.stage__scenes')) continue;
        if (alpha(e) < 0.02 && e.textContent.trim()) ghosts.push([name(e), 'catches the pointer']);
        const own = [...e.childNodes].some((c) => c.textContent.trim() && (c.nodeType === 3 || (c.nodeType === 1 && getComputedStyle(c).display.startsWith('inline'))));
        const r = e.getBoundingClientRect();
        if (getComputedStyle(e).userSelect !== 'none' && !own && r.width * r.height > innerWidth * innerHeight * 0.3 && !e.closest('.ins__card')) blocks // the S05 card was selectable before D-204.push([name(e), `${Math.round(r.width)}x${Math.round(r.height)}`]);
      }
      return { bad, blocked, seen, ghosts, blocks, hidden };
    });
    seen += r.seen;
    hidden += r.hidden;
    for (const [k, v] of r.ghosts) ghosts.set(k, `${v} @${y}`);
    for (const [k, v] of r.blocks) blocks.set(k, `${v} @${y}`);
    for (const [k, v] of r.bad) bad.set(k, `${v} @${y}`);
    for (const [k, v] of r.blocked) blocked.set(k, `${v} @${y}`);
  }
  log(size, 'visible text is hit-testable and selectable at every half screen', bad.size === 0, { checked: seen, bad: [...bad] });
  log(size, 'visible links and buttons are on top', blocked.size === 0, { blocked: [...blocked] });
  log(size, 'invisible text takes no pointer and no selection', ghosts.size === 0, { hiddenSamples: hidden, ghosts: [...ghosts].slice(0, 20) });
  log(size, 'no section-sized block for a long press to select (M-17)', blocks.size === 0, { blocks: [...blocks].slice(0, 20) });

  // S01 hover tilt: story listens on window; moves over the hero's text must reach it
  if (!touch) {
    await load(url);
    const bx = await p.$eval('.hero__statement', (e) => { const r = e.getBoundingClientRect(); return [r.left + 10, r.top + 10]; });
    await p.evaluate(() => { window.__mv = []; window.addEventListener('pointermove', (e) => window.__mv.push(e.target.className)); });
    await p.mouse.move(...bx); await p.mouse.move(bx[0] + 40, bx[1] + 5, { steps: 4 });
    const mv = await p.evaluate(() => window.__mv);
    log(size, 'hover over hero text reaches the tilt listener', mv.some((c) => c.includes('hero__')), { events: mv.length, target: mv.at(-1) });
  }
  // menu opened and closed with its button keeps the position
  if (await p.$('[data-menu-open]:visible')) {
    await jump(Math.round(max / 3));
    const m0 = await state();
    await p.click('[data-menu-open]:visible'); await wait(900); await p.click('.menu__close'); await wait(1200);
    const m1 = await state();
    log(size, 'menu close keeps the position', Math.abs(m1.y - m0.y) < 2, { from: m0.y, to: m1.y });
    await swipe(Math.round(w / 2), Math.round(h * 0.7), 300);
    log(size, 'scrolls on after the menu', (await state()).y > m1.y + 100);
  }

  // drag selection (desktop) / programmatic selection (both)
  const selectIn = async (label, sel, y, shot) => {
    await jump(y); await jump(y); await wait(800);
    const r = await p.evaluate((sel) => {
      const el = [...document.querySelectorAll(sel)].find((e) => { const r = e.getBoundingClientRect(); return r.width > 20 && r.top > 60 && r.bottom < innerHeight && getComputedStyle(e).visibility === 'visible'; });
      if (!el) return null;
      const rg = document.createRange(); rg.selectNodeContents(el);
      const rs = [...rg.getClientRects()];
      getSelection().removeAllRanges(); getSelection().addRange(rg);
      const programmatic = getSelection().toString().trim().slice(0, 60); getSelection().removeAllRanges();
      const hit = document.elementFromPoint(rs[0].left + 4, rs[0].top + rs[0].height / 2);
      return { a: [rs[0].left + 1, rs[0].top + rs[0].height / 2], z: [rs.at(-1).right - 1, rs.at(-1).top + rs.at(-1).height / 2], programmatic, hit: `${hit.tagName.toLowerCase()}.${hit.className}` };
    }, sel);
    if (!r) return log(size, `select ${label}`, false, { error: 'not found' });
    let dragged = '';
    await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.z, { steps: 12 }); await p.mouse.up(); await wait(200);
    dragged = await p.evaluate(() => getSelection().toString().replace(/\s+/g, ' ').trim().slice(0, 60));
    if (shot) await p.screenshot({ path: `${out}/${shot}-${size}.png` });
    await p.evaluate(() => getSelection().removeAllRanges());
    log(size, `select ${label}`, r.programmatic.length > 2 && dragged.length > 2 && !r.hit.includes('track'), { hit: r.hit, dragged });
  };
  await selectIn('S02 text', '.scene--why h2, .scene--why p, .scene--why .why__wide-l', (await topOf('#why')) + h, 'select-s02');
  await selectIn('hero giant word', '.scene--hero p', 0);
  await selectIn('FAQ', '.cl__q, .cl__ain p', await topOf('#faq'), 'select-faq');
  await selectIn('footer', '.cl__mail, .cl__statement', max, 'select-footer');

  // the finish drag area turns the ring and selects nothing
  await jump(await topOf('#finishes')); await wait(800);
  const dz = await p.$eval('[data-fn-drag]', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(...dz); await p.mouse.down(); await p.mouse.move(dz[0] + w * 0.3, dz[1] - 100, { steps: 10 }); await p.mouse.up();
  const ds = await p.evaluate(() => getSelection().toString());
  log(size, 'drag on the finish ring selects nothing', ds === '', { selected: ds.slice(0, 60) });
  // empty spot: nothing selectable under a long press (M-17)
  await jump(0);
  const us = await p.evaluate(() => { const e = document.elementFromPoint(8, innerHeight * 0.2); return [e.className || e.tagName, getComputedStyle(e).userSelect]; });
  log(size, 'empty spot is not selectable (D-195 M-17)', us[1] === 'none', { hit: us[0] });
  if (touch) {
    const press = async (x, y) => { await cdp.send('Input.synthesizeTapGesture', { x, y, duration: 900, gestureSourceType: 'touch' }); await wait(400); const t = await p.evaluate(() => getSelection().toString().replace(/\s+/g, ' ').trim()); await p.evaluate(() => getSelection().removeAllRanges()); return t; };
    await load(url);
    const word = await p.$eval('.hero__statement', (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left + 40), Math.round(r.top + 10)]; });
    const onText = await press(...word);
    const empty = await press(8, Math.round(h * 0.3));
    log(size, 'long press: a word on text, nothing on an empty spot', onText.length < 60 && empty === '', { onText, empty });
  }
  log(size, 'no page errors', errs.length === 0, { errs });
  await ctx.close();
}
await b.close();
fs.writeFileSync(`${out}/check${only ? '-' + only.join('-') : ''}.jsonl`, lines.join('\n') + '\n');
console.log('failed', failed);
