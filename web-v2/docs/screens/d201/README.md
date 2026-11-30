# D-201 — accessible name of the compact navbar CTA

On phones (≤ 760 px) `nav.css` hides the button text and the second copy of it sits in an `aria-hidden`
fill, so the link had no name. Fix: `aria-label={nav.cta.label}` on the navbar CTA (`Header.astro`) and
`aria-hidden="true"` on the arrow SVG (`Button.astro`, every button). No DOM structure, CSS or behaviour
change. `aria-label` replaces the content, so the name is not doubled where the text is visible.

## Accessible name (`name-check.jsonl`, `tools/check.mjs`)

| width | build | text shown | computed name (Chrome AX tree) | `getByRole('link', {name: 'Find your size', exact: true})` |
|---|---|---|---|---|
| 375 | before | no | (empty) | 0 |
| 375 | after | no | Find your size | 1 |
| 1440 | before | yes | Find your size | 1 |
| 1440 | after | yes | Find your size | 1 |

Header screenshots before and after are byte-identical at both widths (reduced motion, clock masked).

## Lighthouse 13.6.0 (`lighthouse-*.jsonl`, `tools/lh.sh`), 3 runs, median

Local production build served with gzip, headless Chrome.

| | mobile before | mobile after | desktop before | desktop after |
|---|---|---|---|---|
| Accessibility | 95 | **100** | 100 | 100 |
| Performance | 98 | 97 | 100 | 100 |
| Best practices | 100 | 100 | 100 | 100 |

`link-name` fails in all three mobile runs before and passes in all three after; no accessibility audit fails
after. Mobile CLS read 0.032 in two of the three "after" runs and 0.004 in the other (and in all "before"
runs); the change adds no layout, so this is treated as run-to-run variation, not proven.

Not tested with a real screen reader, on a physical phone or in Safari.
