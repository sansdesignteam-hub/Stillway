## Mobile emulation (Chrome, touch scroll 1000 px/s, DPR 3, first visit)

Per section: mean fps | long tasks (longest, ms) | longest gap between two frames (ms). The calmer of two runs per configuration; both runs are in `runs/`.

### 390×746, CPU 4× slower

| Section | Before: fps | long tasks | longest gap | After: fps | long tasks | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 59.5 | 0 | 50 | 60 | 0 | 33 |
| S02 Why | 59.8 | 0 | 34 | 59.8 | 0 | 33 |
| S03 Sleep | 57.8 | 2 (78) | 116 | 60 | 0 | 18 |
| S04 Activity | 54.7 | 4 (215) | 232 | 58.2 | 0 | 51 |
| S05 Insight | 56.7 | 1 (111) | 99 | 57.2 | 0 | 67 |
| S06 Details | 58 | 2 (85) | 100 | 59.4 | 0 | 49 |
| S07 Specs | 59.4 | 0 | 34 | 59.8 | 0 | 33 |
| S08 Features | 57 | 2 (61) | 67 | 59.3 | 0 | 51 |
| S09 App | 59.7 | 0 | 34 | 59 | 0 | 50 |
| S10 Finishes | 60 | 0 | 18 | 59.4 | 0 | 34 |
| S11 Close | 59.3 | 0 | 50 | 59.5 | 0 | 34 |

- **Stillway before:** median 59.9 fps, mean 58.2 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 3 (2.9/min) · ≥150 ms: 1 · longest gap 232 ms · long tasks 11 (max 215 ms)
- **Stillway after:** median 59.9 fps, mean 59.2 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 67 ms · long tasks 0 (max 0 ms)
- **ayocin.com:** median 59.9 fps, mean 59.1 fps · sections ≥45 fps 12/12 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 83 ms · long tasks 5 (max 62 ms)

| ayocin.com, twelfth of the page | fps | long tasks | longest gap |
|---|---|---|---|
| P01 | 60.1 | 0 | 18 |
| P02 | 59.1 | 5 (62) | 83 |
| P03 | 60 | 0 | 18 |
| P04 | 60 | 0 | 18 |
| P05 | 60 | 0 | 18 |
| P06 | 60 | 0 | 18 |
| P07 | 60 | 0 | 18 |
| P08 | 59.4 | 0 | 33 |
| P09 | 55.8 | 0 | 50 |
| P10 | 58.9 | 0 | 34 |
| P11 | 58.2 | 0 | 34 |
| P12 | 58 | 0 | 50 |

All runs (gaps ≥100 ms / longest gap ms): before 13 / 300, 3 / 232 · after 0 / 67, 28 / 3183 · ayocin 0 / 83

### 390×746, CPU 6× slower

| Section | Before: fps | long tasks | longest gap | After: fps | long tasks | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 46.9 | 3 (118) | 134 | 57.3 | 1 (82) | 100 |
| S02 Why | 54.3 | 2 (113) | 117 | 56.4 | 3 (104) | 116 |
| S03 Sleep | 50.4 | 7 (267) | 333 | 59.5 | 0 | 50 |
| S04 Activity | 59.4 | 0 | 34 | 59.5 | 0 | 33 |
| S05 Insight | 59.3 | 0 | 50 | 59.4 | 0 | 49 |
| S06 Details | 59.7 | 0 | 34 | 57 | 2 (96) | 116 |
| S07 Specs | 59.9 | 0 | 34 | 59.3 | 0 | 66 |
| S08 Features | 59.3 | 0 | 50 | 58.5 | 1 (82) | 100 |
| S09 App | 58.2 | 0 | 50 | 59.1 | 0 | 67 |
| S10 Finishes | 59.4 | 0 | 33 | 59.4 | 0 | 33 |
| S11 Close | 59.8 | 0 | 33 | 60 | 0 | 18 |

- **Stillway before:** median 59.9 fps, mean 57.3 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 9 (8.7/min) · ≥150 ms: 2 · longest gap 333 ms · long tasks 12 (max 267 ms)
- **Stillway after:** median 59.9 fps, mean 58.7 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 4 (3.9/min) · ≥150 ms: 0 · longest gap 116 ms · long tasks 7 (max 104 ms)
- **ayocin.com:** median 59.9 fps, mean 59 fps · sections ≥45 fps 2/2 · gaps ≥100 ms: 5 (2/min) · ≥150 ms: 2 · longest gap 233 ms · long tasks 17 (max 140 ms)

