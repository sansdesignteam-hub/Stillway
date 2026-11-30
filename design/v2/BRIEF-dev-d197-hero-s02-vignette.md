# Brief Developer: D-197 smoother vignette → Paper transition, hero to S02

Decision: D-197 in `context/decisions.md` (PM 1, main). Model: Sonnet 5.5. Work in the `Developer` worktree, `web-v2/`.

## Problem (user, 30 Nov)
When scrolling from the hero (S01) into S02 "keeps the pattern." (`#why`, 07:10), a vignette appears that is grey/dark at the top and dark at the bottom. It then changes into flat Paper white, and that change does not look smooth.
- Mid-transition state (problem): `/Users/zaimmaulana/Orca/projects/Smart Ring/design/v2/references/d197/issue-vignette-mid-transition.png` (desktop, staging `#why`)
- End state (target): `/Users/zaimmaulana/Orca/projects/Smart Ring/design/v2/references/d197/target-paper-end.png` (flat Paper, no vignette)

## Likely source (verify first)
`src/scripts/sections/hero.ts` (stage 2 → 3: the photo fades to Paper, env photo → paper studio, exposure) and `src/components/scenes/Hero.astro` `.hero__scrim` (the dark bottom gradient for "SCROLL DOWN"/intro). The scrim, the dark photo layer and the env/exposure probably fade on different windows or curves. That leaves a grey veil and a dark band at the bottom, which then snaps or jumps to Paper.

## Target
- The hero → S02 transition reads as one continuous fade to flat Paper. The scrim/vignette fades out **no later than** the photo, on the same curve (ease). There must be no grey intermediate state with a dark band at the bottom, and no visible jump.
- The ring tone must not jump while the env/exposure changes (D-185/D-194 must stay intact).
- No changes to the hero rest frame (D-194, approved), text layout, timing of the S02 character animation, or the end state of S02.
- Desktop and mobile. Reduced motion stays clean.
- PageSpeed 90+ (D-191). Do not touch the canvas resize/scroll wrapper in `stage.ts` (PM 2's D-195 domain, separate worktree).

## Evidence (deliverable)
- A strip of 6–8 frames across the transition, before and after, at 1440×900 and 375×812, in `web-v2/docs/screens/d197/` with a README. Add a plot or table of the mean luma of the top band and the bottom band per frame (it should fall/rise monotonically, with no hump).
- A commit on branch `Developer` plus a staging/preview deploy (not production, no merge to main). Report the hash, the staging URL and the root cause through `worker_done`.
