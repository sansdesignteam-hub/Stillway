# Brief Developer: D-194 install the new hero background, lighting and ring engraving

Decision: D-194 in `context/decisions.md` (PM worktree, main). Model: Sonnet 5.5. Work in the `Developer` worktree, `web-v2/`.

## Source (branch `3D-Designer`, not merged; read through `git show 3D-Designer:<path>` or from `/Users/zaimmaulana/orca/workspaces/Smart Ring/04.-3D-Designer/`)
- `60f7887`: engraving back to the pre-G-18 thickness. File `design/3d/v2/stillway-ring-v2-silver_web.glb` → `web-v2/public/models/` (same name).
- `414b183`: S01 plate on the new photo. Read the **D-194** section at the top of `design/3d/v2/HANDOFF-s01-pedestal.md` and `design/3d/v2/renders/d194/s01-d194-numbers.json`.
  - New photo: `design/assets/v2/s01/Hero_BG_Stillway_Desk_Lamp_3840x2400.webp`. Replaces `Hero_BG_Stillway_New_3840x2400.avif` (D-186). Serve it as a responsive AVIF/WebP set with the same pattern as now (sizes/srcset, LCP preload).
  - Plate/still/overlay/layers `design/3d/v2/plate/*-3840.*` (same names), `s01-pedestal-pose.json`, env `design/3d/v2/env/hero-env-warm-d194.jpg`.
  - Live lights: new `lights.key` (position/direction in the HANDOFF), spill, ambient 0.09; proposed key colour #FFB370 → #FFC07E (test it; do not adopt it untested).
  - Match the live ring to the cross-fade target: luma 26/45/64/139/194 on desktop, 26/45/65/138/195 on phones (measure the same way as D-186). The poster → 3D transition must not jump.
- The warm highlight on the rim (D-185) stays, but it must match the new lamp.

## Constraints
- No layout, copy, pose or hero text changes. The S03 ring and the other sections must still render correctly with the new GLB (the black ring in S03 State 1: check the engraving).
- PageSpeed/Lighthouse must stay **90+ on mobile and desktop** (D-191). Report the median of 3 runs before and after.
- PM 2 has a separate Developer in child worktree `dev-d195-perf` (D-195, performance). Do not touch the canvas resize or scroll wrapper in `stage.ts` beyond what D-194 needs. If you must, report it with `ask` first.
- Deploy to a **staging/preview** only. Do not merge to main and do not deploy production.

## Evidence (deliverable)
- Before/after screenshots of the hero at 1440×900@2x and 375×812@3x: the poster frame, the frame after the cross-fade to 3D, plus a 100% crop of the engraving. Save them in `web-v2/docs/screens/d194/` with a README.
- A table of ring luma: poster vs live 3D (target above).
- A check of the S03 State 1 engraving (screenshot).
- Lighthouse table (mobile and desktop, median of 3).
- Commit on the `Developer` branch, plus the staging URL. Report the hash and any remaining issues through `worker_done`.
