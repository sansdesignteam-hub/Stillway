
### Chrome with AV1 switched off (canPlayType patched, as in Safari without AV1), desktop 1440x900

Page open: 33 requests, 1005 KB transferred; of them /s06/: **0**. Whole run: 47 requests. At state 5: `{"video":{"src":"s06-desktop-1080-h264.mp4","ready":true,"t":11.45,"buffered":11.5},"still":"s06-desktop-first.webp"}`. Console/page errors: none.

| phase | request | status | Range | transferred |
|---|---|---|---|---|
| B: at activity, state 1 | `/s06/s06-desktop-first.webp` | 200 | - | 27,562 B |
| B: at insight, state 1 | `/s06/s06-desktop-1080-h264.mp4` | 206 | bytes=0- | 2,399,446 B |

mp4 files requested: **1**; mp4 bytes: 2,399,446 (file on disk: 2,399,180).

### Chrome with AV1 switched off (canPlayType patched, as in Safari without AV1), phone 390x844

Page open: 33 requests, 924 KB transferred; of them /s06/: **0**. Whole run: 47 requests. At state 5: `{"video":{"src":"s06-mobile-4x5-h264.mp4","ready":true,"t":11.45,"buffered":11.5},"still":"s06-mobile-first.webp"}`. Console/page errors: none.

| phase | request | status | Range | transferred |
|---|---|---|---|---|
| B: at activity, state 1 | `/s06/s06-mobile-first.webp` | 200 | - | 12,296 B |
| B: at insight, state 1 | `/s06/s06-mobile-4x5-h264.mp4` | 206 | bytes=0- | 1,016,051 B |

mp4 files requested: **1**; mp4 bytes: 1,016,051 (file on disk: 1,015,785).
