// node touch.mjs <url> — when ghost.ts reads the page (touch vs mouse), and a long press that starts
// from stale marks. A read is one task with a getComputedStyle call on every visible section.
// Needs playwright-core and Google Chrome.
import { chromium } from 'playwright-core';
const url = process.argv[2];
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
let failed = 0;
const log = (test, pass, info = {}) => { if (!pass) failed++; console.log(JSON.stringify({ test, pass, ...info })); };
const open = async (opts) => {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__reads = [];
    window.__ev = [];
    const gcs = window.getComputedStyle.bind(window);
    let n = 0;
    window.getComputedStyle = (el, ...a) => {
      if (el.parentElement?.classList.contains('stage__scenes')) { if (!n++) queueMicrotask(() => { window.__reads.push(performance.now()); n = 0; }); }
      return gcs(el, ...a);
    };
    for (const t of ['touchstart', 'touchend', 'mousedown']) window.addEventListener(t, () => window.__ev.push([t, performance.now()]), { capture: true, passive: true });
  });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(6000);
  return [p, await ctx.newCDPSession(p)];
};
const y = (p) => p.evaluate(() => document.querySelector('[data-scroller]').scrollTop);
const jump = async (p, to, ms = 2500) => { await p.evaluate((to) => document.querySelector('[data-scroller]').scrollTo({ top: to, behavior: 'instant' }), to); await p.waitForTimeout(ms); };
// reads between a finger (or button) going down and coming up
const during = (p) => p.evaluate(() => {
  const a = window.__ev.find((e) => e[0] !== 'touchend'), z = window.__ev.findLast((e) => e[0] === 'touchend');
  return { reads: window.__reads.filter((t) => t >= a[1] - 1 && t <= (z ? z[1] : t)).map((t) => Math.round(t - a[1])), heldMs: z ? Math.round(z[1] - a[1]) : null };
});
const clear = (p) => p.evaluate(() => { window.__ev.length = 0; window.__reads.length = 0; });

const [m, cdp] = await open({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
// swipes: fast, slow, and back to back while the page is still moving
const top = await m.evaluate(() => { const s = document.querySelector('[data-scroller]'); return s.scrollHeight - s.clientHeight; });
for (const [label, speed, dist] of [['fast', 1600, 400], ['slow', 250, 250]]) {
  let total = 0, moved = 0;
  const all = [];
  for (const start of [0, 0.15, 0.35, 0.6, 0.85].map((f) => Math.round(f * top))) {
    await jump(m, start);
    await clear(m);
    const y0 = await y(m);
    await cdp.send('Input.synthesizeScrollGesture', { x: 190, y: 480, yDistance: -dist, speed, gestureSourceType: 'touch' });
    const d = await during(m);
    total += d.reads.length;
    all.push(...d.reads);
    moved += (await y(m)) - y0 > dist / 2 ? 1 : 0;
  }
  log(`no read during a ${label} swipe`, total === 0 && moved === 5, { swipes: 5, scrolled: moved, reads: total, atMs: all });
}
await jump(m, 5000);
await clear(m);
for (let i = 0; i < 6; i++) await cdp.send('Input.synthesizeScrollGesture', { x: 190, y: 480, yDistance: -300, speed: 1500, gestureSourceType: 'touch' });
const chain = await m.evaluate(() => window.__reads.length);
log('no read across six swipes in a row', chain === 0, { reads: chain });
await m.waitForTimeout(2500);
const after = await m.evaluate(() => window.__reads.length);
log('reads again once the page is still', after > 0, { reads: after });
// finger held still
await jump(m, 0);
await clear(m);
await cdp.send('Input.synthesizeTapGesture', { x: 8, y: 200, duration: 900, gestureSourceType: 'touch' });
const hold = await during(m);
log('held finger: one read at about 250 ms, before the long press', hold.reads.length === 1 && hold.reads[0] >= 240 && hold.reads[0] < 450, hold);

// long press with every mark gone (the stalest case): invisible text must not be selected
const vh = await m.evaluate(() => document.querySelector('[data-vh]').offsetHeight);
const max = await m.evaluate(() => { const s = document.querySelector('[data-scroller]'); return s.scrollHeight - s.clientHeight; });
let presses = 0, selected = 0;
const wrong = [];
for (let at = 0; at <= max && presses < 60; at += Math.round(vh / 2)) {
  await jump(m, at, 1800);
  // a spot where text nobody can see lies on top once the marks are gone
  const spot = await m.evaluate(() => {
    document.querySelectorAll('[data-ghost]').forEach((e) => e.removeAttribute('data-ghost'));
    const alpha = (e) => { let o = 1; for (; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
    for (let y = 90; y < innerHeight - 20; y += 23) for (let x = 20; x < innerWidth; x += 37) {
      const e = document.elementFromPoint(x, y);
      if (e?.closest('.stage__scenes') && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && alpha(e) < 0.02) return [x, y];
    }
    return null;
  });
  if (!spot) continue;
  presses++;
  await cdp.send('Input.synthesizeTapGesture', { x: spot[0], y: spot[1], duration: 900, gestureSourceType: 'touch' });
  await m.waitForTimeout(200);
  const r = await m.evaluate(() => {
    const alpha = (e) => { let o = 1; for (; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
    const s = getSelection();
    const text = s.toString().trim();
    const el = s.anchorNode?.parentElement;
    s.removeAllRanges();
    return { text, bad: !!text && !!el && alpha(el) < 0.02 };
  });
  if (r.text) selected++;
  if (r.bad) wrong.push([at, spot, r.text.slice(0, 40)]);
}
log('long press over invisible text (marks removed first) selects none of it', presses > 5 && wrong.length === 0, { presses, selectedSomethingVisible: selected, invisible: wrong });

// mouse: read at once on press, as before
const [d] = await open({ viewport: { width: 1440, height: 900 } });
await jump(d, 20000);
await clear(d);
await d.mouse.move(700, 450);
await d.waitForTimeout(100);
await clear(d);
await d.mouse.down();
const md = await d.evaluate(() => ({ down: window.__ev.length, reads: window.__reads.length }));
await d.mouse.up();
log('mouse press reads at once', md.reads === 1, md);
await d.waitForTimeout(2500);
await clear(d);
await d.mouse.move(600, 400);
await d.waitForTimeout(100);
const mv = await d.evaluate(() => window.__reads.length);
log('mouse move over a still page reads', mv >= 1, { reads: mv });
await b.close();
console.log('failed', failed);
