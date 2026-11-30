# D-202 — mobile footer composition

`before-*` / `after-*`: the last scroll stop (max scroll). "Before" is the D-199 footer. Numbers:
`layout-before.jsonl`, `layout-after.jsonl` (`tools/check.mjs`). CSS only, all in `Close.astro` `<style>`,
media queries below 1024 px; no markup, script or copy change.

## Layout decision (a proposal for review)

- One left edge, closing line now left-aligned (≤ 767 px); order unchanged.
- One visible space between groups (32 px, 20 px on short viewports); the wordmark's empty grid row and
  extra top margin, which made the large gap above it, are gone.
- Social links and menu share the same column lines; a hairline (as in the FAQ) parts them, since both are
  plain text links.
- Viewport height ≥ 800: **two** columns. Five links read as a tidy 2-column block; the six menu items fill
  three rows exactly. A single column would be too tall.
- Viewport height ≤ 799: **three** columns (social 3 + 2 on the same grid as the menu's 3 + 3). With two
  columns the footer does not fit and the closing line goes under the navbar. Most phones with browser bars
  showing get this variant.
- Menu and social side by side was not used: with 44 px rows it needs 264 px of height, more than either
  grid above.
- 768–1023 px: three-column layout kept; social links in two columns, wordmark follows the columns, 40 px
  moved to the top padding (footer height stays 824 px, so the FAQ button above stays out of sight), menu
  links 44 px on touch.

## Closing line top (navbar ends at y 64) and footer height

| viewport | footer before → after | headline top before → after |
|---|---|---|
| 320×700 | 995 → 718 | -195 → 82 |
| 375×667 | 965 → 688 | -198 → 79 |
| 375×812 | 965 → 824 | -53 → 88 |
| 390×746 | 948 → 671 | -102 → 175 |
| 390×833 | 948 → 807 | -15 → 126 |
| 390×844 | 948 → 807 | -4 → 137 |
| 412×915 | 953 → 812 | 62 → 203 |
| 767×900 | 824 → 917 | 248 → 155 |
| 768×1024 | 824 → 824 | 372 → 412 |

## Checks

- Tap height ≥ 44 px for email, social and menu links at all sizes above; no horizontal overflow; no page
  errors.
- Desktop: 0 different pixels at 1024×768, 1280×800, 1440×900, 1920×1080 (`desktop-diff.jsonl`, reduced
  motion).
- Lighthouse 13.6.0 on the final local build (D-201 + D-202), 3 runs, median: mobile performance 98,
  accessibility 100; desktop performance 100, accessibility 100 (`lighthouse-after.jsonl`).
- Headless Chrome only: not tested on a physical phone or in Safari. Measured on `window` scroll; re-check
  after D-195 moves scrolling into `.scroller`. Phone landscape not checked.
