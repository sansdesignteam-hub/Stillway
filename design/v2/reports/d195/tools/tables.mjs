// turns the measure.mjs runs (ev/*.json) into the markdown tables of the report
//   node tables.mjs <evDir> > tables.md
import fs from 'node:fs';
const dir = process.argv[2];
const N = { hero: 'S01 Hero', why: 'S02 Why', sleep: 'S03 Sleep', activity: 'S04 Activity', insight: 'S05 Insight', details: 'S06 Details', specs: 'S07 Specs', features: 'S08 Features', app: 'S09 App', finishes: 'S10 Finishes', close: 'S11 Close' };
const load = (name) => [1, 2].map((r) => { const f = `${dir}/${name}-r${r}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }).filter(Boolean);
// the calmer of the two runs: this Mac was also rendering in Blender for another task, which adds stalls at random
const best = (runs) => runs.slice().sort((a, b) => a.summary.gaps100 - b.summary.gaps100 || a.summary.worstGapMs - b.summary.worstGapMs)[0];
const cell = (r) => (r ? `${r.fps} | ${r.longTasks}${r.longTasks ? ` (${r.longTaskMaxMs})` : ''} | ${r.worstGapMs}` : '– | – | –');
const sum = (s) => `median ${s.medianFps} fps, mean ${s.fps} fps · sections ≥45 fps ${s.sections45} · gaps ≥100 ms: ${s.gaps100} (${s.gaps100PerMin}/min) · ≥150 ms: ${s.gaps150} · longest gap ${s.worstGapMs} ms · long tasks ${s.longTasks} (max ${s.longTaskMaxMs} ms)`;
let out = '';
out += '## Mobile emulation (Chrome, touch scroll 1000 px/s, DPR 3, first visit)\n\nPer section: mean fps | long tasks (longest, ms) | longest gap between two frames (ms). The calmer of two runs per configuration; both runs are in `runs/`.\n\n';
for (const vp of ['746', '833']) for (const thr of ['4', '6']) {
  const b = load(`mobile-before-390x${vp}-x${thr}`), a = load(`mobile-after-390x${vp}-x${thr}`), y = load(`mobile-ayocin-390x${vp}-x${thr}`);
  if (!b.length || !a.length) continue;
  const B = best(b), A = best(a), Y = y.length ? best(y) : null;
  out += `### 390×${vp}, CPU ${thr}× slower\n\n| Section | Before: fps | long tasks | longest gap | After: fps | long tasks | longest gap |\n|---|---|---|---|---|---|---|\n`;
  for (const id of Object.keys(N)) { const rb = B.rows.find((r) => r.section === id), ra = A.rows.find((r) => r.section === id); out += `| ${N[id]} | ${cell(rb)} | ${cell(ra)} |\n`; }
  out += `\n- **Stillway before:** ${sum(B.summary)}\n- **Stillway after:** ${sum(A.summary)}\n`;
  if (Y) { out += `- **ayocin.com:** ${sum(Y.summary)}\n\n| ayocin.com, twelfth of the page | fps | long tasks | longest gap |\n|---|---|---|---|\n`; for (const r of Y.rows) out += `| ${r.section} | ${cell(r)} |\n`; }
  out += `\nAll runs (gaps ≥100 ms / longest gap ms): before ${b.map((r) => `${r.summary.gaps100} / ${r.summary.worstGapMs}`).join(', ')} · after ${a.map((r) => `${r.summary.gaps100} / ${r.summary.worstGapMs}`).join(', ')}${y.length ? ` · ayocin ${y.map((r) => `${r.summary.gaps100} / ${r.summary.worstGapMs}`).join(', ')}` : ''}\n\n`;
}
out += '## Desktop (Chrome 1440×900, DPR 2, wheel scroll 1500 px/s through Lenis, no throttle)\n\nPer section: mean fps | gaps ≥100 ms | longest gap (ms). The calmer of two runs.\n\n';
for (const visit of ['first', 'return']) {
  const b = load(`desktop-before-${visit}`), a = load(`desktop-after-${visit}`); if (!b.length || !a.length) continue; const B = best(b), A = best(a);
  out += `### ${visit === 'first' ? 'First visit (empty cache, scroll starts 2.5 s after the ring appears)' : 'Return visit (reload with a warm cache)'}\n\n| Section | Before: fps | gaps ≥100 ms | longest gap | After: fps | gaps ≥100 ms | longest gap |\n|---|---|---|---|---|---|---|\n`;
  for (const id of Object.keys(N)) { const rb = B.rows.find((r) => r.section === id), ra = A.rows.find((r) => r.section === id); const c = (r) => (r ? `${r.fps} | ${r.gaps100} | ${r.worstGapMs}` : '– | – | –'); out += `| ${N[id]} | ${c(rb)} | ${c(ra)} |\n`; }
  out += `\n- **Before:** ${sum(B.summary)}\n- **After:** ${sum(A.summary)}\n\nAll runs (gaps ≥100 ms / longest gap ms): before ${b.map((r) => `${r.summary.gaps100} / ${r.summary.worstGapMs}`).join(', ')} · after ${a.map((r) => `${r.summary.gaps100} / ${r.summary.worstGapMs}`).join(', ')}\n\n`;
}
console.log(out);
