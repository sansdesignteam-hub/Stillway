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
| `src/scripts/ghost.ts` (new) | Marks text at (cumulative) opacity under 5 % with `data-ghost`: no pointer, no selection. Runs only while the page is still. |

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
4. **Shader programs first drawn during the scroll** (`programs.mjs`, 390×746 and 1440×900): 0 before, 0 after (34 linked, 0 during the scroll). Lighthouse: `lighthouse.md`.

## Look

Reduced motion, each section, old against new (`pixels-and-scan-cost.txt`): identical or a difference of
at most 3/255 in dark gradients. `.stat__tag`, `.sleep__line` and `.cl__kicker` are now above the big
line box next to them so they can be hit.

## Limits

- Text under `ghost.ts` is re-read 0.2 / 0.7 / 1.6 s after a scroll, fade or click, and on mouse move and press. A scan costs 3–6 ms at 4× CPU throttle.
- Copying the letter-by-letter headlines (S02 and others) gives the words without spaces ("Yourbodyalreadykeepsarhythm."): the letters are separate spans spaced by CSS. Not changed.
- Back / forward to the page (when not served from the back-forward cache) now opens at the top.
- iPhone Safari: long press, selection handles and the reload position still need a check on a phone.
