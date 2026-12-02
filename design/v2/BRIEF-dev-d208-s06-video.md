# Brief Developer: D-208 S06 diganti video on scroll (PM 2)

Keputusan: **D-208** di `context/decisions.md`. Model: **Fable 5.2** (pekerjaan lintas section dan sensitif performa). Kerjakan di worktree child yang dibuat PM 2 (berbasis `main`), `web-v2/`.

## Tujuan

Section **S06 (Details)** diganti **video yang diputar mengikuti scroll** (scroll-scrubbed). Video dibuat teman pengguna: ring di meja → jatuh dari tepi → ring masuk ke jari. Tampilan sudah disetujui lewat mockup; **ikuti mockup persis**:

- `design/v2/mockups/s06-video/overview-desktop.jpg`, `S06-desktop-1440x900-1…5.png`
- `design/v2/mockups/s06-video/overview-mobile.jpg`, `S06-mobile-390x844-1…5.png`

Mockup dipotret dari production dengan navbar, font, token, dan copy asli. Video dan teks di mockup dirakit secara manual, jadi ukur jarak dari gambar dan token CSS, bukan dari tebakan.

## Aset (sudah ada di repo, `design/assets/v2/s06-video/`)

| File | Ukuran | Pakai untuk |
|---|---|---|
| `web/s06-desktop-1080-av1.mp4` | 938 KB | desktop, jika didukung |
| `web/s06-desktop-1080-h264.mp4` | 2,3 MB | desktop, cadangan (Safari) |
| `web/s06-mobile-4x5-av1.mp4` | 498 KB | HP, jika didukung |
| `web/s06-mobile-4x5-h264.mp4` | 991 KB | HP, cadangan (Safari/iPhone) |
| `web/s06-{desktop,mobile}-{first,last}.webp` | 11–26 KB | gambar diam: sebelum video siap, dan untuk reduced motion (`last`) |
| `source-s06-ring-fit-1920x1080-hevc.mov` | 12 MB | **sumber saja, jangan dimuat di web** |

Semuanya 276 frame, 24 fps, 11,5 detik, tanpa audio, keyframe tiap 6 frame, tanpa B-frame (agar loncat ke frame mana pun cepat). HP: crop tengah 4:5 (720×900). Salin yang dipakai ke `web-v2/public/` (atau lokasi aset yang mengikuti konvensi repo). Jangan memuat file `.mov`.

## Perilaku

1. **Diputar mengikuti scroll.** Posisi scroll di S06 menentukan `video.currentTime`. Gunakan GSAP/ScrollTrigger atau pola yang sudah ada di `scripts/story.ts`, dan scroll lewat `.scroller` (`scripts/scroll.ts`, bukan `window.scrollY`). Beri sedikit penghalusan (mis. lerp pada currentTime) agar tidak kaku, tanpa terasa tertinggal.
2. **Pemuatan malas.** Video **tidak** diunduh saat halaman dibuka. Mulai unduh saat pengunjung mendekati S06 (mis. 1–2 section sebelumnya, atau lewat `IntersectionObserver` dengan margin besar). Sebelum siap, tampilkan `first.webp`. Pakai `preload="auto"` hanya setelah mendekati S06.
3. **Pilih sumber:** AV1 jika `canPlayType('video/mp4; codecs="av01.0.05M.08"')` mengembalikan `probably/maybe`, jika tidak H.264. Ukuran HP vs desktop mengikuti `matchMedia` (breakpoint yang sama dengan layout S06 lain). Jangan mengunduh dua-duanya.
4. **iOS Safari:** `muted`, `playsinline`, `webkit-playsinline`, tanpa autoplay. Karena video dikendalikan scroll, pastikan Safari mengizinkan `currentTime` diubah sebelum pernah diputar (trik umum: panggil `play()` lalu `pause()` setelah interaksi pertama, atau set `currentTime` setelah `loadedmetadata`). Uji di Safari desktop; iPhone asli diuji Sans di production.
5. **`prefers-reduced-motion`:** tampilkan `last.webp` (ring sudah terpasang) tanpa video, dengan teks state akhir.
6. **Gagal memuat / jaringan lambat:** tetap menampilkan `first.webp` dengan teks, tanpa area kosong, tanpa error di konsol.
7. **Transisi:** S05 → S06 dan S06 → S07 (crossfade D-192) tetap bekerja. Teks, urutan, dan animasi masuk-keluar S06 yang sudah ada tidak dipakai lagi. Samakan perilaku masuk-keluar dengan section lain.

## State dan teks (copy tidak berubah, ambil dari `src/content/copy.ts`)

| State | Posisi video | Teks |
|---|---|---|
| 1 | detik 0,5 | `details.headline` "Made to be forgotten." |
| 2 | detik 3,0 | `steps[0]` "One quiet band" + body |
| 3 | detik 5,6 | `steps[1]` "Softened edges" + body |
| 4 | detik 7,6 | tanpa teks |
| 5 | detik 11,5 | `fits` "Then, it just fit." + body |

