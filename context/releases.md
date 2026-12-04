# Log rilis production V2

Satu baris per rilis ke https://stillway-two.vercel.app/ (dari `main`). Teks rilis lengkap ada di keputusan yang disebut, di `context/archive/decisions-D001-D209.md`; mulai D-212, rilis dicatat **di sini saja**, bukan sebagai keputusan baru. Skor Lighthouse 13.6.0 lokal, median 3 run kecuali disebut lain.

| Tanggal | Isi (keputusan) | Catatan rilis | Merge ke main | Cek production | Belum terbukti / sisa |
| --- | --- | --- | --- | --- | --- |
| 2026-11-20 | Deploy awal V2 oleh pengguna | D-086 | — | — | Project kemudian diberi Root Directory `web-v2` (D-094) |
| 2026-11-20 | S10–S11; kesebelas section V2 terbangun | D-101 | Developer `4c1a1df` | — | — |
| 2026-11-24 | Revisi 23–24 Nov (D-134–D-165) untuk QA rekan pengguna | D-166 | Developer `6610feb` | — | — |
| 2026-11-27 | Target performa 90+ dan revisi transisi (D-191, D-192) | D-193 | `1ad8147` | mobile 96, desktop 100; LCP 1,73 s, TBT 194 ms, CLS 0,004 | Satu run mobile 80 |
| 2026-11-30 | Hero meja lampu dan ketebalan ukiran (D-194) | D-196 | `8f5e8bd` | mobile 96→98, desktop 100 (di Developer) | — |
| 2026-11-30 | Fade hero → S02 (D-197) | D-198 | `2d2a224` | Markup dan skrip baru tersaji | — |
| 2026-11-30 | Footer: tautan Sans Brothers dan media sosial (D-199) | D-200 | `b98c189` | 7 tautan benar; mobile 96–98, desktop 100 | Belum diuji di HP fisik/Safari |
| 2026-11-30 | QA performa, CTA aksesibel, footer mobile (D-195, D-201, D-202) | D-203 | `34af609` | mobile 96, desktop 100, A11y/BP 100 | — |
| 2026-12-02 | URL tanpa #hash, teks bisa diblok (D-204) | D-205 | `0d2a36e` | Lighthouse ditunda atas permintaan pengguna | Belum diuji di iPhone/Safari fisik |
| 2026-12-02 | QA 2 Des: G-22, M-23, G-20 (D-206) | D-207 | `0650754` | desktop 99–100; mobile median 94 (fluktuatif) | Uji ulang M-23 di iPhone dan G-20 di Safari |
| 2026-12-02 | S06 menjadi video yang diputar mengikuti scroll (D-208) | D-209 | `4f747a2` | mobile 98, desktop 100, A11y/BP 100; video hanya dimuat dekat S06 | Scrub video di Safari iOS, Low Power, decode di Android menengah, toolbar Safari; performa M-17, M-18, G-21 |
