import { launch, open, yOf, jump } from './lib.mjs';
const b = await launch(); const p = await open(b, 'http://localhost:4401/', 1440, 900);
await jump(p, await yOf(p, 'finishes', 1.0), 2500);
const m = () => p.evaluate(() => { const pn = document.querySelector('.fn__panel').getBoundingClientRect(); const c = document.querySelector('.fn__cta').getBoundingClientRect(); const n = document.querySelector('.fn__note').getBoundingClientRect(); return { panelH: pn.height, ctaTop: c.top, note: document.querySelector('.fn__note').textContent, noteTop: n.top, noteBottom: n.bottom, panelBottom: pn.bottom }; });
console.log('before click', JSON.stringify(await m()));
await p.click('.fn__cta'); await p.waitForTimeout(500);
console.log('after click', JSON.stringify(await m()));
const bb = await (await p.$('.fn__panel')).boundingBox(); await p.screenshot({ path: process.argv[2] + '/g22-note-shown-1440x900.png', clip: { x: bb.x - 20, y: bb.y - 20, width: bb.width + 40, height: bb.height + 60 } });
await b.close();
