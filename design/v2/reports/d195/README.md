# D-195 stage A — mobile scroll performance (M-11, M-21, G-19, M-17)

Developer report for PM 2, 30 Nov 2026. Branch `MZaimM/dev-d195-perf`, code up to `e4af8ee`, merged with D-194 (`Developer` `ce0b6aa`) in `ba4ffc6`. Stage B (M-19, M-20) is not in this branch.

"Before" is production `1ad8147`. "After" is the merged result `ba4ffc6` (D-194 + D-195) unless a table says otherwise.

## Result in short

| Item | Status |
|---|---|
| M-11 address bar / toolbar stays | Built the way ayocin.com does it: the document no longer scrolls, one wrapper does. 33 of 33 functional checks pass. **Not yet seen on a real phone or in the iOS Simulator** (emulation has no browser bars). |
| M-21 / G-19 no heavy work as a section comes in | Shader programs 122 → 34; programs drawn for the first time during the scroll 45 → 0. S09 screens, the S07 frame and the light/dark ramp are painted before they are needed. |
| G-19 no rendering while the ring is still | Already true before this work and still true: 0 WebGL draws per second at rest in every section. The one exception is S01 state 1, the approved breathing loop (60 per second). |
| Per-frame cost on phones | One oversized layer removed (S04 orbit, about 100 MB on a 3× phone), layout reads taken out of the frame in S07 and S10. Main-thread cost per frame was already small and is unchanged within noise. |
| M-17 Safari long press | `user-select` and `touch-callout` off on tracks, canvases, pictures and giant words only. **Not tested in Safari.** |
| Look, copy, timing, order | Unchanged. 129 phone and 132 desktop screenshots compared; see "Same look". |
| PageSpeed | Mobile 98, desktop 100 on the merged build; the production build measured the same way scores 98 / 100. |
| iOS | **Not tested yet.** No iOS Simulator runtime is installed on this Mac; PM 2 runs that check. |

## What the emulation can and cannot show

Two things limit what these numbers prove.

1. **Chrome's phone emulation on this Mac does not reproduce the phone stalls.** On a calm machine, production itself scrolls at 59–60 fps with 0–9 gaps of 100 ms or more, at 4× and 6× CPU throttle. The Mac's GPU compiles a shader in under a millisecond, where a phone takes tens to hundreds. So the before/after fps tables below are close to each other, and the useful evidence is the count of expensive events (programs compiled, programs drawn for the first time, layers), which does not depend on the machine.
2. **The Mac was shared.** Another task rendered in Blender during most of the session (load average 10–87 on 8 cores). The same build gave 0 gaps in one run and 28–171 in the next. Every timing configuration was run twice and the calmer run is reported; both are in `runs/`, with the load at the start of each run in `runs/machine-load.log`.

## Causes found and what changed

### 1. M-11: the page scrolls in a wrapper (`a58f4e9`, `e4af8ee`)

**Cause.** A phone shows and hides its address bar only while the document scrolls, and resizes the viewport as it does.

**Change.** `html` and `body` are fixed and have nothing to scroll. One wrapper (`.scroller`, `overflow-y: auto`, `overscroll-behavior: none`) holds the scroll tracks; Lenis runs on it (`wrapper` / `content`). The stage and the navbar are pinned inside the wrapper by sticky holders with no height, so they sit exactly where they did when they were fixed, and a touch that starts on a button or on the navbar still scrolls the page. This is ayocin.com's structure (checked in DevTools: `html` and `body` `position: fixed; overflow: hidden`, one `.wrapper.lenis` with `overflow-y: auto; overscroll-behavior: none`, sticky and fixed layers inside it).

The canvas already resized only on a width change or a large height change (QA27 M-11, `viewport.ts`); that rule is untouched and no `stage.ts` change was needed for it. Canvas buffer and viewport units stay the same through a full scroll (checked).

Everything that used `window.scrollY` / `window.scrollTo` goes through `scripts/scroll.ts`: section positions, navbar and menu links, progress markers (D-176), deep links, FAQ focus scrolling, the URL hash. Two things the browser used to do for the document are now done by the page: the scroll position after a reload (kept in `sessionStorage`), and keyboard scrolling when nothing is focused (Space, Page Up/Down, Home, End, arrows). Without JavaScript the page is a plain document as before.

