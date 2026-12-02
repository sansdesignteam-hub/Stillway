# D-208: S06 is a video played by the scroll (Developer, Fable 5.2)

Branch `MZaimM/dev-d208-s06-video` (from main `dd670e6`). Not merged, not deployed to production.
Commits: (1) `e388506` archive, (2) `0911602` the video section, (3) `92564d4` the ring stage without the
S06 table, (4) `f3d5a73` refinements, (5) this report.

Everything below was measured on a local production build (`astro build`, served by
`tools/serve-r.mjs`, which answers HTTP Range like Vercel does). "Before" is main `dd670e6` built the
same way. Chrome is the installed Google Chrome driven by Playwright; Safari is Safari 27.2 on this Mac.

## What changed

**S06 now**

- One `<video>` whose `currentTime` follows the scroll (through `.scroller`, in story.ts's own frame
  callback; no `window.scrollY`, no ScrollTrigger pin). A 70 ms ease follows the scroll target; a new
  seek is only sent when the previous one has finished, and nothing runs while the page is still.
- Five states, copy from `copy.ts` unchanged: video 0.5 s / 3.0 s / 5.6 s / 7.6 s / 11.5 s at scroll
  0 / 0.7 / 1.4 / 1.9 / 3.5 screens, then half a screen of hold. The fall and the finger (7.6 → 11.5 s)
  get 1.6 of the 3.5 screens.
- **S06 is 5 screens long including the incoming connection (was 8.6).** The whole page is 3.6 screens
  shorter.
- Lazy: no S06 request at page open. The still of the first frame is fetched two sections ahead (with
  the other deferred pictures), the video one section ahead (when S05 or S07 becomes the current
  section). One file only: AV1 if `canPlayType('video/mp4; codecs="av01.0.05M.08"')` is not empty,
  else H.264; the 4:5 crop on upright screens, the 16:9 file otherwise.
- Until a frame is decoded, and if the file fails, the first-frame still shows with the copy.
- Reduced motion: the last-frame still, the last state's copy ("Then, it just fit."), no `<video>`
  element and no mp4 request.
- iOS: `muted`, `playsinline`, `webkit-playsinline`, no autoplay attribute; one `play()` that is
  paused at once after the metadata arrives, repeated on the first tap/touch/key if the browser
  refused it.
- Accessibility: the video box is `aria-hidden`; a visually hidden paragraph carries the existing
  alt strings (`details.alt.ring` + `details.alt.hand`), so no copy was added or changed.
- Transitions: S05 → S06 the 3D ring backs out and fades (gone at 55 % of the connection), then the
  video fades in; S06 → S07 the D-192 crossfade is kept (copy slides up and fades, the picture fades
  and on phones also slides down, all gone at 60 %, then "Through the day." fades in). Strips in
  `transitions/`.

**Removed**

- The 4-step progress bar of S06, the 3D ring in S06, the hand photos (`A-1-hand-left-alpha`,
  `A-1b-hand-with-ring` are no longer imported or built), the CSS stand-in table, the table model
  `public/models/s06-table.glb` and all table code in the ring stage (scene, lights, loader, strip
  upload, contact shadows, render and prewarm branches), the roll / fall / fit animation, the `--wood-*`
  tokens.
- Old code is kept in `web-v2/_archive/s06-3d/` with a README of the rollback steps (not built).

**Left in place on purpose:** the finger proxy, the skin light and the canvas `drop` inside
`ring/stage.ts`. They are part of the ring's own shader and are inert at 0; removing them would change
the ring's shader program for every other section, which the brief rules out.

**Files changed (web-v2)**

