# D-197 — hero → S02: one fade to flat Paper

## Root cause

`.hero__scrim` (black 18 % at the top, 35 % at the bottom) was never animated. The photo faded to Paper
over hero u 2.05–2.8, but the scrim stayed at opacity 1 on top of Paper: a grey top and a dark bottom band
through the end of the hero and S02. It then cut off in one frame when `story.ts` hid the hero scene (S02
no longer current), a bottom-band jump of 78.6 luma. Env, exposure and the ring were not involved.

## Fix

`scripts/sections/hero.ts` writes the same opacity (`1 - seg(u, 2.05, 2.8)`) to the photo and the scrim;
`Hero.astro` marks the scrim `data-h-scrim data-a` (so reduced motion gets the same 300 ms fade as the
photo). No CSS, layout, ring, `stage.ts` or S02 timing change. S02 now shows flat Paper in all its states,
as in `target-paper-end.png`.

## Frames

`strip-1440x900.jpg`, `strip-375x812.jpg` (top: before, bottom: after).

## Mean luma (0–255), left 3 % of the width; top = 12–18 % of the height, bottom = last 5 %

Full sweep for both viewports in `luma.json` (`tools/strips.mjs`). Paper = 245.1.

| frame | 1440 top before → after | 1440 bottom before → after | 375 top before → after | 375 bottom before → after |
|---|---|---|---|---|
| hero u 2 | 20.6 → 20.6 | 37.4 → 37.4 | 21.9 → 21.9 | 58.7 → 58.7 |
| hero u 2.2 | 40.8 → 41.3 | 50.4 → 52.8 | 42.1 → 42.6 | 69.9 → 73.3 |
| hero u 2.4 | 110.1 → 115.7 | 95.2 → 115.4 | 111.1 → 116.8 | 107.3 → 130.1 |
| hero u 2.6 | 185.1 → 202.8 | 143.9 → 199.8 | 185.1 → 202.8 | 147.6 → 204.8 |
| hero u 2.8 | 219.8 → 245.1 | 166.5 → 245.1 | 219.8 → 245.1 | 166.5 → 245.1 |
| why u 0 | 219.8 → 245.1 | 166.5 → 245.1 | 219.8 → 245.1 | 166.5 → 245.1 |
| why u 3 | 219.8 → 245.1 | 166.5 → 245.1 | 219.8 → 245.1 | 166.5 → 245.1 |
| why u 3.4 | 219.8 → 245.1 | 166.5 → 245.1 | 219.8 → 245.1 | 166.5 → 245.1 |
| why u 3.6 | 245.1 → 245.1 | 245.1 → 245.1 | 245.1 → 245.1 | 245.1 → 245.1 |

After: both bands rise to Paper and stay there (largest drop between samples 0.2, from the photo zoom).
Largest step between samples, bottom band: 78.6 before (the cut), 21.6 (1440) / 19.3 (375) after, spread
along the eased fade.

## Checks (local production builds, headed Chrome, Metal)

- Hero rest frame (poster, WebGL blocked) and the ring canvas in S02: pixel diff before/after mean 0.0000,
  max 0–1.
- Reduced motion, 1440 and 375: scrim 1 at hero states 1 and 3, 0 from state 4 (Paper 245.1); no errors.
- Lighthouse, median of 3, before → after: mobile performance 96 → 98 (accessibility 95, best practices
  100; LCP 2.5 → 2.3 s, TBT 58 → 42 ms, CLS 0.004), desktop 100 → 100. The differences are run noise.
- Not tested on a physical phone or in Safari.
