#!/bin/sh
# lh.sh <url> <outDir> <rawDir> — Lighthouse 13.6.0, 3 runs each for mobile and desktop; prints one line per run.
for form in mobile desktop; do
  preset=""; [ "$form" = desktop ] && preset="--preset=desktop"
  for i in 1 2 3; do
    npx -y lighthouse@13.6.0 "$1" $preset --quiet --chrome-flags="--headless=new" --output=json --output-path="$3/$form-$i.json" >/dev/null 2>&1
    node -e '
      const r = require(process.argv[1]); const c = r.categories;
      const s = (k) => Math.round(c[k].score * 100);
      const fails = c.accessibility.auditRefs.filter((a) => a.weight && r.audits[a.id].score === 0).map((a) => a.id);
      console.log(JSON.stringify({ form: process.argv[2], run: +process.argv[3], performance: s("performance"), accessibility: s("accessibility"), bestPractices: s("best-practices"), linkName: r.audits["link-name"].score, buttonName: r.audits["button-name"].score, a11yFails: fails, lcp: Math.round(r.audits["largest-contentful-paint"].numericValue), tbt: Math.round(r.audits["total-blocking-time"].numericValue), cls: +r.audits["cumulative-layout-shift"].numericValue.toFixed(3) }));
    ' "$3/$form-$i.json" $form $i
  done
done
