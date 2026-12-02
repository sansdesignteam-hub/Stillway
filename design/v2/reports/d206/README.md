# D-206 QA 2 Dec: G-22, M-23, G-20 (Developer, Sonnet 5.5)

Branch `MZaimM/dev-d206-qa` (from main `5ec01cb`). Performance cards M-17, M-18, G-21 not touched (postponed by the user).
Commits: (1) G-22 `2800cb9`, (2) M-23 `2688ecd`, (3) G-20 `6c1d455`.

## 1. G-22: S10 panel padding (desktop)
**Cause:** the empty `<p class="fn__note">` (20 px) still took a grid row plus the 16 px gap under the button, and the panel's block padding was 24 px.
**Change (`Finishes.astro`):** `.fn__note:empty { display: none }`; panel padding 32 px on all sides (desktop), tablet 24 px on all sides, phone 16 px on all sides. On desktop the message ("Stillway is a concept project…", after pressing the button) is absolutely placed in the bottom padding, so showing it moves nothing (verified: panel height and button position identical before/after the click, `g22/g22-note-shown-1440x900.png`). Short desktop windows (height ≤ 780 px) tighten the row gaps to 8 px instead of the padding, so the button stays inside the panel (1024×768 would otherwise overflow).
**Numbers (px, top / left / right / panel bottom → button bottom):** `g22/g22-before.jsonl` vs `g22-after.jsonl`.
| size | before | after |
|---|---|---|
| 1512×982, 1440×900, 1280×800 | 24 / 32 / 32 / **60** | 32 / 32 / 32 / **32** |
| 1024×768 | 24 / 32 / 32 / 25 | 32 / 32 / 32 / 32 |
| 768×1024 | 24 / 24 / 24 / 60 | 24 / 24 / 24 / 24 |
| 390×844, 375×667 | 16 / 16 / 16 / 20 | 16 / 16 / 16 / 16 |
Screenshots: `g22/g22-{before,after}-WxH.png`. Button visible at every size.

## 2. M-23: iPhone S09 phone over the text, cut at the bottom
**Cause:** the phone's size (78 svh) and centre (49 % of the screen) did not consider how tall the opening text is; on a short screen the phone's top bezel sat on the second line (gap −4 px at 390×640, −13 px at 375×600). The wrist mask (68 %→90 % of the photo) started *above* the lower bezel (screen ends at 74.5 %, bezel 76 %), so the bottom of the phone melted into the wrist.
**Change:** `App.astro` (phones only): `--hh` also ≤ (100 svh − text bottom − 123 px)/0.702 and `--p-cy` clamped so the phone body starts ≥ 16 px under the text and ends ≥ 12 px above the caption box; the old values are the middle term of the clamp, so a roomy screen is unchanged. `app.ts measure()` sets `--ap-lh` (tallest opening text) on resize/fonts only (no per-frame work). `AppPhone.astro`: on phones ≤ 800 px high the wrist fade starts at 0.77 of the photo (below the bezel) and ends in px (`--ap-fe`) 8 px above the caption's top. No new layers or decodes; the three screens stay painted; transitions unchanged (S09 → S10 crossfade on phones is the plain scroll of D-172, checked at 390×640: `m23/crossfade-S09-S10-390x640-after.png`).
**Emulation:** viewport = visible height (svh), `100lvh` probe patched to svh + 90 px (toolbar); Android 412×915 run with 0 and +56 px.
| | size | gap text → screen top (HR / sleep / recovery) | visible screen bottom | gap screen bottom → caption top |
|---|---|---|---|---|
| before | 390x640 iPhone15-Chrome | -4 / -4 / -4 | 489 of 640 | 56 / 56 / 56 |
| before | 428x700 iPhone12ProMax | 9 / 9 / 9 | 550 of 700 | 55 / 55 / 55 |
| before | 375x600 small | -13 / -13 / -13 | 459 of 600 | 46 / 46 / 46 |
| before | 390x664 Safari | 1 / 1 / 1 | 523 of 664 | 46 / 46 / 46 |
| before | 412x915 Android | 77 / 77 / 77 | 694 of 915 | 126 / 126 / 126 |
| before | 412x915 Android-bar56 | 77 / 77 / 77 | 694 of 915 | 126 / 126 / 126 |
| after | 390x640 iPhone15-Chrome | 23 / 23 / 23 | 517 of 640 | 56 / 56 / 56 |
| after | 428x700 iPhone12ProMax | 24 / 24 / 24 | 565 of 700 | 68 / 68 / 68 |
| after | 375x600 small | 23 / 23 / 23 | 486 of 600 | 47 / 47 / 47 |
| after | 390x664 Safari | 24 / 24 / 24 | 546 of 664 | 51 / 51 / 51 |
| after | 412x915 Android | 77 / 77 / 77 | 694 of 915 | 126 / 126 / 126 |
| after | 412x915 Android-bar56 | 77 / 77 / 77 | 694 of 915 | 126 / 126 / 126 |
Screen top is ≈ 6 px below the bezel top, so the gap to the phone's edge is ≈ 5 px smaller than listed (still ≥ 16 px after: 23–24 px to the screen ⇒ ≈ 17–18 px to the bezel). The whole screen is visible at every iPhone size (bottom above the viewport edge). Strips before/after (three states): `m23/strip-*.png`; raw shots `m23/m23-{before,after}-*.png`; data `m23/m23-{before,after}.json`.
**Android 412×915:** pixel diff before/after, 3 states: 0 pixels differ (`m23/android-pixel-diff.json`).

