# D-194 — new S01 photo, lighting and engraving

Sources (branch `3D-Designer`): GLB `60f7887` (engraving back to the pre-G-18 stroke width), plate, pose
JSON and env `414b183`. Before = `ec0b20a` (D-193).

## Installed

- S01 plate / poster sets rebuilt by `scripts/hero-plate.mjs` (same names, same `sizes`, `srcset` and LCP
  preload). AVIF: desktop 2560 70 KB (D-186: 171), 3840 114 KB (338); sizes in
  `public/hero/plate-s01-sizes.json`.
- `stillway-ring-v2-silver_web.glb`, `s01-pedestal-pose.json` (key position / direction, spill), env
  `hero-env-warm-d194.jpg` (the old `hero-env-warm.jpg` is removed).
- Key colour `#FFC07E` adopted (pose JSON + fallbacks). Tested against `#FFB370`: the live ring's luma
  percentiles and mean colour do not change (polished metal takes almost nothing from a direct light), and
  the poster is rendered with `#FFC07E`.
- Camera, ring pose, `heroBg`, layout, copy: unchanged. Resize and scroll code in `stage.ts`: untouched.

## Live ring tuning (`stage.ts`, S01 at rest only: all of it is scaled by `uRest`)

- The new env alone left the live ring flat: p05/25/50/75/95 21/38/61/140/177 against the poster's
  26/40/64/136/193. Exposure and env strength could not recover the highlights (p95 182 at +0.15 stop), so
  a tone curve in the ring shader maps those points onto the poster's.
- Warm tint `(1.05, 0.99, 0.91)` → `(1.025, 0.995, 0.96)`; wood colours of the lower-band reflection
  re-read from the new photo.
- D-185 rim highlight: gold `(1.0, 0.70, 0.28)` → `(1.0, 0.74, 0.37)`, core `(1.0, 0.91, 0.62)` →
  `(1.0, 0.92, 0.68)`. Position follows the new `lights.key`.

## Ring luma, poster vs live (dev server, sway / highlight / tilt forced off, `tools/onion.mjs`)

p05/25/50/75/95, Developer mask (as D-186).

| | poster | live | mean poster / live | ring IoU | shadow darkening poster / live |
| --- | --- | --- | --- | --- | --- |
| 1440×900@2× | 26/40/64/136/193 | 25/40/64/136/193 | 86 / 89 | 0.975 | 0.253 / 0.261 |
| 375×812@3× | 26/40/64/134/186 | 25/40/64/137/192 | 86 / 89 | 0.970 | 0.251 / 0.255 |
| before, 1440 | 25/44/65/142/193 | 23/44/64/141/188 | | 0.976 | 0.237 / 0.245 |
| before, 375 | 25/44/66/140/187 | 23/44/65/141/188 | | 0.971 | 0.232 / 0.250 |

The brief's target, 26/45/64/139/194 (desktop) and 26/45/65/138/195 (phone), is in the 3D Designer's
script measure; the shipped poster reads lower in this mask at p25 (40) and p75 (136), which agrees with
`s01-d194-numbers.json` (25/40/64/136/194). The live ring is matched to the poster that ships, because that
is what the cross-fade shows. `onion-*.jpg`, `crossfade-strip-*.jpg` (live at 0, 25, 50, 75, 100 %).

## Screens (Chrome with GPU)

- `hero-before-after-{1440,375}.jpg`: poster (WebGL blocked) and 3D after the cross-fade.
- `engraving-100-{1440,375}.png`: device pixels, poster and live.
- `s03-state1-{1440,375}.jpg`, `s03-engraving-100-1440.png`: black ring in S03 state 1. The engraving is
  seen edge-on there, thinner than before, with no broken faces or artefacts visible.
- `s02-*.jpg`, `s01-uncap-*.jpg`: other states with the new GLB.

No console errors or failed requests at either size.

## Lighthouse 13.6.0

Local `npm run build`, both builds on the same static server (`tools/serve.mjs`, brotli), alternated
before / after, `--headless=new`, median of 3. Runs: `lighthouse/runs.json`.

| | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | --- | --- | --- | --- |
| Performance | 96 (96/96/96) | 98 (70/98/98) | 100 (100/100/100) | 100 (100/100/100) |
| Accessibility / Best practices | 95 / 100 | 95 / 100 | 100 / 100 | 100 / 100 |
| FCP | 1.70 s | 1.21 s | 0.29 s | 0.29 s |
| LCP | 2.57 s | 2.34 s | 0.29 s | 0.29 s |
| TBT | 33 ms | 17 ms | 0 ms | 0 ms |
| CLS | 0.032 | 0.004 | 0.014 | 0.014 |

One mobile "after" run scored 70 (TBT 2032 ms); the other two were 98 with TBT 17 ms. The Mac is shared
with other agents (load average 4 – 7). A static local server is not the Vercel CDN.

## Remaining

- The live ring's edges, engraving and reflections are crisper than the poster's, and its mean is about 3
  levels higher: a small sharpening is visible at 100 % during the cross-fade.
- At 100 % the new inward bevel shows a thin bright edge on some letters (the "S") in the live ring; it is
  there with the tone curve off too, so it comes from the GLB.
- Checked in Chrome on this Mac only, not on a real iPhone or Android phone. Not reviewed by the user.
- The source photo `Hero_BG_Stillway_Desk_Lamp_3840x2400.webp` is not copied to this branch; it comes
  with the `3D-Designer` merge.
