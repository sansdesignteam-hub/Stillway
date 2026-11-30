# D-195 stage B — phone layout (M-19, M-20)

Developer report for PM 2, 30 Nov 2026. Branch `MZaimM/dev-d195-perf`, code `b1552c3` … `d572ae3`, plus the review fix to the S10 panel (B5). In the tables, "before" is stage A (`4e8d24d`) and "after" is `d572ae3`; B5 changes one colour and no sizes. All were built and served locally.

Everything here is Chrome 158 phone emulation on a Mac. **Not tested on a physical phone, Safari or the iOS Simulator.** Copy, assets and the approved animation curves are unchanged. All changes apply below 720 px wide; desktop code paths are the same as before.

## M-19: navbar over S10, S11 and the footer (`b1552c3`, `d572ae3`)

While a section scrolls like a page, the navbar gets that section's ground behind it (Sand, dimmed Sand under Lamp light, or Night). It fades in 200 ms and covers the header height plus a 16 px fade, the same stretch in which the scene masks already fade the copy. Pinned scenes stay clear: S01–S09 and S11 states 1–2.

**Solid, not blurred.** The brief allows it. A second, full-width `backdrop-filter` would be added exactly while the page scrolls, and stage A's software-GPU proxy put the navbar blur at about 40–50 % of compositing work in S07, S09 and S11. The proxy is rough and I did not measure the band's blur on a phone.

When it shows:

| Where | Ground |
|---|---|
| S10, from the title passing under the navbar until the panel has left it | Sand (or Lamp) |
| 10 → 11 after the ramp's brown reaches the top (ramp progress above 0.45) | none: the ring is flying in, and a Sand band would sit on dark |
| S11 states 1–2 (pinned) | none |
| S11 from the point the ring and closing line reach the navbar, FAQ, footer | Night |

Footer: at the last scroll stop the statement used to rest partly or wholly behind the navbar. The footer gaps now follow the screen height.

| Statement top at the last stop (navbar ends at y 60) | 390×746 | 390×833 | 375×667 | 412×915 |
|---|---|---|---|---|
| before | 58 | 145 | −38 | 222 |
| after | 101 | 157 | 74 | 222 |

Screens (before row above, after row below): `stage-b/navbar-390x746.jpg`, `-390x833`, `-375x667`, `-412x915`.

## M-20: S07 (`32e5d20`)

- **States 3–6 (card stack):** the front card grows on tall screens, and the group stays centred. Front card: 390×746 265×354 → 289×386; 390×833 265×354 → 320×427; 412×915 280×374 → 338×450; 375×667 unchanged (no spare height).
- **States 1–2 (words, card row):** they sat at the stack's centre, which is above the middle. They are now centred between the navbar and the foot of the screen.

Empty px under the lowest content (navbar excluded):

| S07 state | 390×746 | 390×833 | 375×667 | 412×915 |
|---|---|---|---|---|
| words | 370 → **268** | 413 → **312** | 331 → **229** | 452 → **351** |
| card row | 320 → **219** | 364 → **262** | 283 → **181** | 400 → **298** |
| (I) Night | 39 → **21** | 83 → **41** | 9 → 9 | 112 → **69** |
| (II) Desk, (IV) Rinse | 66 → **49** | 111 → **68** | 16 → 16 | 139 → **97** |
| (III) Move | 94 → **75** | 137 → **96** | 64 → 64 | 167 → **123** |

In the words and row states the space above now equals the space below (within 11 px). What is left there is the composition itself: two lines of type and a row of four cards cannot fill a tall screen without changing the design.

I could not reproduce the card's "±460 / ±550 px under the card" on the stage A build; the largest S07 figures I measured are in the first two rows. Stage A's fixed viewport (M-11) probably accounts for part of the difference, since the recordings were taken on production.

Screens: `stage-b/s07-<size>.jpg`.

## M-20: S10 → S11 (`26ca2e4`)

**Cause.** The S10 track was longer than its column: a rest of 0.25 screen, and a floor of 1.55 screens that dominates on tall phones.

**Change.** The track is exactly as long as the column, so the 10 → 11 connection starts as soon as the end of the panel is fully on screen. The connection keeps its length, order and curves; it starts earlier. `#finishes` still lands at the top of S10.

| | 390×746 | 390×833 | 375×667 | 412×915 |
|---|---|---|---|---|
| Empty pin distance (track − column) | 187 → **0** | 265 → **0** | 167 → **0** | 431 → **0** |
| Scroll from "panel end on screen" to the S11 line half visible | 828 → **636** | 980 → **708** | 740 → **572** | 1212 → **780** |
| Largest empty band in that stretch | 583 (78 %) → **423 (57 %)** | 704 (85 %) → **490 (59 %)** | 544 (82 %) → **383 (57 %)** | 851 (93 %) → **541 (59 %)** |

"Empty band" = the longest run of pixel rows under the navbar with no edge in them (a smooth ground or ramp counts as empty). The before values match the card (556 / 723 px).

### B5: the departing panel keeps its colour (PM review)

