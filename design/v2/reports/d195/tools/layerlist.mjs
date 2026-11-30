// which elements own the composited layers at one scroll position.  node layerlist.mjs <url> <w> <h> <dpr> <section> <u> [mobile]
import { chromium } from 'playwright-core';
const [url, W, H, dpr, id, u, mob = '1'] = process.argv.slice(2); const mobile = mob === '1';
const b = await chromium.launch({ headless: false, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-position=0,0', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +dpr, isMobile: mobile, hasTouch: mobile });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => document.documentElement.classList.contains('ring-live'), null, { timeout: 60000 }); await p.waitForTimeout(5000);
let layers = []; cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) layers = e.layers; }); await cdp.send('LayerTree.enable'); await cdp.send('DOM.enable'); await cdp.send('DOM.getDocument', { depth: 0 });
for (const uu of u.split(',')) {
  await p.evaluate(([id, u]) => { const sc = document.querySelector('[data-scroller]'); const Y = () => (sc ? sc.scrollTop : scrollY); const t = document.getElementById(id); const vh = document.querySelector('.vh-probe').offsetHeight; (sc ?? window).scrollTo({ top: t.getBoundingClientRect().top + Y() + (Number(t.dataset.tin || 0) + u) * vh, behavior: 'instant' }); }, [id, +uu]);
  await p.waitForTimeout(2000);
  console.log(`--- ${id} u=${uu}: ${layers.length} layers`);
  for (const l of layers.filter((l) => l.drawsContent).sort((a, b) => b.width * b.height - a.width * a.height)) {
    let name = '?'; if (l.backendNodeId) { try { const { node } = await cdp.send('DOM.describeNode', { backendNodeId: l.backendNodeId }); const at = node.attributes ?? []; const get = (k) => { const i = at.indexOf(k); return i >= 0 ? at[i + 1] : ''; }; name = `${node.localName}${get('id') ? '#' + get('id') : ''}.${get('class').split(' ').slice(0, 3).join('.')}`; } catch {} }
    let why = ''; try { why = (await cdp.send('LayerTree.compositingReasons', { layerId: l.layerId })).compositingReasonIds.join(','); } catch {}
    console.log(`${String(l.width).padStart(5)}x${String(l.height).padEnd(6)} ${(l.width * l.height * 4 * dpr * dpr / 1048576).toFixed(0).padStart(5)}MB ${name.slice(0, 60).padEnd(60)} ${why.slice(0, 90)}`);
  }
}
await b.close();