| ayocin.com, twelfth of the page | fps | long tasks | longest gap |
|---|---|---|---|
| P01 | 57.5 | 1 (53) | 67 |
| P02 | 59.1 | 16 (140) | 233 |

All runs (gaps ≥100 ms / longest gap ms): before 171 / 1966, 9 / 333 · after 4 / 116, 93 / 2700 · ayocin 5 / 233

### 390×833, CPU 4× slower

| Section | Before: fps | long tasks | longest gap | After: fps | long tasks | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 59.8 | 0 | 34 | 59.9 | 0 | 33 |
| S02 Why | 60 | 0 | 18 | 59.6 | 0 | 34 |
| S03 Sleep | 59.7 | 0 | 34 | 60 | 0 | 18 |
| S04 Activity | 60 | 0 | 18 | 59.9 | 0 | 33 |
| S05 Insight | 59.8 | 0 | 34 | 58.3 | 1 (81) | 100 |
| S06 Details | 59.9 | 0 | 34 | 59.7 | 0 | 34 |
| S07 Specs | 60 | 0 | 18 | 58.6 | 1 (65) | 83 |
| S08 Features | 59.6 | 0 | 34 | 59.4 | 1 (53) | 50 |
| S09 App | 59.2 | 0 | 50 | 59.4 | 0 | 66 |
| S10 Finishes | 60 | 0 | 18 | 59.4 | 0 | 33 |
| S11 Close | 59.8 | 0 | 34 | 60 | 0 | 18 |

- **Stillway before:** median 59.9 fps, mean 59.8 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 50 ms · long tasks 0 (max 0 ms)
- **Stillway after:** median 59.9 fps, mean 59.5 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 1 (0.9/min) · ≥150 ms: 0 · longest gap 100 ms · long tasks 3 (max 81 ms)
- **ayocin.com:** median 59.9 fps, mean 57.1 fps · sections ≥45 fps 11/12 · gaps ≥100 ms: 3 (3.8/min) · ≥150 ms: 0 · longest gap 132 ms · long tasks 9 (max 115 ms)

| ayocin.com, twelfth of the page | fps | long tasks | longest gap |
|---|---|---|---|
| P01 | 57.5 | 2 (66) | 100 |
| P02 | 43.9 | 7 (115) | 132 |
| P03 | 60 | 0 | 18 |
| P04 | 59.7 | 0 | 34 |
| P05 | 60 | 0 | 18 |
| P06 | 57.4 | 0 | 116 |
| P07 | 60 | 0 | 18 |
| P08 | 59.7 | 0 | 34 |
| P09 | 60 | 0 | 18 |
| P10 | 58.9 | 0 | 34 |
| P11 | 59.7 | 0 | 33 |
| P12 | 60 | 0 | 18 |

All runs (gaps ≥100 ms / longest gap ms): before 2 / 150, 0 / 50 · after 1 / 100, 51 / 601 · ayocin 3 / 132

### 390×833, CPU 6× slower

| Section | Before: fps | long tasks | longest gap | After: fps | long tasks | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 57.4 | 0 | 67 | 59.5 | 0 | 50 |
| S02 Why | 56.3 | 2 (66) | 101 | 56.8 | 2 (96) | 100 |
| S03 Sleep | 59.3 | 0 | 82 | 59.2 | 0 | 34 |
| S04 Activity | 58.8 | 0 | 66 | 59.3 | 0 | 34 |
| S05 Insight | 59.6 | 0 | 33 | 59.4 | 0 | 50 |
| S06 Details | 58.4 | 0 | 66 | 59.8 | 0 | 34 |
| S07 Specs | 56.3 | 1 (50) | 67 | 59.9 | 0 | 33 |
| S08 Features | 57.4 | 2 (84) | 100 | 58.6 | 0 | 68 |
| S09 App | 58.9 | 0 | 50 | 58.1 | 0 | 84 |
| S10 Finishes | 59.4 | 0 | 34 | 58.8 | 0 | 50 |
| S11 Close | 59.6 | 0 | 34 | 59.5 | 0 | 33 |

- **Stillway before:** median 59.9 fps, mean 58.2 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 2 (1.8/min) · ≥150 ms: 0 · longest gap 101 ms · long tasks 5 (max 84 ms)
- **Stillway after:** median 59.9 fps, mean 59.1 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 1 (0.9/min) · ≥150 ms: 0 · longest gap 100 ms · long tasks 2 (max 96 ms)
- **ayocin.com:** median 59.9 fps, mean 58 fps · sections ≥45 fps 12/12 · gaps ≥100 ms: 5 (2.4/min) · ≥150 ms: 3 · longest gap 201 ms · long tasks 17 (max 198 ms)

