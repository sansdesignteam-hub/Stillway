import fs from 'node:fs';
const [dir, ...labels] = process.argv.slice(2);
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const label of labels) for (const preset of ['mobile', 'desktop']) {
  const rows = [1, 2, 3].map((i) => `${dir}/${label}-${preset}-${i}.json`).filter((f) => fs.existsSync(f)).map((f) => { const j = JSON.parse(fs.readFileSync(f, 'utf8')); const a = j.audits, c = j.categories; return { url: j.finalDisplayedUrl, bench: Math.round(j.environment.benchmarkIndex), perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100), fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue, tbt: a['total-blocking-time'].numericValue, cls: a['cumulative-layout-shift'].numericValue, si: a['speed-index'].numericValue }; });
  if (!rows.length) continue; const m = (k) => med(rows.map((r) => r[k]));
  console.log(`| ${label} | ${preset} | **${m('perf')}** (${rows.map((r) => r.perf).join(' / ')}) | ${(m('lcp') / 1000).toFixed(2)} s | ${Math.round(m('tbt'))} ms (${rows.map((r) => Math.round(r.tbt)).join(' / ')}) | ${m('cls').toFixed(3)} | ${(m('fcp') / 1000).toFixed(2)} s | ${(m('si') / 1000).toFixed(2)} s | ${m('a11y')} | ${m('bp')} | ${m('seo')} | ${rows.map((r) => r.bench).join(' / ')} |`);
  if (rows.some((r) => !String(r.url).includes(new URL(rows[0].url).host) || /vercel\.com\/(sso|login)/.test(r.url))) console.log('  WARNING final URL', rows.map((r) => r.url).join(' '));
}
