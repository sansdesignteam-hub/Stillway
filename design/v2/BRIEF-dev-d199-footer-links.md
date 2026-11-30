# Brief Developer: D-199 footer links and Sans Brothers social media

Decision: D-199 in `context/decisions.md` (PM 1, main). Model: Sonnet 5.5. Work in the `Developer` worktree, `web-v2/`. The copy lives in `src/content/copy.ts`; the markup is in the footer component (S11).

The user's annotated reference: `/Users/zaimmaulana/Orca/projects/Smart Ring/design/v2/references/d199-footer-annotated.png`

## Changes
1. **"Sans Brothers"** in "A concept project by Sans Brothers." becomes a link to https://www.sansbrothers.com/ (new tab, `rel="noopener"`). Keep it visually the same as the text around it, with an underline/opacity hover that follows the existing footer link pattern (HE-09b/D-190 if it applies). The period stays outside the link.
2. **Business enquiry:** remove the "E." prefix. Make the email `hello@sansbrothers.com` **bolder** than it is now (one weight step up from the current one, e.g. Regular → Medium 500 per D-134; no thin weights). It stays a `mailto:` link.
3. **Sans Brothers social media** in the empty area under Business enquiry (the middle column, the orange box in the reference). In this order:
   - Dribbble: https://dribbble.com/sansbrothers
   - Behance: https://www.behance.net/sansbrothers
   - Instagram: https://www.instagram.com/hellosansbrothers/
   - LinkedIn: https://www.linkedin.com/company/hello-sans-brothers/
   - Contra: https://contra.com/sansbrothers/work

   Format (PM proposal, the user can change it): **text links** in the same style as the right column (Rhythm / The ring …), with a small label above them that matches "Business enquiry", e.g. "Follow Sans Brothers". Show them as a column or a row, whichever lines up neatly with the right column. No brand icons, which keeps the look monochrome and simple. All links open in a new tab with `rel="noopener"` and have clear accessible names.
4. Mobile: stack them neatly, with no horizontal overflow and tap targets of at least 44 px.

All visible text stays in English. Do not change the large wordmark, the closing headline or the right column. PageSpeed 90+ (D-191).

## Evidence
- Screenshots of the footer before and after at 1440×900 and 375×812, in `web-v2/docs/screens/d199/` with a README.
- A check that all 7 links (Sans Brothers, mailto and 5 social) have the correct href, target and rel.
- A commit on branch `Developer` and a staging/preview deploy (not production, no merge to main). Report the hash and the staging URL through `worker_done`.