| File | Change |
|---|---|
| `src/components/scenes/Details.astro` | rewritten: video box, still, copy, layout for desktop / upright / upright tablet / landscape phone |
| `src/scripts/sections/details.ts` | rewritten: scroll → time, ease, source choice, lazy load, fallbacks, transitions |
| `src/content/sections.ts` | S06 `states 8, hold 0.6` → `states 5, hold 0` |
| `src/scripts/story.ts` | optional `preload` hook per section, called once when the scroll is one section away |
| `src/scripts/sections/specs.ts` | `ringIn: detailsLeaveRing` removed (no 3D ring to carry out of S06); two comments |
| `src/scripts/ring/stage.ts`, `poses.ts`, `model.ts` | table removed |
| `src/styles/global.css` | S06 back layer no longer masked under the navbar (the video runs behind it, as in the mockup) |
| `src/styles/tokens.css` | `--wood-*` removed |
| `public/s06/*` | 4 mp4 + 4 webp, copied from `design/assets/v2/s06-video/web/` |
| `public/models/s06-table.glb` | deleted |
| `_archive/s06-3d/*`, `tsconfig.json` | archive; excluded from type checking |

**Sizes (local build)**

| | before | after |
|---|---|---|
| JS, all chunks | 1,998,832 B (495,967 gz) | 1,993,150 B (494,026 gz) |
| of which `stage` chunk | 838,481 B | 835,215 B |
| of which page script | 162,768 B | 160,352 B |
| CSS | 108,321 B (20,982 gz) | 105,350 B (20,503 gz) |
| `index.html` | 127,091 B (23,307 gz) | 125,033 B (23,010 gz) |
| Table model, fetched by every visitor after load | 491,960 B | 0 |
| Hand photos (8 files built into `_astro`) | built | not built |
| S06 media one visitor downloads | hand photo + table model | one still (12–27 KB) + one mp4: 0.51 MB (phone AV1), 1.02 MB (phone H.264), 0.96 MB (desktop AV1), 2.40 MB (desktop H.264) |
| Transferred at page open (Chrome, 8 s at the top) | n/a | desktop 1005 KB, phone 924 KB, none of it S06 |

## 1. Screenshots against the mockups

`compare/compare-{desktop-1440x900,mobile-390x844}-{1..5}.jpg`: mockup | build | difference ×4. Raw
shots in `shots/`. Both at device pixel ratio 2, like the mockups.

| size | state | pixels differing by more than 16/255 | mean difference (0–255) |
|---|---|---|---|
| desktop 1440×900 | 1 | 0.14 % | 2.91 |
| desktop 1440×900 | 2 | 0.28 % | 2.82 |
| desktop 1440×900 | 3 | 3.33 % | 4.28 |
| desktop 1440×900 | 4 | 1.16 % | 2.60 |
| desktop 1440×900 | 5 | 1.40 % | 3.16 |
| phone 390×844 | 1 | 0.43 % | 1.95 |
| phone 390×844 | 2 | 1.06 % | 2.33 |
| phone 390×844 | 3 | 4.15 % | 3.85 |
| phone 390×844 | 4 | 1.34 % | 1.86 |
| phone 390×844 | 5 | 1.86 % | 2.89 |

Notes on what differs:

- **Copy position:** every text line is within 1 device pixel (0.5 CSS px) of the mockup, measured as
  the first and last dark row and column of each line (e.g. phone state 2: mockup lines at y 277–342,
  396–423, 444–471, 492–519; build 278–343, 397–424, 445–472, 493–520; left and right edges
  identical). Line counts match: desktop 2 / 2 / 1, phone 3 / 3 / 2.
- **Video frame:** the residue in states 3–5 is the moving subject. The mockup's frames were cut by
  hand from the source; the build shows the AV1 frame at 5.6 s / 7.6 s / 11.454 s (the last frame
  starts at 11.458 s). The ring and hand are in the same place to within a few pixels.
- The rest is compression noise of the video against the mockup's frame.

Other sizes (not in the mockups, checked by eye, strips in `extra/size-*.jpg`): phones 360×640,
375×667, 430×932; tablets 768×1024 and 820×1180 upright, 1024×768 on its side; desktop 1024×768 and
1920×1080; a phone on its side 667×375. See "Decisions for PM" for the two cases that needed a rule of
their own.

## 2. Lazy loading

Chrome, full tables in `network/net-chrome-av1.md` and `network/net-chrome-h264.md` (the second with
AV1 switched off through a patched `canPlayType`, to see the H.264 path in Chrome).

