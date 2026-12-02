import { launch } from './lib.mjs'; 
const S = process.argv[2]; const b = await launch();
// Safari window content ≈ 1698 x 940 css px (from the 2880x1800 screen at 2x): use 1698x940 @2x
for (const [tag, port] of [['before', 4403], ['after', 4402]]) {
  const ctx = await b.newContext({ viewport: { width: 1222, height: 688 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  for (const [id, u, name] of [['sleep', 1, 's03'], ['features', 1, 's08-green'], ['features', 1.5, 's08-blue'], ['features', 2.5, 's08-violet'], ['features', 3, 's08-red']]) {
    await p.goto(`http://localhost:${port}/?s=${id}&u=${u}&t=${name}`); await p.waitForFunction(() => document.title.startsWith('ready'), null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${S}/sf/chrome-${tag}-${name}.png` });
  }
  await ctx.close();
}
await b.close();
