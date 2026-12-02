// node copy.mjs <url> — what Selection.toString() gives for each letter-split headline (what copy puts on the
// clipboard when the whole headline is selected), and what a screen reader is given. Expected: the sentence with
// its spaces, once. Scenes out of view are visibility:hidden and ghosted; they are forced visible here so the
// text structure itself is what is tested. Needs playwright-core and Google Chrome.
import { chromium } from 'playwright-core';
const url = process.argv[2];
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal'] });
let failed = 0;
for (const [W, H] of [[1440, 900], [375, 812]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('.why__big, .why__small[data-w-small], .sp__name, .hero__word')) {
      for (let e = el; e; e = e.parentElement) { e.style.visibility = 'visible'; e.removeAttribute('data-ghost'); }
      el.querySelectorAll('[data-ghost]').forEach((g) => g.removeAttribute('data-ghost'));
      const rng = document.createRange();
      rng.selectNodeContents(el);
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(rng);
      const copied = s.toString();
      s.removeAllRanges();
      const name = el.getAttribute('aria-label') ?? el.querySelector('.sr-only')?.textContent ?? '';
      // accessible text: what is not aria-hidden (the label replaces the letters); a space node must not add words
      const clone = el.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      const exposed = (el.getAttribute('aria-label') ?? '') + clone.textContent.trim();
      const letters = el.querySelector('.hero__word-inner');
      out.push({ cls: el.className.split(' ')[0], name, copied: copied.replace(/\n/g, '⏎'), exposed, lettersSelectable: letters ? getComputedStyle(letters).userSelect !== 'none' : null });
    }
    return out;
  });
  for (const x of r) {
    const hero = x.cls === 'hero__word';
    // the hero wordmark: its letters are one flex item each (a column when copied) and not selectable; the name is the sr-only text
    const copyOk = hero ? x.lettersSelectable === false : x.copied === x.name;
    const readOk = hero ? x.exposed === 'Stillway' : x.exposed === x.name;
    if (!copyOk || !readOk) failed++;
    console.log(JSON.stringify({ size: `${W}x${H}`, el: x.cls, pass: copyOk && readOk, name: x.name, copied: x.copied, readerSees: x.exposed, ...(hero ? { lettersSelectable: x.lettersSelectable } : {}) }));
  }
  await ctx.close();
}
await b.close();
console.log('failed', failed);