`theme-color` and the page background now follow the section (M-17 point 4): Night for dark sections and the S01 photograph, Sand for S07 and S10, Paper otherwise. **The choice of Night for the S01 photograph is mine and needs a yes from PM**; it was Paper everywhere.

**Checks** (`counts/functional-checks.json`, `tools/func.mjs`): document has nothing to scroll; touch scroll works, also from the navbar; canvas buffer unchanged while scrolling; the open menu holds the page; menu, navbar, progress and logo links land on their sections; hash follows the section; deep link `#finishes`; reload keeps the place; FAQ link, accordion and footer focus; Space / Shift+Space / arrows / Home / End; reduced motion; no JavaScript. 33 of 33.

**Side effects to know.** No rubber-band bounce at the top and bottom and no pull-to-refresh inside the page (the same as ayocin.com). The navbar logo's edges antialias differently by less than a pixel (see "Same look").

### 2. M-21 ring: 122 shader programs, 45 of them first drawn during the scroll (`27372a4`)

**Cause.** Since QA27 G-19 a light at intensity 0 was taken out of the scene. That changes the light count, and three.js builds a separate shader for every material for every light count. `renderer.compile` in the idle prewarm only translated and linked those programs; the GPU builds its pipeline at the first draw, and three.js asks each program its uniforms then. That first draw happened in the frame the section came in.

| Phone 390×746, production `1ad8147` | Programs linked | Linked during the scroll | First drawn during the scroll |
|---|---|---|---|
| Scroll starts 12 s after the ring appears | 121 | 0 | **45**: S01 11, S02 5, S03 25, S05 1, S06 3 |
| Scroll starts 1.5 s after the ring appears | 122 | **75** (73 in S01) | **49**: S01 16, S02 5, S03 24, S05 1, S06 3 |
| Desktop 1440×900, 12 s | 122 | 0 | **45** |

These line up with the recordings: S02 "15 stalls, up to 967 ms" on iPhone Chrome and S03 "the ring jumps to 23:10".