Timeline: pemetaan scroll → detik video dan titik pergantian teks dibuat mulus, dengan jarak scroll S06 yang masuk akal (target total sekitar 4–5 layar HP, bukan lebih panjang dari S06 sekarang). Frame 7,6 s ke 11,5 s adalah ring jatuh lalu masuk jari, jadi sebaiknya itu mendapat jarak scroll terbanyak.

## Tata letak (ikuti mockup)

**Desktop**
- Video layar penuh (`object-fit: cover`) di belakang teks.
- Teks rata kiri di `left: var(--margin)`, `top: var(--content-top)`.
- Judul memakai heading-1 token. Paragraf `--t-para-md`, warna `--stone`.
- Paragraf **2 baris** di state 2 dan 3 (lebar kolom 640 px, `text-wrap: balance`).
- State 5: layout rata kiri seperti state 2/3, paragraf **1 baris** ("Slip it on in the morning and stop thinking about it."). Teks tidak boleh bertabrakan dengan jari.

**HP**
- Video 4:5 menempel di bawah, lebar penuh. **Tepi atas dipudarkan** dengan mask halus berkurva (*smootherstep*) sepanjang **30%** tinggi video. Tabel stop-nya ada di skrip mockup (`shoot4.mjs` di scratchpad PM; hitung ulang: `t³(6t²−15t+10)` untuk t = 0…1 dalam 13 stop).
- Teks **rata tengah**, turun **40 px** dari posisi `--content-top` (jarak navbar → judul ±70 px).
- Paragraf maksimal selebar area konten, `text-wrap: balance`: **3 baris** di state 2 dan 3, **2 baris** di state 5 (`max-width` ±190 px).
- Latar video (#EEEEE2) sedikit lebih gelap dari latar situs (#F7F5F0). Pudar tepi atas menyamarkannya. Jika masih terlihat sambungan di HP, samakan dengan menyesuaikan latar S06 atau menambah tint tipis, tanpa mengubah warna section lain.

**Dihapus**
- **Progress bar 4 titik** di S06 (desktop dan HP).
- Ring 3D S06, foto tangan `A-1-hand-left-alpha`, model meja `models/s06-table.glb`, animasi jatuh dan pasang (D-173/D-174), dan pose `s06-pose.json`.
- Pastikan stage 3D tidak lagi memuat aset S06, dan **hitungan program shader** yang pertama digambar saat scroll tetap 0.

## Arsip dan rollback (jangan hapus histori)

S06 versi 3D sudah diarsipkan oleh PM di `main@08f0e34`: tag `archive/s06-3d-before-video` dan branch `archive/s06-3d`. Selain itu, **simpan kode S06 lama sebagai arsip** di `web-v2/_archive/s06-3d/` (file `Details.astro`, `sections/details.ts`, serta daftar aset dan file lain yang terkait, tidak ikut dibangun oleh Astro) dengan `README.md` berisi langkah rollback yang cepat: apa yang dikembalikan, dan perintah git yang setara. Aset biner besar (GLB, foto tangan) boleh tetap di histori git dan tidak perlu disalin ke arsip, tetapi README harus menyebut commit/tag tempat aset itu berada.

## Batasan

- Copy, section lain, dan kualitas 3D S01–S05 dan S07+ tidak berubah. Perbaikan D-195 (wrapper `.scroller`), D-204 (tanpa #hash, teks bisa diseleksi), dan D-206 tetap utuh.
- Tidak menambah beban per frame di luar S06. Skor Lighthouse mobile dan desktop harus tetap ≥90 (production terakhir: mobile median 94–98, desktop 99–100); Accessibility 100, `noindex` tetap.
- Aksesibilitas: video diberi `aria-hidden` dengan alt teks lewat elemen sr-only (ring terpasang di jari), tombol dan link tetap bisa diklik.
- Commit kecil `feat(web-v2): D-208 (n) …`, push branch untuk preview. **Jangan deploy production dan jangan merge ke main.** PM yang merilis.

## Bukti (`design/v2/reports/d208/`)

1. Screenshot desktop (1440×900) dan HP (390×844) tiap state 1–5, berdampingan dengan mockup, dan pixel-diff atau catatan selisih.
2. Pemuatan malas terbukti: tabel permintaan jaringan saat membuka halaman (tidak ada mp4 S06) dan saat mendekati S06 (satu mp4 saja, ukurannya cocok). Uji desktop dan HP, serta Chrome (AV1) dan Safari (H.264).
3. Kehalusan scroll: fps dan jeda ≥100 ms di S05 → S06 → S07 pada Chrome dengan CPU throttle 4× dan 6×, 390×746 dan 1440×900, sebelum dan sesudah.
4. Safari desktop: video ikut scroll mundur dan maju tanpa patah (rekam atau strip frame).
5. Hitungan program shader (0 yang pertama digambar saat scroll), cek fungsi D-195 dan D-204, dan Lighthouse mobile dan desktop (median 3, build lokal).
6. README: apa yang diubah dan dihapus, file yang diubah, ukuran JS/aset sebelum dan sesudah, **apa yang belum bisa dibuktikan tanpa iPhone asli**.