| browser | size | /s06/ requests at page open | first S06 request | mp4 requested | mp4 bytes transferred / file size |
|---|---|---|---|---|---|
| Chrome (AV1) | desktop 1440×900 | 0 | still at S04, mp4 at S05 | 1: `s06-desktop-1080-av1.mp4` | 960,810 / 960,547 |
| Chrome (AV1) | phone 390×844 | 0 | still at S04, mp4 at S05 | 1: `s06-mobile-4x5-av1.mp4` | 510,765 / 510,502 |
| Chrome, AV1 off | desktop 1440×900 | 0 | still at S04, mp4 at S05 | 1: `s06-desktop-1080-h264.mp4` | 2,399,446 / 2,399,180 |
| Chrome, AV1 off | phone 390×844 | 0 | still at S04, mp4 at S05 | 1: `s06-mobile-4x5-h264.mp4` | 1,016,051 / 1,015,785 |
| Chrome, reduced motion | desktop 1440×900 | 0 | `s06-desktop-last.webp` at S04 | 0 | 0 |
| Safari 27.2 (no AV1 on this Mac: `canPlayType` → "") | desktop 1224×690 | 0 | still and mp4 when S05 was reached | 1: `s06-desktop-1080-h264.mp4` | two requests for the one file: `bytes=0-1` (Safari's probe), then `bytes=0-2399179` = the whole 2,399,180 B |

Safari's requests are the server's own log (`safari/requests-safari-desktop.jsonl`) plus the page's
resource timing at open and at the end (`safari/scrub-safari-desktop.json`, `atOpen: []`).
Not measured: Safari at a phone size (Safari desktop cannot be sized or throttled from a script here;
the phone path in Safari is the real iPhone test).

## 3. Scroll smoothness, S05 → S06 → S07

`tools/measure.mjs` from D-195 (a scripted scroll down the whole page: touch drags on the phone size,
wheel on desktop), Chrome with CPU throttle, first visit. Each cell: fps / gaps ≥ 100 ms / worst gap /
long tasks. JSON in `runs/`.

| viewport | CPU | section | before | after |
|---|---|---|---|---|
| phone 390×746 | 4× | S05 insight | 59.8 / 0 / 33 ms / 0 | 59.8 / 0 / 33 ms / 0 |
| phone 390×746 | 4× | **S06 details** | 60 / 0 / 18 ms / 0 | 60 / 0 / 18 ms / 0 |
| phone 390×746 | 4× | S07 specs | 59.9 / 0 / 32 ms / 0 | 60 / 0 / 18 ms / 0 |
| phone 390×746 | 6× | S05 insight | 59.6 / 0 / 33 ms / 0 | 59.4 / 0 / 35 ms / 0 |
| phone 390×746 | 6× | **S06 details** | 59.4 / 0 / 84 ms / 1 (73 ms) | 59.8 / 0 / 32 ms / 0 |
| phone 390×746 | 6× | S07 specs | 59.9 / 0 / 33 ms / 0 | 60 / 0 / 19 ms / 0 |
| desktop 1440×900 | 4× | S05 insight | 60 / 0 / 18 ms / 0 | 60 / 0 / 18 ms / 0 |
| desktop 1440×900 | 4× | **S06 details** | 59.9 / 0 / 34 ms / 0 | 60 / 0 / 18 ms / 0 |
| desktop 1440×900 | 4× | S07 specs | 60 / 0 / 18 ms / 0 | 60 / 0 / 18 ms / 0 |
| desktop 1440×900 | 6× | S05 insight | 60 / 0 / 19 ms / 0 | 60 / 0 / 18 ms / 0 |
| desktop 1440×900 | 6× | **S06 details** | 60 / 0 / 19 ms / 0 | 60 / 0 / 18 ms / 0 |
| desktop 1440×900 | 6× | S07 specs | 58.6 / 0 / 98 ms / 1 (121 ms) | 60 / 0 / 18 ms / 0 |

Which files: 4× = `runs/pass2-4x-back-to-back/` (before and after run one after the other); 6× before =
`runs/pass1/before-*-cpu6.json`, 6× after = `runs/pass1/after-*-cpu6.json` (final build).

**Runs that were not clean, reported as they are:**

- The first 4× pass of the final build (`runs/disturbed/`) had frame gaps in every section, including
  ones this work does not touch (S07: 9 gaps on the phone size; whole page 37), with **zero long
  tasks**: frames were late without the page's main thread being busy. It ran directly after twelve
  Lighthouse runs. Repeated back to back with the old build, both are clean in S05–S07 (table above).
- In those repeats one stray gap without a long task still appeared per run, on the old build as well
  (before: 133 ms and 200 ms in S04; after: 249 ms in S08 on the phone size, none on desktop). I read
  these as this Mac's compositor, not the page, but they are in the JSON.
- One earlier 6× desktop run of commit (3) had a 168 ms gap with a 167 ms long task in S05, where the
  video starts loading. Looked at separately with `tools/loaf.mjs` (long animation frames while
  entering S05 at 6×, twice): no long frame at `loadstart` … `canplay`; a repeat of the full run had
  none (`runs/pass1/after-run2-desktop-1440x900-cpu6.json`: S05 59.5 fps, worst 35 ms). Not reproduced.

**Does the video itself keep up?** The page's fps does not show whether new video frames appear, so
`tools/serve-safari.mjs` drives the scroll from the end of S05 through S06 into S07 and back at 0.55
screens per second and records `currentTime` every frame.

| run | direction | page fps | gaps ≥ 100 ms | video frames shown per s | longest stretch without a new frame | steps in the wrong direction | video behind the scroll, mean / max |
|---|---|---|---|---|---|---|---|
| Safari 27.2 desktop, H.264 | forwards | 59.9 | 0 | 54.1 | 134 ms | 0 | 125 ms / 178 ms |
| Safari 27.2 desktop, H.264 | backwards | 58.8 | 0 | 53.3 | 45 ms | 0 | 127 ms / 187 ms |
| Chrome 390×746, CPU 1×, AV1 | forwards | 60.0 | 0 | 54.3 | 133 ms | 0 | 125 ms / 194 ms |
| Chrome 390×746, CPU 1×, AV1 | backwards | 60.0 | 0 | 53.8 | 50 ms | 0 | 125 ms / 175 ms |
| Chrome 390×746, CPU 4×, AV1 | forwards | 59.9 | 0 | 54.4 | 117 ms | 0 | 125 ms / 177 ms |
| Chrome 390×746, CPU 4×, AV1 | backwards | 59.6 | 0 | 53.0 | 67 ms | 0 | 126 ms / 321 ms |
| Chrome 390×746, CPU 6×, AV1 | forwards | 60.0 | 0 | 54.5 | 133 ms | 0 | 125 ms / 176 ms |
| Chrome 390×746, CPU 6×, AV1 | backwards | 60.0 | 0 | 54.1 | 50 ms | 0 | 125 ms / 176 ms |
| Chrome 1440×900, CPU 1×, AV1 | forwards | 59.7 | 0 | 44.0 | 167 ms | 0 | 132 ms / 502 ms |
| Chrome 1440×900, CPU 1×, AV1 | backwards | 60.0 | 0 | 46.1 | 67 ms | 0 | 129 ms / 286 ms |
| Chrome 1440×900, CPU 4×, AV1 | forwards | 59.5 | 0 | 35.1 | 134 ms | 0 | 135 ms / 214 ms |
| Chrome 1440×900, CPU 4×, AV1 | backwards | 59.9 | 0 | 34.0 | 100 ms | 0 | 137 ms / 366 ms |
| Chrome 1440×900, CPU 6×, AV1 | forwards | 60.0 | 0 | 37.0 | 116 ms | 0 | 133 ms / 213 ms |
| Chrome 1440×900, CPU 6×, AV1 | backwards | 60.0 | 0 | 39.1 | 49 ms | 0 | 132 ms / 244 ms |

Reading it:

- The video is 24 fps, so at this scroll speed it has about 13–24 distinct frames per second to show;
  every run shows more updates per second than that, in both directions, and never steps the wrong way.
- The video trails the scroll by about 125–135 ms on average. Roughly 70 ms of that is the ease the
  brief asks for; the rest is the decoder. The "longest stretch without a new frame" of 115–167 ms
  going forwards is at the very start, where the video time moves slowly (0 → 0.5 s over half a screen).
- Desktop Chrome decodes the 1080p AV1 at 34–46 seeks per second here against 54 for the phone file.
  CPU throttle does not slow the decoder (it only slows the page's own script), so these numbers say
  little about a slow phone's video decoder: that is a real-device question.
- Two Chrome 1× runs made while another test was running in parallel showed one 416–550 ms frame gap
  at the moment the video box first becomes visible. Four repeats with nothing else running had no
  gap ≥ 60 ms (the two listed per size are those repeats: `safari/scrub-chrome-*-cpu1-run{1,2}.json`).
  I could not reproduce it, so I cannot rule out a first-display cost on a busy device.
- These scrub runs were recorded on commit (3) plus the settle fix; commit (4) changed layout rules and
  added one event listener, not the scrub loop. Section 3's first table and sections 1, 2, 5 are from
  the final build.

## 4. Safari desktop

`safari/safari-desktop-strip-forwards-backwards.jpg`: one screen capture per second while the script
scrolls S05 → S06 → S07 and back (Safari 27.2, 1224×690, H.264). Read left to right, top to bottom:
all five states forwards, the crossfade to S07, then the same backwards to S05. Numbers in the table
above: 54 new video frames per second in both directions, 0 gaps ≥ 100 ms, 0 steps in the wrong
direction. Raw per-frame data: `safari/scrub-safari-desktop.json`.

`safaridriver` was not needed (and not enabled): the test page is served by a local helper that
injects the scroll script, and the page was opened with `open -a Safari`.

## 5. Checks

| Check | Result |
|---|---|
| Shader programs (`tools` from D-195 `programs.mjs`) | 1440×900: 32 linked before the scroll, **0 linked and 0 first drawn during the scroll**. 390×844: 32 / **0 / 0**. (Before D-208: 34 linked; the two fewer are the table's.) `checks/shader-programs.txt` |
| D-195 `func.mjs` | 30 of 33, the same as D-206: the 3 failures are the hash expectations D-204 replaced on purpose (hash follows section, reload keeps place, deep link). `checks/d195-func.txt` |
| D-204 `check.mjs` | **118 of 122.** The 4 failures are one test at each of the four sizes: "visible text is hit-testable and selectable at every half screen". All flagged elements are **S07** title letters and lines (`.sp__ch`, `.lni`), none in S06. See below. `checks/d204-check.txt` |
| Lighthouse 13.6.0, 3 runs each | mobile **98** (98 / 98 / 98), LCP 2.42 s, TBT 8 ms, CLS 0.004. Desktop **100** (100 / 100 / 100), LCP 0.28 s, TBT 0 ms, CLS 0.014. Accessibility 100, Best Practices 100, SEO 63 (= `noindex`, intended). Before, same session: mobile 98, desktop 100. `lighthouse/` |
| `noindex` | `<meta name="robots" content="noindex, nofollow">` in the built page (unchanged) |
| Console errors | none in any run, except the failure tests below |
| mp4 fails (request aborted, or 404), desktop and phone | the still stays with the copy, the video stays invisible, no script error. The only console line is the browser's own "Failed to load resource", which a page cannot suppress. `extra/extra.txt`, `extra/fail-mp4-blocked-*.jpg` |
| mp4 9 s late | the still with the copy while waiting; the video takes over at the right frame when it arrives |
| Reduced motion | last-frame still, "Then, it just fit.", no video element, no mp4. `extra/reduced-motion-*.jpg` |

**The 4 D-204 failures.** That test samples the page every half screen. S06 is 3.6 screens shorter, so
the samples now fall on other moments of S07: 0.4 of a screen into each card change instead of 0.3,
which is when S07's title letters are half behind their line mask. `tools/s07same.mjs` asks the same
question at the same S07 positions on the build before D-208 and after
(`checks/d204-s07-same-positions.txt`): identical on both (e.g. 1440×900: 0 of 13 covered at 2.3
screens, 14 of 26 at 2.4, 12 of 25 at 3.4, 13 of 25 at 4.4, before and after). So this is how S07
already behaved, now visible to the test; S07's code is unchanged. I did not change S07 or the test.

## Decisions for PM

1. **Reduced motion shows only the last state's copy.** That is what the brief says, and it is what
   is built. The catch: a visitor with reduced motion never sees "Made to be forgotten.", "One quiet
   band" and "Softened edges" in S06 (screen readers still get all of it). Stepping the three texts
   over the still by scroll would be a small change in `details.ts`; say if you want it.
2. **Upright tablets (768×1024, 820×1180) are not in the mockups.** With the desktop layout the raised
   finger ran into the copy in state 5, which the brief forbids. I gave every upright screen the 4:5
   crop; at 720 px and wider it is sized to the room under the copy, centred, with its sides melting
   into Paper like its top. It works, but it is my layout, not an approved one: see
   `extra/size-tablet-768x1024.jpg`. The phone mockup size is unaffected (pixel table above).
3. **The file and layout switch on "upright" (`max-aspect-ratio: 1/1`), not on 719 px.** For phones
   this is the same thing. The difference: a phone on its side (667×375) gets the wide video with the
   copy at the left (`extra/size-phone-landscape-667x375.jpg`) instead of a 4:5 box cut to a strip.
   Turning a phone after the video has loaded downloads the other crop (a second file, only then).
4. **Desktop S06 → S07: the picture only fades**, it does not slide down as the hand photo did: the
   video is the whole screen, and sliding it shows its top edge against Paper. Phones keep the slide.
5. **AV1 choice follows the brief (`canPlayType`).** Chrome says yes to AV1 on devices that decode it
   in software; on a slow Android phone the 1 MB H.264 file might scrub better than the 0.5 MB AV1
   one. Not measurable here. If the phone test shows a sluggish video on Android, asking
   `mediaCapabilities.decodingInfo` for `powerEfficient` is the fix.

## Not provable without a real iPhone

- **Whether iOS Safari shows frames while scrubbing at all.** iOS may show no frame of a video that
  has never played. The code plays and pauses once when the metadata arrives and again on the first
  tap; Safari desktop does not have this restriction, so the path is untested. If it fails, the
  visitor sees the first-frame still with the copy changing, not a blank area.
- **Low Power Mode**, where iOS refuses the muted `play()`: expected to show the still until the first
  tap. A scroll gesture may not count as that tap on iOS.
- **Whether iOS loads the whole file from `preload="auto"`** or fetches ranges as the scroll asks for
  them (which would make the first pass through S06 jerky on a slow connection).
- **Decode speed** of the 720×900 H.264 (or AV1 on iPhone 15 Pro and later) while scrubbing, forwards
  and especially backwards, and the same on a mid-range Android phone. CPU throttle in Chrome does
  not slow the video decoder.
- **The bottom edge under Safari's toolbar.** The stage is as tall as the large viewport; the video's
  bottom is on the visible bottom edge and the box runs on behind the toolbar, slightly enlarged
  where the two heights differ. In emulation both heights are equal, so this was never seen.
- **The join between the video's ground (#EEEEE2) and Paper (#F7F5F0)** on a real phone screen: the
  30 % top fade hides it in screenshots; a phone's display may show it differently.
- Memory and heat over a long visit with the video decoded.
- The Vercel preview is behind Vercel's login, so Lighthouse and the network tables are from the local
  build. Production serves byte ranges for static files (checked on `og-image.jpg`: 206).

## Tools (`tools/`)

`serve-r.mjs` static server with Range · `s06shots.mjs` + `cmp.mjs` state shots and the comparison ·
`net.mjs` request tables · `trans.mjs` transition strips · `extra.mjs`, `sizes.mjs` failure, reduced
motion, other sizes · `serve-safari.mjs` + `scrub.mjs` + `chromescrub.mjs` the scroll-scrub recording
· `runs.mjs` the smoothness table · `loaf.mjs` long frames at the video load · `s07same.mjs` the D-204
follow-up. `measure.mjs`, `programs.mjs`, `func.mjs`, `lh.sh`, `lhsum.mjs` are D-195's
(`reports/d195/tools/`), `check.mjs` is D-204's (`web-v2/docs/screens/d204/tools/`). They need
`playwright-core`, `sharp`, `lighthouse` and Google Chrome. Nothing of them is in the site.
