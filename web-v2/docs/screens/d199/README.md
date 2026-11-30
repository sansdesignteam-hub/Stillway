# D-199 — footer links and Sans Brothers social media

- `before-1440x900.png`, `after-1440x900.png`, `before-375x812.png`, `after-375x812.png`: the last scroll stop of S11.
- `after-1440x900-hover.png` (underline hover), `after-768x1024.png`, `after-1024x768.png`.
- `link-check.jsonl`: output of `tools/check.mjs` (href, target, rel, accessible name, hit height, weight, overflow, tab order).

## Changes

- "Sans Brothers" in the credit line links to the studio site (new tab, `rel="noopener"`); same colour and
  weight as the sentence, underline on hover like the other footer links; the period is outside the link.
- "E." removed; the email is Medium 500 (was Regular 400) and still a `mailto:` link.
- "Follow Sans Brothers" (dim, as "Business enquiry") + five text links in the middle column. **The label and
  the text-link format are a PM proposal, not yet approved by the user.**
- Layout: one row from 1280 px, on the menu's 4th and 5th lines; below 1280 px, three links then two.
- Phones and coarse pointers: studio, email and social links are at least 44 px to tap (the studio name
  grows only its hit area). The wordmark, closing line and right column are unchanged.

## Link check (after)

| link | href | target | rel |
|---|---|---|---|
| Sans Brothers | https://www.sansbrothers.com/ | _blank | noopener |
| hello@sansbrothers.com | mailto:hello@sansbrothers.com | – | – |
| Dribbble | https://dribbble.com/sansbrothers | _blank | noopener |
| Behance | https://www.behance.net/sansbrothers | _blank | noopener |
| Instagram | https://www.instagram.com/hellosansbrothers/ | _blank | noopener |
| LinkedIn | https://www.linkedin.com/company/hello-sans-brothers/ | _blank | noopener |
| Contra | https://contra.com/sansbrothers/work | _blank | noopener |

All as in the brief. The check reads the attributes; it does not test that the external pages load.

- Hit height: 44–45 px at 375×812 and 768×1024 (touch). At 320×700 the studio name reads 13 px only because
  that screenshot position puts it under the top edge / navbar.
- No horizontal overflow at 320, 375, 768, 1024, 1440. Tab order follows reading order. No page errors.

## Checks (local production build, headless Chrome)

- Lighthouse 13.6.0, 3 runs: mobile performance 97 / 98 / 96, desktop 100 / 100 / 100; best practices 100;
  accessibility 95 mobile, 100 desktop. The one mobile finding (`link-name`) is the compact navbar CTA, not
  the footer.
- Not tested on a physical phone or in Safari.
