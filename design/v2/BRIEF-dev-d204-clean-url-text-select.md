# Brief Developer: D-204 clean URL with no #hash, and selectable text

Decision: D-204 in `context/decisions.md` (PM 1, main). Model: Sonnet 5.5. Work in the `Developer` worktree, `web-v2/` (base `a843a81`, which already contains D-195).

**Note on the D-195 architecture (PM 2):** the page scrolls inside the `.scroller` wrapper (Lenis), not the document. Use `src/scripts/scroll.ts` for scroll position and scroll-to. Never use `window.scrollY` or `scrollTo`.

## 1. URL without a #hash, reload starts from the top (like oryzo.ai and ayocin.com)
Now: the URL becomes `stillway-two.vercel.app/#sleep` etc. because of (a) `story.ts` `setHash` (QA HE-06: the hash follows the section through replaceState) and (b) the navbar/footer anchor links `href="#sleep"`. On reload the page opens at that section (`motion.ts:123` follows `location.hash`).
Target:
- While scrolling, the URL stays `stillway-two.vercel.app/` (no hash). **Remove HE-06's setHash** (D-204 supersedes HE-06). The active navbar highlight (`aria-current`) stays.
- Clicking navbar/footer/"Back to top" links still scrolls to the right section (with the existing animation, through scroll.ts), but the URL does not change: `preventDefault` and do not write a hash. Keep `href="#…"` in the markup so it still works without JS and stays accessible.
- **Reload always loads from the start (hero, top)**: `history.scrollRestoration = 'manual'`, the scroller starts at 0. If someone opens a URL that has a hash (an old link), scroll to the top, then strip the hash with replaceState (do not follow the deep link). Check that the S01 poster → 3D intro animation is not skipped.
- The skip link "Skip to content" (`#main`) must keep moving focus to main content without leaving a hash.
- The browser back button must not create extra history entries.

## 2. Text and content can be selected (blocked)
Now: `.tracks` / `.track` (the scroll-length spacers, `aria-hidden`) cover the fixed stage, so text under them cannot be selected. In the CSS there is also `user-select: none` on `.tracks, .track, .stage canvas, .stage img, .stage picture, .stage svg, .giant`.
Target:
- All readable text (headings, body, giant/`.giant` text, labels, FAQ, footer) can be selected/blocked with the mouse on desktop and with long-press on phones.
- `.tracks`/`.track` must not catch the pointer: `pointer-events: none` (scrolling still works because the wheel/touch reaches `.scroller`; **check** that wheel, trackpad, touch scroll, Lenis and keyboard scroll stay normal on desktop and mobile).
- Remove `user-select: none` from text (`.giant`, etc.). It may stay on canvas/3D images/decorative SVG, so that dragging over the ring does not block the image.
- Keep D-195 "Safari long press" (`-webkit-touch-callout`) on images/canvas. Do not reintroduce the problem D-195 fixed. Read its notes in git log `a843a81`.
- Buttons, links, hover tilt on the hero ring and other interactions must keep working.

## Constraints
- No visual, layout or animation timing changes. PageSpeed 90+ (D-191), a11y 100.
- Files that touch scroll (`scroll.ts`, `story.ts`, `motion.ts`) belong to the D-195 area. Keep the changes small and list them exactly.

## Evidence
- `web-v2/docs/screens/d204/` + README: a test (Playwright) proving that after nav clicks + scrolling `location.href` has no `#`; after reload at the middle of the page the scroller is at 0; opening `/#sleep` ends at the top with the hash stripped; `document.elementFromPoint` above the text no longer returns `.track`; a programmatic selection (or a drag simulation) succeeds on the S02 text, the FAQ and the footer; scroll by wheel and by touch still works (375 and 1440).
- Lighthouse mobile/desktop (median of 3).
- A commit on branch `Developer` + a staging/preview deploy (not production, no merge to main). Report the hash, staging URL, the files changed and remaining issues through `worker_done`.
