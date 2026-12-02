# Archive: S06 as a 3D scene (before D-208)

Until D-208, section S06 (Details) was a 3D scene: the ring rolled along a pine table, fell off its
edge and went onto the finger of a hand photo (D-144 … D-192). D-208 replaced it with a video
played by the scroll. This folder keeps the old code so the 3D version can be put back quickly.
Nothing in here is built by Astro (it is outside `src/` and excluded in `tsconfig.json`).

## Where the complete old version is

| What | Where |
|---|---|
| The whole site with the 3D S06 | git tag `archive/s06-3d-before-video` and branch `archive/s06-3d` (both = `main@08f0e34`) |
| Old scene markup and CSS | `Details.astro` (here) = `web-v2/src/components/scenes/Details.astro` at the tag |
| Old motion (roll, fall, hand, fit, 06 → 07) | `details.ts` (here) = `web-v2/src/scripts/sections/details.ts` at the tag |
| The ring stage with the table scene | `stage.ts.before-d208` (here) = `web-v2/src/scripts/ring/stage.ts` at the tag |

Binary assets are not copied here; they are in git history:

| Asset | Path at the tag `archive/s06-3d-before-video` | State after D-208 |
|---|---|---|
| Pine table model (484 KB) | `web-v2/public/models/s06-table.glb` | deleted from `web-v2/public` |
| Hand photo, no ring | `design/assets/v2/A-1-hand-left-alpha.png` | still in `design/` (no longer imported) |
| Hand photo with ring (no-WebGL fallback) | `design/assets/v2/A-1b-hand-with-ring.png` | still in `design/` (no longer imported) |
| Final pose of the ring on the finger | `design/3d/v2/s06-pose.json` | still in `design/` (values were written into `details.ts`) |
| Still of the ring for no WebGL | `web-v2/public/ring-fallback/fb-s02-polished.webp` | still there (S02 uses it) |

## What D-208 changed outside the two S06 files

| File | Change | Needed for a rollback |
|---|---|---|
| `src/content/sections.ts` | S06: `states: 8, hold: 0.6` → `states: 5, hold: 0` (8.6 → 5 screens) | yes |
| `src/scripts/story.ts` | new optional `preload` hook of a section (starts the video load one section away) | no (harmless if left) |
| `src/scripts/sections/specs.ts` | `ringIn: detailsLeaveRing` removed (the 3D ring no longer leaves with the hand) | yes |
| `src/scripts/ring/stage.ts` | table scene, table loader, `stripUpload`, table part of render / prewarm removed | yes |
| `src/scripts/ring/poses.ts` | pose fields `table`, `tableD`, `tableY`, `tableShadow` removed | yes |
| `src/scripts/ring/model.ts` | `tableUrl` removed | yes |
| `src/styles/global.css` | S06 back layer no longer masked under the navbar (the video runs behind it) | yes |
| `src/styles/tokens.css` | `--wood-*` tokens (CSS stand-in table) removed | yes |
| `public/models/s06-table.glb` | deleted | yes |
| `public/s06/*` | the video files and stills (new) | delete on rollback |

The finger proxy, the skin light and the canvas `drop` in `stage.ts` (pose fields `fing`, `fx`,
`fy`, `fs`, `skin`, `drop`) were left in place: they are part of the ring's shader and do nothing
at 0, so the other sections' 3D is untouched and a rollback does not have to restore them.

## Fast rollback

### A. Revert the D-208 commits (preferred: keeps everything done after D-208)

```sh
git log --oneline --grep 'D-208' -- web-v2      # the commits "feat(web-v2): D-208 (n) …"
git revert --no-edit <oldest>^..<newest>          # or the merge commit: git revert -m 1 <merge>
cd web-v2 && npm ci && npm run build
```

### B. Take the S06 files from the tag (if a revert conflicts)

```sh
T=archive/s06-3d-before-video
git checkout $T -- \
  web-v2/src/components/scenes/Details.astro \
  web-v2/src/scripts/sections/details.ts \
  web-v2/src/scripts/sections/specs.ts \
  web-v2/src/scripts/ring/stage.ts web-v2/src/scripts/ring/poses.ts web-v2/src/scripts/ring/model.ts \
  web-v2/src/content/sections.ts \
  web-v2/src/styles/global.css web-v2/src/styles/tokens.css \
  web-v2/public/models/s06-table.glb
git rm -r web-v2/public/s06
cd web-v2 && npm ci && npm run build
```

B overwrites those files with their state at the tag. If any of them was changed for another reason
after D-208 (check with `git log $T..HEAD -- <file>`), re-apply that change by hand, or use A.

### C. Put the whole site back to the archived state (emergency only)

```sh
git checkout archive/s06-3d      # then deploy this branch; loses everything released after D-207
```

After any rollback: `npm run build`, open S05 → S06 → S07 on desktop and phone, and check that the
table model is requested again (`/models/s06-table.glb`) and no `/s06/*.mp4` is.
