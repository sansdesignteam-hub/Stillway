import fs from 'node:fs'; const d = process.argv[2];
console.log('| viewport | CPU | section | before: fps / gaps ≥100 ms / worst gap / long tasks | after: fps / gaps ≥100 ms / worst gap / long tasks |\n|---|---|---|---|---|');
for (const vp of ['mobile-390x746', 'desktop-1440x900']) for (const thr of [4, 6]) {
  const L = (t) => JSON.parse(fs.readFileSync(`${d}/${t}-${vp}-cpu${thr}.json`, 'utf8')); const b = L('before'), a = L('after');
  const cell = (r) => r ? `${r.fps} / ${r.gaps100} / ${r.worstGapMs} ms / ${r.longTasks}${r.longTasks ? ` (max ${r.longTaskMaxMs} ms)` : ''}${r.seconds ? ` · ${r.seconds} s` : ''}` : '-';
  for (const s of ['insight', 'details', 'specs']) console.log(`| ${vp} | ${thr}× | ${s} | ${cell(b.rows.find((r) => r.section === s))} | ${cell(a.rows.find((r) => r.section === s))} |`);
  console.log(`| ${vp} | ${thr}× | whole page | ${cell({ ...b.summary })} · errors ${b.summary.errors.length} | ${cell({ ...a.summary })} · errors ${a.summary.errors.length} |`);
}