**Cause.** The phone panel's fill was 60 % Paper and see-through. Because 10 → 11 now starts while the panel is still on screen, it read grey over the dark ramp and the ring showed through it.

**Change.** On phones the fill is the same 60 % Paper mixed into Sand, so it is opaque (one rule in `Finishes.astro`). The panel scrolls out as a cream card and the ring passes behind it. Ramp, ring path, S11 timing and the shortened track are untouched, so the numbers above still hold. S10 at rest looks as before: at all four sizes no pixel differs by more than 2 of 255. Lamp light's panel was already opaque.

10 → 11 strips, `stage-b/s10-s11-<size>.jpg`, with the same scroll positions (0 to 0.85 screen past "panel end on screen"). Rows: stage A, stage B before this fix, with the fix.

![10 → 11 at 390×833](stage-b/s10-s11-390x833.jpg)

![10 → 11 at 390×746](stage-b/s10-s11-390x746.jpg)

Also [375×667](stage-b/s10-s11-375x667.jpg) and [412×915](stage-b/s10-s11-412x915.jpg).

**For PM to judge**

- The remaining 57–59 % is the approved transition itself: the dark ramp rising before the ring and the line arrive. Removing it means changing the connection's timing, which I did not do.
- Around half a screen into that stretch the flying ring crosses the navbar logo for a moment (the navbar ground is off there, see the M-19 table).

## Checks

Functional checks and the program counter were run again with B5.

- Functional checks of stage A (`tools/func.mjs`): 33 of 33.
- Program counter (`tools/programs.mjs`, 390×746): 34 linked, **0 linked and 0 first drawn during the scroll**. `stage.ts` is untouched.
- Deep link `#finishes`, Lamp light and reduced motion: ground and clock as expected, no page errors.
- No new layout read per frame: S10 takes the column height in the same once-per-size measurement as before; S11 uses its existing offset.

## Lighthouse

Lighthouse 13.6.0, local build `d572ae3` (not repeated for B5, a single colour value), three runs each, median.

| Preset | Performance (runs) | LCP | TBT | CLS | Accessibility | Best Practices |
|---|---|---|---|---|---|---|
| mobile | **98** (98 / 98 / 98) | 2.42 s | 11 ms | 0.004 | 95 | 100 |
| desktop | **100** (100 / 100 / 100) | 0.28 s | 0 ms | 0.014 | 100 | 100 |

Stage A's local runs were 98 / 100. These were not run on the Vercel preview. `noindex` stays (SEO 63). No production deploy.

## Tools

`tools/stageb.mjs <url> <outDir>` (screenshots and the numbers above, four sizes; raw values in `stage-b/numbers-before.json` and `-after.json`), `tools/sheet.mjs` (before/after sheets), `tools/strip.mjs <url> <outDir> <label> [lamp]` (10 → 11 strips).

## Release merge with D-197 and D-199

`Developer` (`afd8058`) is merged into this branch. The one conflict, `Close.astro`, was two blocks of CSS added at the same place; both are kept. Against `Developer`, the file differs only by B4's footer gaps, so D-199's content, links and styles are as PM 1 made them.

**The M-19 footer table above no longer holds.** It was measured on the shorter footer. D-199's social links and 44 px tap targets make the phone footer taller than the screen at three of the four sizes, so at the last scroll stop the statement has scrolled up past the navbar. Nothing overlaps: the navbar ground covers what passes under it, and the statement is seen on the way down.

| Merged build, last scroll stop | 390×746 | 390×833 | 375×667 | 412×915 |
|---|---|---|---|---|
| Footer height (px) | 905 | 936 | 853 | 953 |
| Statement top (navbar ends at 60; whole below it from about 76) | **−59** | **−3** | **−86** | 62 |
| "©STILLWAY x SANS BROTHERS" line top | 54 | 121 | 18 | 190 |

On 375×667 the "Sans Brothers" credit link (top 47) also rests partly under the navbar; a short scroll up reaches it, but keyboard focus on it would be hidden there. Fitting the statement would take about 135 px out of the 746 footer and 162 px out of the 667 one, which gap changes alone cannot give: it needs a decision on the D-199 layout (for example the five social links in one or two tighter rows, or menu and social side by side).

Screens, footer mid and end at 390×746, 375×667, 412×915: `stage-b/footer-merged.jpg`.

Checks on the merged build:

- Functional checks: 33 of 33.
- Shader programs: 34 linked; 0 linked and 0 first drawn during the scroll (390×746 and 1440×900).
- D-197 inside the scroll wrapper, 390×746 and 1440×900: photo and scrim opacity are equal at every sample from hero u 2 to 2.8, S02 is flat Paper (245.1) top and bottom, no page errors.
- Lighthouse, local, median of 3: mobile **98** (98 / 98 / 98; LCP 2.42 s, TBT 9 ms, CLS 0.004), desktop **100** (100 / 100 / 100). A first set taken while the Mac was loaded (load 6–7) gave 98 / 88 / 76 and 100 / 69 / 100 and was discarded.
