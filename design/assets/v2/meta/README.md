# Aset meta website V2 — favicon, ikon perangkat, dan og:image

Favicon dan ikon: **usulan F-07 (D-188), menunggu tinjauan PM**, dibuat 27 November 2026 oleh Visual Director. Menggantikan favicon huruf "S" (D-126). `og-image.jpg` tidak diubah. `web-v2/` tidak diubah; Developer yang memasang.

## File

| File | Piksel | Latar | Pakai |
|---|---|---|---|
| `favicon.svg` | vektor, persegi | transparan, Ink/Paper ikut tema | tab peramban |
| `favicon-32.png` | 32×32 | tile Paper sudut membulat | cadangan tanpa SVG |
| `favicon-16.png` | 16×16 | tile Paper sudut membulat | cadangan 16 px |
| `apple-touch-icon.png` | 180×180 | Paper solid, tanpa alfa | layar utama iOS |
| `icon-192.png`, `icon-512.png` | 192, 512 | Paper solid, tanpa alfa | web manifest (aman juga untuk `maskable`) |
| `og-image.jpg` | 1200×630 | — | `og:image`, `twitter:image` |
| `preview-f07.png` | lembar bukti | — | tidak dipasang di web |

```html
<link rel="icon" href="/favicon-16.png" type="image/png" sizes="16x16">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

`icon-192.png` dan `icon-512.png` dipakai lewat web manifest (`icons`). Peramban memilih sendiri di antara PNG dan SVG; cek hasilnya saat pemasangan.

## Keputusan desain

- **Simbol:** path diambil dari `../logo/stillway-lockup-03a-dark.svg` (versi light bentuknya sama), tanpa wordmark.
- **Warna:** Variable Figma (D-168): Ink = Neutral/900 `#231F20`, Paper = Neutral/50 `#F7F5F0`, sama dengan token `Logo/logo-primary` Light/Dark. SVG lockup masih berisi `#222320` / `#FAF9F5`.
- **favicon.svg transparan + `prefers-color-scheme`:** simbol bisa memakai 95% lebar kanvas, sehingga takik mendapat piksel lebih banyak daripada bila ada tile. Batasan: mengikuti tema sistem, bukan warna tema kustom peramban; dukungan favicon SVG/media query tidak sama di semua peramban, karena itu PNG cadangan memakai tile.
- **PNG kecil dan ikon perangkat:** latar Paper, simbol Ink, terbaca di tab terang maupun gelap.
- **Penyederhanaan optis (hanya PNG kecil; elips tidak diubah):**
  - 32 px: takik dilebarkan +0,6 unit dan diperdalam 1 unit.
  - 16 px: takik miring diganti dua celah tegak 1×3 px pada grid piksel, berjarak 2 px.
  - `favicon.svg` memakai bentuk asli. Bila dirender 16 px di layar 1×, dua takik samar; di layar retina (32 px perangkat) terbaca.
- **Ukuran di ikon perangkat:** lebar simbol 66% kanvas, di dalam zona aman maskable (lingkaran radius 40%).

## og:image

- **Sumber:** `design/3d/v2/renders/s01-polished/s01-polished-landed-p1.png` (render three.js S01 dari GLB ring acuan V2 dengan material `silver_polished` di atas latar Hero, D-071/D-085). Bukan gambar AI, jadi ring dan engraving "Stillway" sama dengan ring acuan dan logonya bersih (D-073). Pantulan lumut tetap ada sesuai D-118; ring tetap terbaca silver.
- **Crop 1:1** (x 120–1320, y 150–780 dari render 1440×900), tanpa resample, sehingga ring tetap tajam. Overlay debug di kiri bawah render berada di luar crop.
- **Wordmark "STILLWAY"**: kapital, Geist Medium, tracking −3% (aturan Display 1), lebar dari margin 40 sampai 1160 seperti hero (x 40–1400 di 1440). Warna Paper.
- **Scrim**: Night #1B0B06 dari atas (±42% di tepi atas, habis di ±62% tinggi) ditambah redup 10% merata, seperti lapisan gelap hero live, agar wordmark terang terbaca di dinding plaster.
- Ring berada di tengah sehingga tetap terlihat bila platform memotong gambar jadi persegi.
- Satu-satunya teks: "STILLWAY" (bahasa Inggris). Tidak ada harga atau tagline; `og:title` dan `og:description` diisi Developer.

## Membuat ulang

Favicon dan ikon: `design/v2/scripts/meta-favicon.mjs` (Node dengan paket `sharp` dan `puppeteer-core`, serta Google Chrome), dijalankan dari root repo. Butuh `design/assets/v2/logo/`.

```sh
NODE_PATH=<folder node_modules> node design/v2/scripts/meta-favicon.mjs
```

og:image: `design/v2/scripts/meta-og.py` (Python + Pillow, numpy; font Geist instance wght 500).

```sh
python meta-og.py <s01-polished-landed-p1.png> Geist-Medium.ttf og-image.jpg 0.42 120 150
```