**Change.** Every light stays in the scene, so the light counts never change. The shader skips a light whose colour is zero (one patch of three.js's light loop), so the pixels are the same and no dark light is computed. The prewarm now waits for each program's link without blocking, does its first use one program per turn, and draws each variant once into a single pixel of the canvas.

| After (`ba4ffc6`, with the D-194 shader) | Programs linked | Linked during the scroll | First drawn during the scroll |
|---|---|---|---|
| Phone, prewarm finished | 34 | 0 | **0** |
| Phone, scroll starts 1.5 s after the ring appears | 34 | 0 | **0** |
| Desktop | 34 | 0 | **0** |

On a first visit at 4× CPU the preparation ends 4.0 s after navigation start (environments 1.4 s, table 2.3 s, 21 variants prewarmed); `counts/first-visit-idle-after.txt`.

I first tried the simple version, all lights always computed. It cut the programs the same way but raised the ring's GPU time per frame by 35–90 % in several sections, so it was dropped for the shader skip.

**D-194.** The D-194 tone curve lives in the ring materials' own shader patch, so it is part of the programs the prewarm compiles and draws. Measured on the merged build: 0 linked and 0 first drawn during the scroll, S01 included.

### 3. M-21 S09: a phone screen was painted in the frame it appeared (`421d80c`, `f67a08e`)

**Cause.** The screen that was not showing was hidden with `visibility`, so the next one was painted for the first time when the cross-fade began.

**Change.** Around S09 (from half a screen before its connection) all three screens stay painted at opacity 0 on their own layers. The change of screen is a cross-fade of two ready layers. `aria-hidden` keeps the unseen screens away from assistive tech, as `visibility` did. No `display` toggle and no `src` change existed here before either. The charts still animate `width` / `height` in percent; changing that would have risked the look and the layout cost measured is small (0.3 ms per frame).

### 4. M-21 S07: "The everyday." frame grew by layout (`1bedc3e`)

**Cause.** The frame opened to full bleed by `inset` and `border-radius`: a layout of the frame and a repaint of the photo at a new size in every frame of 07 → 08. Nine layout reads per frame on top (word, caption and text sizes).

**Change.** The element is always full bleed and the frame is a `clip-path`. The photo keeps the exact size and place `object-fit: cover` gave it in the fitted frame, through a transform computed from the same formula. Sizes are read once per layout. Strips: `strips/s07-everyday-frame-opens-phone.jpg`, `-desktop.jpg`.

### 5. M-21 light/dark ramp: painted in the frame its transition began (`d5e93db`)

**Cause.** The three-screen ramp of 02 → 03, 05 → 06, 08 → 09 and 10 → 11 (gradient, grain, blend mode) was hidden until its transition started. Those are the entries of S03, S06, S09 and S11, four of the heaviest stalls in the recordings.

**Change.** While no transition runs, the ramp waits just outside the stage in the tone and start position of the next transition down the page, already painted. Scrolling up it is still painted on demand. The Dusk layer and the ring canvas are `visibility: hidden` while they show nothing (S07 and S09 have no ring).

### 6. Per-frame cost (`0e9deef`, `9751c97`)

- **S04 orbit.** A 1 px circle 1720 px across (phones) with `will-change` was one composited layer of the whole circle: about 5160 × 5160 device pixels, roughly 100 MB on a 3× phone. The element is now only the part of the screen the arc can reach, with the same circle drawn inside it.
- **S10 on phones** read the track and the ring area from the layout in every frame, all through S09 and S11 too. Measured once per size now, and again whenever the column changes size.
- **S08** wrote two custom properties per legend row in every frame, also at rest. Written only on change.
- Main-thread style and layout time per frame, from traces: 0.1–0.5 ms before and after in every section (`tools/cputable.mjs`). It was not the bottleneck and I do not claim a gain there.

S11 and S08 were profiled as the brief asks. In Chrome nothing in them stands out per frame; what they share with the other stalls is the ramp (S11) and shader programs (S08: LED light and flare variants), both covered above.

### 7. M-17 Safari long press (`1fec396`)

The stage lets touches through, so a held finger rests on the empty scroll track under it; that is what Safari selected. `user-select: none` and `-webkit-touch-callout: none` are on the tracks, canvases, pictures and giant back words only. Body copy, links and buttons are untouched.

## Timing tables

Full per-section tables for all configurations: [`tables-timing.md`](tables-timing.md). Summary of the calmer run of each:

| Configuration | Site | Mean fps | Sections ≥45 fps | Gaps ≥100 ms | Gaps ≥150 ms | Longest gap | Long tasks (longest) |
|---|---|---|---|---|---|---|---|
| Phone 390×746, CPU 4× | Stillway before | 58.2 | 11/11 | 3 | 1 | 232 ms | 11 (215 ms) |
| | Stillway after | 59.2 | 11/11 | 0 | 0 | 67 ms | 0 |
| | ayocin.com | 59.1 | 12/12 | 0 | 0 | 83 ms | 5 (62 ms) |
| Phone 390×746, CPU 6× | Stillway before | 57.3 | 11/11 | 9 | 2 | 333 ms | 12 (267 ms) |
| | Stillway after | 58.7 | 11/11 | 4 | 0 | 116 ms | 7 (104 ms) |
| | ayocin.com ¹ | 59.0 | – | 5 | 2 | 233 ms | 17 (140 ms) |
| Phone 390×833, CPU 4× | Stillway before | 59.8 | 11/11 | 0 | 0 | 50 ms | 0 |
| | Stillway after | 59.5 | 11/11 | 1 | 0 | 100 ms | 3 (81 ms) |
| | ayocin.com | 57.1 | 11/12 | 3 | 0 | 132 ms | 9 (115 ms) |
| Phone 390×833, CPU 6× | Stillway before | 58.2 | 11/11 | 2 | 0 | 101 ms | 5 (84 ms) |
| | Stillway after | 59.1 | 11/11 | 1 | 0 | 100 ms | 2 (96 ms) |
| | ayocin.com | 58.0 | 12/12 | 5 | 3 | 201 ms | 17 (198 ms) |
| Desktop 1440×900, first visit | Stillway before | 59.9 | 11/11 | 0 | 0 | 67 ms | 0 |
| | Stillway after | 59.8 | 11/11 | 0 | 0 | 51 ms | 1 (60 ms) |
| Desktop, return visit | Stillway before | 59.8 | 11/11 | 1 | 0 | 134 ms | 2 (127 ms) |
| | Stillway after | 59.9 | 11/11 | 0 | 0 | 66 ms | 0 |

¹ ayocin.com eases its touch scroll; at 6× on 390×746 the run reached the time limit (150 s) before the end of the page, so it has no per-section count.

Method (`tools/measure.mjs`): Chrome 158 with the real GPU, DPR 3 for phones and 2 for desktop, one automatic scroll down the whole page, first visit, scrolling starts 2.5 s after the ring appears. Phones: touch drags of 60 % of the screen at 1000 px/s without fling. Stillway takes Chrome's synthesized gesture; ayocin.com ignores it, so it gets the same drag as single touch events. Desktop: wheel at 1500 px/s through Lenis.

Read with care. The before runs were taken about an hour before the after runs, and the differences between them are inside the run-to-run spread on this machine. The desktop window ran at 60 Hz, so the 120 Hz target is not measured here. The four first-visit stalls the brief lists for desktop (S06 twice, S07, S08) did not appear in the calm production run either.

## Same look

`pixel-diff/pixel-diff.txt`. Screenshots at every half screen of every section, compared pixel by pixel (a pixel counts if a channel differs by more than 8 of 255).

| Comparison | Shots | Within 0.05 % | What differs |
|---|---|---|---|
| Phone, production vs D-195 (before the D-194 merge) | 129 | 107 | below |
| Phone, production vs itself (noise floor) | 129 | 127 | S01 only: 0.57–0.63 % |
| Phone, D-194 only vs D-194 + D-195 | 129 | 108 | same list |
| Desktop, D-194 only vs D-194 + D-195 | 132 | 18 | navbar logo in every shot, 0.065–0.07 % |

What differs, all checked by eye:

- **S01 hero, up to 1.6 % on phones and 3.7 % on desktop.** The hero moves by itself (breathing, reflection drift). The same build against itself differs by up to 7.1 % on desktop. `pixel-diff/s01-hero-d194-only-vs-merged.jpg`.
- **Navbar logo, 0.07 % (desktop) and 0.157 % (phone, S07 only).** Sub-pixel antialiasing: the navbar is pinned inside the wrapper, and its logo now lands on whole pixels. It is slightly crisper. `pixel-diff/navbar-logo-zoom-before-after.jpg`.
- **S07 "The everyday." and the photo into S08, up to 0.28 % on phones and 0.6 % on desktop.** The photo is now scaled by the compositor from a slightly larger picture instead of being drawn at the frame's size; edges of fine detail differ by a pixel. Mean difference 0.24 of 255. `pixel-diff/s07-everyday-*-before-after.jpg`.
- **S10 ring on phones, 0.06–0.1 %.** Specular sparkle on the engraving's edges. `pixel-diff/s10-ring-before-after-diffx8.jpg` (difference amplified 8×).

Frame strips at the same scroll positions, before above and after below: `strips/s09-app-screen-change-phone.jpg`, `strips/s07-everyday-frame-opens-phone.jpg`, `strips/s07-everyday-frame-opens-desktop.jpg`, `strips/s02-hero-to-rhythm-phone.jpg`, `strips/s03-sleep-comes-in-phone.jpg`. In the S02 strip the two rows differ in the hero itself: that is D-194 (new photo and ring tone), not D-195.

## Lighthouse

Lighthouse 13.6.0, three runs per preset, same machine and same hour (`lighthouse/`).

| Target | Preset | Performance (runs) | LCP | TBT (runs) | CLS | Accessibility | Best Practices |
|---|---|---|---|---|---|---|---|
| Merged build `ba4ffc6`, served locally | mobile | **98** (98 / 98 / 98) | 2.30 s | 20 ms (91 / 20 / 11) | 0.004 | 95 | 100 |
| | desktop | **100** (100 / 100 / 100) | 0.37 s | 0 ms | 0.009 | 100 | 100 |
| Production build `1ad8147`, served locally | mobile | **98** (98 / 91 / 98) | 2.35 s | 23 ms (23 / 324 / 12) | 0.004 | 95 | 100 |
| | desktop | **100** (100 / 100 / 100) | 0.37 s | 0 ms | 0.012 | 100 | 100 |
| Public production, stillway-two.vercel.app | mobile | **95** (95 / 90 / 100) | 1.54 s | 222 ms (222 / 400 / 43) | 0.000 | 95 | 100 |
| | desktop | **100** (100 / 100 / 100) | 0.30 s | 0 ms | 0.011 | 100 | 100 |

D-193 was mobile 96, desktop 100. `noindex` is still in place (SEO 63).

**Not done as asked: the runs are not on the preview URL.** The branch preview (https://stillway-px9du16gv-sans-brothers.vercel.app, `ba4ffc6`) is behind Vercel login, and the share link the Vercel connector made redirects to the login page, so Lighthouse measured the login page (those runs are discarded). The local runs use the same build output. PM can repeat them on the preview with the bypass cookie used for D-191.

## iOS

**Not tested yet.** `xcrun simctl list` shows device types but no runtime and no devices. PM 2 will check in the Simulator: address bar and toolbar stay, pinned sections do not shift, Safari long press.

## What cannot be proven without a physical phone

- **That the address bar and toolbar stay put** on Android Chrome, iPhone Chrome and iPhone Safari. The structure is ayocin.com's, where they stay in Sans's recordings, but emulation has no browser bars. This is also the test of the brief's guess that bar-driven resizes cause the iPhone Chrome freezes (M-18).
- **The real fps.** The targets (median ≥50 / 45 / 40) are about the phone's GPU. In emulation production already runs at 59–60 fps, so nothing here shows the phone median moved.
- **How long the removed stalls were on a phone.** The count is certain (45 first draws → 0; S09, S07, ramp painted ahead); the milliseconds are the phone's.
- **Sticky pinning on iOS.** The stage and navbar are held by `position: sticky` inside the wrapper. Chrome is smooth; older iOS versions have had jitter with sticky inside an overflow scroller.
- **Safari's bar colour** from `theme-color` (Safari ≤18) or the page background (Safari 26), and the long-press fix.
- **Memory on iPhone.** Keeping the three S09 screens painted costs layer memory around S09; it is limited to that stretch.

If the phone fps is still under target after this, the next candidates need either a device or a design decision, so I left them: the navbar's `backdrop-filter` blur (in a software-GPU proxy, `tools/gpuproxy.mjs`, about 40–50 % of the compositing work in S07, S09 and S11), the full-screen masks that fade copy under the navbar (about 20–35 %), and the canvas pixel ratio on phones (2.5×). The proxy numbers are rough; they say where to look, not how much a phone gains.

## Files touched in the hero / `stage.ts` (for PM 1)

`hero.ts`, `Hero.astro`, `heroBg.ts` and the GLBs are untouched. S01 light values and the desk group in `stage.ts` are untouched. The D-194 merge had no conflicts.

`web-v2/src/scripts/ring/stage.ts`:
- one patch of `THREE.ShaderChunk.lights_fragment_begin` (the shader skips a zero light), next to the existing PCSS patch;
- `lit()` no longer hides a light at intensity 0; the LED bounce light stays in the scene;
- the prewarm step (`warmStep`): waits for the link, first use per program, one 1-pixel draw per variant; the table's contact shadow is part of the variant key;
- `performance.mark` at three points (`stillway:envs-done`, `table-done`, `warm-done`);
- the canvas is `visibility: hidden` while its opacity is 0.

`web-v2/src/components/Stage.astro`: the stage sits in a sticky holder instead of being `position: fixed`; same box on screen.

## Tools

`tools/`: `measure.mjs` (timing runs), `tables.mjs`, `programs.mjs` (WebGL programs linked and first drawn), `layers.mjs` / `layerlist.mjs` (composited layers, draws at rest), `shots.mjs` / `diff.mjs` (same look), `strips.mjs`, `func.mjs` (33 functional checks), `idle.mjs`, `cost.mjs`, `cputable.mjs`, `gpuproxy.mjs`, `inspect.mjs` (how ayocin.com scrolls), `lh.sh` / `lhsum.mjs`, `serve.mjs`. They need `playwright-core`, `sharp` and `lighthouse` installed next to them and Google Chrome.
