# D-204: clean URL (no #hash) and selectable text

Compared with the base `a843a81`, both built locally and served by the same static server. Headless
Chrome on a Mac. **Not tested on a physical phone or in Safari.**

## Changes

| File | Change |
| --- | --- |
| `src/layouts/Base.astro` | Story page: `history.scrollRestoration = 'manual'`; a hash is stripped (`replaceState`) before the body is parsed, so the browser never jumps to it. |
| `src/scripts/motion.ts` | D-195 `initRestore` and HE-06 `initDeepLink` removed; a hash typed into the open tab goes to the top and is stripped; the skip link focuses `#main` without writing it; Lenis reads the position again after the phone menu closes. |
| `src/scripts/story.ts` | HE-06 `setHash` removed. `aria-current` stays. |
| `src/styles/global.css` | `.tracks` take no pointer; stage and navbar text takes the pointer and can be selected; `user-select: none` removed from `.giant`; the rest of the wrapper is not selectable; canvases and pictures keep `user-select` / `touch-callout: none`. |
| `src/scripts/ghost.ts` (new) | Marks text at (cumulative) opacity under 5 % with `data-ghost`: no pointer, no selection. Runs only while the page is still (follow-up below: not on the press that starts a touch scroll). |

`scroll.ts` is unchanged.

**Pre-existing bug fixed on the way** (also on the base build): after the phone menu closed, Lenis held
position 0 (it read it while the wrapper was `overflow: clip`). "Home" in the menu did nothing and the
other menu links set off from the top.

## Tests (`tools/check.mjs` → `check.jsonl`)

`node check.mjs <url> <outDir>` at 1440×900, 1024×768, 375×667, 375×812.

- URL has no `#` and no history entry is added after scrolling, nav, menu, footer links, "Back to top", skip link.
- Reload in the middle → scroller at 0. `/#sleep`, `/#faq`, `/#main` → top, hash stripped. Same for a hash typed into the open tab.
- Wheel, touch swipe, a scroll that starts on text, PageDown and Home. Menu close keeps the position.
- Every half screen of the whole page: visible text is hit-testable and selectable; visible links and buttons are on top; text under 2 % opacity takes no pointer and no selection; no large textless block can be selected.
- Mouse drag and programmatic selection on S02, hero, FAQ, footer (`select-*.png`). Dragging the finish ring selects nothing.
- Hover over hero text reaches the tilt listener. Long press (emulated): one word on text, nothing on an empty spot.

## PM review: the four risks

