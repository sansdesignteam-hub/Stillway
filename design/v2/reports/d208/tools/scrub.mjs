// node scrub.mjs <label> <safari-scrub.json> : does the video follow the scroll, forwards and backwards?
import fs from 'node:fs';
const [label, f] = process.argv.slice(2); const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const KEYS = [[-0.5, 0], [0, 0.5], [0.7, 3.0], [1.4, 5.6], [1.9, 7.6], [3.5, 11.5]]; const LAST = 275 / 24 - 0.004;
const timeOf = (u) => { if (u <= KEYS[0][0]) return 0; for (let i = 1; i < KEYS.length; i++) { const [u1, t1] = KEYS[i]; if (u <= u1) { const [u0, t0] = KEYS[i - 1]; return Math.min(LAST, t0 + ((u - u0) / (u1 - u0)) * (t1 - t0)); } } return LAST; };
// frames: [now, dt, u, currentTime, seeking, ready]
const F = j.frames; let peak = 0; for (let i = 0; i < F.length; i++) if (F[i][2] > F[peak][2]) peak = i;
const phase = (name, fr, dir) => {
  const mov = fr.filter((x, i) => i > 0 && timeOf(x[2]) !== timeOf(fr[i - 1][2])); // frames in which the target time moved
  if (!mov.length) return `| ${label} | ${name} | no moving frames |`;
  const secs = mov.reduce((a, x) => a + x[1], 0) / 1000;
  let updates = 0, wrong = 0, stall = 0, cur = 0, lagSum = 0, lagMax = 0, prevT = null;
  for (const x of mov) { const t = x[3]; if (prevT !== null) { if (t !== prevT) { updates++; cur = 0; if ((t - prevT) * dir < -0.001) wrong++; } else { cur += x[1]; stall = Math.max(stall, cur); } } prevT = t; const lag = Math.abs(timeOf(x[2]) - t); lagSum += lag; lagMax = Math.max(lagMax, lag); }
  const gaps = mov.filter((x) => x[1] >= 100).length; const worst = Math.max(...mov.map((x) => x[1]));
  return `| ${label} | ${name} | ${secs.toFixed(1)} s | ${(mov.length / secs).toFixed(1)} | ${gaps} | ${Math.round(worst)} ms | ${(updates / secs).toFixed(1)} | ${Math.round(stall)} ms | ${wrong} | ${(lagSum / mov.length * 1000).toFixed(0)} ms / ${(lagMax * 1000).toFixed(0)} ms | ${mov.every((x) => x[5]) ? 'yes' : 'from frame ' + mov.findIndex((x) => x[5])} |`;
};
console.log(`<!-- ${label}: ${j.ua} | viewport ${j.vw}x${j.vh} @${j.dpr} | source ${String(j.src).split('/').pop()} | canPlayType(AV1) "${j.av1}" | /s06/ resources at open: ${JSON.stringify(j.atOpen)} | at end: ${JSON.stringify(j.atEnd)} -->`);
console.log(phase('down (forwards)', F.slice(0, peak + 1), 1)); console.log(phase('up (backwards)', F.slice(peak), -1));
