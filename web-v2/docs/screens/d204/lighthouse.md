| build | preset | perf (runs) | LCP | TBT | CLS | FCP | SI | a11y | best pr. | SEO | benchmark |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | mobile | **98** (98 / 98 / 98) | 2.41 s | 8 ms (27 / 7 / 8) | 0.004 | 1.05 s | 1.05 s | 100 | 100 | 63 | 3232 / 3261 / 3258 |
| before | desktop | **100** (100 / 100 / 100) | 0.29 s | 0 ms (0 / 0 / 0) | 0.014 | 0.29 s | 0.31 s | 100 | 100 | 63 | 3263 / 3261 / 3263 |
| after | mobile | **98** (98 / 96 / 98) | 2.42 s | 30 ms (30 / 24 / 32) | 0.004 | 1.21 s | 1.21 s | 100 | 100 | 63 | 3249 / 3259 / 3224 |
| after | desktop | **100** (100 / 100 / 100) | 0.29 s | 0 ms (0 / 0 / 0) | 0.014 | 0.29 s | 0.32 s | 100 | 100 | 63 | 3206 / 3249 / 3185 |

Lighthouse 13.6.0, local static server with gzip, median of 3. SEO 63 is the intended `noindex`. After: mobile TBT 8 → 30 ms and FCP +0.16 s in these runs; the score is unchanged.