| ayocin.com, twelfth of the page | fps | long tasks | longest gap |
|---|---|---|---|
| P01 | 60 | 0 | 18 |
| P02 | 58 | 16 (198) | 201 |
| P03 | 56.9 | 0 | 133 |
| P04 | 59.7 | 0 | 34 |
| P05 | 60 | 0 | 18 |
| P06 | 58.4 | 0 | 34 |
| P07 | 54.5 | 0 | 34 |
| P08 | 57.9 | 0 | 34 |
| P09 | 58.2 | 0 | 34 |
| P10 | 56.9 | 0 | 34 |
| P11 | 57.4 | 0 | 50 |
| P12 | 58.2 | 1 (52) | 51 |

All runs (gaps ≥100 ms / longest gap ms): before 25 / 1284, 2 / 101 · after 1 / 100, 50 / 466 · ayocin 5 / 201

## Desktop (Chrome 1440×900, DPR 2, wheel scroll 1500 px/s through Lenis, no throttle)

Per section: mean fps | gaps ≥100 ms | longest gap (ms). The calmer of two runs.

### First visit (empty cache, scroll starts 2.5 s after the ring appears)

| Section | Before: fps | gaps ≥100 ms | longest gap | After: fps | gaps ≥100 ms | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 60.2 | 0 | 18 | 59.7 | 0 | 33 |
| S02 Why | 60 | 0 | 18 | 59.7 | 0 | 34 |
| S03 Sleep | 60 | 0 | 18 | 60 | 0 | 18 |
| S04 Activity | 60 | 0 | 18 | 59.8 | 0 | 34 |
| S05 Insight | 60 | 0 | 18 | 60 | 0 | 18 |
| S06 Details | 59.4 | 0 | 67 | 59.7 | 0 | 49 |
| S07 Specs | 60 | 0 | 18 | 60 | 0 | 18 |
| S08 Features | 60 | 0 | 18 | 58.6 | 0 | 51 |
| S09 App | 60 | 0 | 18 | 59.8 | 0 | 33 |
| S10 Finishes | 60 | 0 | 18 | 60 | 0 | 18 |
| S11 Close | 60 | 0 | 18 | 60 | 0 | 18 |

- **Before:** median 59.9 fps, mean 59.9 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 67 ms · long tasks 0 (max 0 ms)
- **After:** median 59.9 fps, mean 59.8 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 51 ms · long tasks 1 (max 60 ms)

All runs (gaps ≥100 ms / longest gap ms): before 8 / 651, 0 / 67 · after 0 / 51, 10 / 299

### Return visit (reload with a warm cache)

| Section | Before: fps | gaps ≥100 ms | longest gap | After: fps | gaps ≥100 ms | longest gap |
|---|---|---|---|---|---|---|
| S01 Hero | 60.2 | 0 | 18 | 60.1 | 0 | 18 |
| S02 Why | 60 | 0 | 18 | 59.7 | 0 | 33 |
| S03 Sleep | 59.4 | 0 | 33 | 60 | 0 | 18 |
| S04 Activity | 60 | 0 | 18 | 60 | 0 | 18 |
| S05 Insight | 58.1 | 1 | 134 | 60 | 0 | 18 |
| S06 Details | 60 | 0 | 18 | 60 | 0 | 18 |
| S07 Specs | 60 | 0 | 18 | 60 | 0 | 18 |
| S08 Features | 60 | 0 | 18 | 60 | 0 | 18 |
| S09 App | 59.7 | 0 | 51 | 60 | 0 | 18 |
| S10 Finishes | 60 | 0 | 18 | 60 | 0 | 18 |
| S11 Close | 59.8 | 0 | 33 | 59.2 | 0 | 66 |

- **Before:** median 59.9 fps, mean 59.8 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 1 (1.2/min) · ≥150 ms: 0 · longest gap 134 ms · long tasks 2 (max 127 ms)
- **After:** median 59.9 fps, mean 59.9 fps · sections ≥45 fps 11/11 · gaps ≥100 ms: 0 (0/min) · ≥150 ms: 0 · longest gap 66 ms · long tasks 0 (max 0 ms)

All runs (gaps ≥100 ms / longest gap ms): before 1 / 184, 1 / 134 · after 0 / 66, 12 / 467