1. **Invisible text.** It did catch the pointer in the first version (S06–S09 headings over visible text and controls). Fixed with `ghost.ts`; the checks above pass.
2. **Tilt and ring drag.** The tilt listens on `window`, so text does not stop it. No text lies over the S10 drag area: the points of that area that hit something else (progress links, the panel at 1024) are the same as on the base build.
3. **Scrolling and M-17.** Same scroll run as D-195 (`measure.mjs`): 375×667 at 4× CPU 59.7 → 59.9 fps, 1440×900 60 → 60 fps, 11/11 sections, no gap of 100 ms, no long task.
4. **Shader programs first drawn during the scroll** (`programs.mjs`, 390×746 and 1440×900): 0 before, 0 after (34 linked, 0 during the scroll). Lighthouse: `lighthouse.md` (numbers from **before the follow-up below**; the follow-up changes the scan timing and one headline's markup, and Lighthouse was intentionally not re-run this round, to be tested later together with other fixes).

## Look

Reduced motion, each section, old against new (`pixels-and-scan-cost.txt`): identical or a difference of
at most 3/255 in dark gradients. `.stat__tag`, `.sleep__line` and `.cl__kicker` are now above the big
line box next to them so they can be hit.

## Limits

- Text under `ghost.ts` is re-read 0.2 / 0.7 / 1.6 s after a scroll, fade or click, on mouse move, on a mouse or pen press, and for a finger held still for 250 ms (follow-up). A scan costs 3–6 ms at 4× CPU throttle.
- ~~Copying the letter-by-letter headlines gives the words without spaces~~ Fixed in the follow-up below.
- Back / forward to the page (when not served from the back-forward cache) now opens at the top.
- iPhone Safari: long press, selection handles and the reload position still need a check on a phone.

## Follow-up: no scan on the touch that starts a scroll, split headlines copy with spaces

Build for the checks below: the working tree on `1df25c3`, built and served statically; headless Chrome
on a Mac for the logic checks, headed Chrome (Metal) for fps and shader programs. **Not tested on a
physical phone or in Safari.** Lighthouse / PageSpeed was **intentionally not run** in this round.

### 1. `ghost.ts`: the walk no longer runs at the start of a touch scroll (PM 2 review)

| Change | |
| --- | --- |
| `pointerdown` | Scans at once only for `mouse` and `pen`. A touch press (the start of every swipe) scans nothing. |
| Touch | A one-finger `touchstart` arms a 250 ms timer; it scans only if the finger has not moved more than 8 px and the page is not scrolling. Moving, scrolling, a second finger, lifting or cancelling clears it. 250 ms is before the long press (~500 ms). |
| Timed reads (200 / 700 / 1600 ms and the 3 s one) | Stand back while a finger is down or the page moved in the last 150 ms; lifting the finger asks for them again. |
| Walk | A scene that is `visibility: hidden` is skipped (it takes no pointer and no selection as it is). |

Proof (`tools/touch.mjs` → `touch.jsonl`, 375×667 touch emulation; `getComputedStyle` on a scene root is
counted as one read and timed against `touchstart`/`touchend`):

- No read during 5 fast and 5 slow swipes from 5 places in the page (all 10 scrolled the page): **0 reads**.
- No read across 6 swipes in a row while the page is still moving: **0**.
- Reads again once the page is still: yes (3).
- Finger held still for 900 ms: **one** read, at **253 ms** after the touch, before the long press.
- Long press at 21 places over text nobody can see, with every `data-ghost` mark removed first (the stalest case): **0** of them select invisible text (4 selected visible text next to it).
- Mouse unchanged: a press reads at once (1 read), a move over a still page reads.

### 2. Split headlines copy with spaces

The words of the S02 headline and its small line were `inline-block` spans with a CSS margin between them
and no space between them in the DOM, so a copy gave "Yourbodyalreadykeepsarhythm.". Now there is a real
space node between the word spans: `<span class="sp" aria-hidden="true"> </span>`, `font-size: 0;
line-height: 0` so it adds no width and no line height (the gap is still the `.w` margin). Character
spans, their count and order, the `data-w-*` hooks and `why.ts` are untouched, so the character animation
and its timing are the same; the reduced-motion version is the same markup.

Also: the Hero wordmark's visible letters (one flex item per letter) copied as a column
("Stillway⏎S⏎t⏎i⏎l⏎l⏎w⏎a⏎y", the name twice). `.hero__word-inner` is now `user-select: none`; the name
is copied once from its screen-reader text.

The S02 name list in Specs ("(I) Night" ...) already copied with spaces.

Proof (`tools/copy.mjs`; `copy-before.jsonl` against `copy-after.jsonl`, 1440×900 and 375×812, whole
headline selected, `Selection.toString()`): before 10 of 18 headlines fail; after **18 of 18 pass**:
"Your body already keeps a rhythm.", "Most devices turn it into a score.", both small lines in full,
the four "(I) Night" names, the hero name. The reader's text (`aria-label` plus what is not
`aria-hidden`) is each sentence once: the space spans are `aria-hidden`, the letter spans were already.

No visual change (`tools/pixels.mjs` → `pixels-headlines.txt`; hero, S02 and specs tracks at 10 scroll
positions each, reduced motion and normal motion, 1440×900 and 375×812, before build against after
build):

- Reduced motion: **0 pixels differ** in all 60 screenshots at each size.
- Normal motion (live WebGL ring and scroll-linked states): S02 and specs differ in at most 12 pixels per screenshot (≤ 12/255 at 1440×900, ≤ 24/255 at 375×812); hero positions 3–9 in at most 35. The hero's first three positions (the ring intro) differ in up to ~20 000 pixels (≤ 29/255, at 375 up to 3 800 pixels ≤ 58/255); the before build against itself gives the same order (16 595 pixels, ≤ 27/255 at 1440), so that is timing noise of the animated scene, not this change. The 1440×900 hero-0 shot (6 976 pixels, ≤ 10/255) is of the same kind.
- A first version with a plain `font-size: 0` space raised the S02 lines by about 20 px (line-height 18 000 pixels differing, up to 214/255); `line-height: 0` fixed it and is what ships.

### 3. The rest of the proof

- `tools/check.mjs` on the final build, 4 sizes (1440×900, 1024×768, 375×667, 375×812): **0 failed** (`check.jsonl`; `select-*.png` re-taken).
- Scroll fps, `design/v2/reports/d195/tools/measure.mjs` (`scroll-and-programs.txt`): 375×667, 4× CPU: before 59.8 → after **59.7** fps (median 59.9), 11/11 sections, no gap of 100 ms (worst 51 ms), 0 long tasks. 1440×900: 59.6 → **60** fps, 11/11, 0 gaps ≥ 100 ms, 0 long tasks. (The D-204 figures were 59.9 and 60; the run to run spread is about ±0.2.)
- Shader programs first drawn during the scroll (`programs.mjs`): 390×746 and 1440×900 **0** (34 linked before the scroll, 0 during).
- Lighthouse / PageSpeed: **not run** (requested). The table in `lighthouse.md` is from before this follow-up.