**Follow-up (PM review): caption on the wrist.** The first version left the caption on the faded wrist. On phones ≤ 800 px high the caption now sits 22 px from the bottom edge (was 50 px) and the fade ends exactly 8 px above its top, so the caption is on plain background in all three states at all four iPhone sizes (`m23/fade-clearance-after.txt`: clearance 8 px at 390×640, 428×700, 375×600, 390×664; Android 412×915 24 px, unchanged). The phone size is unchanged; the phone body still ends ≥ 12 px above the fade end.

## 3. G-20: speckles in the sensor glow (Safari desktop)
**Cause:** the glow is the additive flare sprite (`ring/stage.ts`). Its texture was drawn with canvas 2D `createRadialGradient`. Safari dithers canvas gradients per channel and returns the pixels un-premultiplied, so in the soft edge (alpha of a few 1/255) the dither becomes large dark and coloured specks. Chrome draws no such noise. (The glow code in glow.ts/glowPaint.ts is the background light, not this.)
**Change:** the same picture computed in JS into a `DataTexture` (white RGB constant, only alpha varies: radial stops 1/.85/.22/0 plus the 4 px streak, composited like the canvas). No change in 3D quality, nothing per frame (a 256² texture built once at load, like before).
**Evidence:** `g20/g20-{s03,s08-green,s08-blue,s08-violet,s08-red}.png`, each Safari before | Chrome before / Safari after | Chrome after at the same scroll position (Safari 1222×688 viewport, retina). Safari after matches Chrome.

## Checks (local build)
- D-195 `func.mjs`: 30/33; the 3 failures are the URL-hash expectations that D-204 deliberately replaced (hash follows section, reload keeps place, deep link). `checks/d195-func.txt`.
- D-204 `check.mjs`: 122/122, 0 failed (`checks/d204-check.txt`).
- Shader programs: 34 linked at start, **0 first drawn during scroll** at 1440×900 and 390×844 (`checks/shader-programs.txt`).
- Lighthouse 3 runs: mobile 98 (98/98/98), desktop 100, Accessibility 100, Best Practices 100 (`lighthouse/summary.md`).

## Not provable without a real iPhone (Sans re-tests on production)
- M-23 geometry is emulated: real iOS toolbar sizes, the real line wrapping of the opening text (measured live by `--ap-lh`) and Safari's own `svh`/`lvh` values.
- G-20 verified in Safari desktop only; iOS Safari uses the same WebKit canvas path, so it should be fixed, but not seen.
- Real Android phones with other toolbar heights (the new rules apply only on phones ≤ 800 px high; 412×915 is unchanged pixel for pixel).
- Safari tools used here (`tools/serve-y.mjs`, `sfall.sh`) are local test helpers; nothing of them is in the site.
