# Brief Developer: D-206 QA 2 Des (G-22, M-23, G-20), PM 2

Keputusan: **D-206** di `context/decisions.md` (main). Kartu QA Figma `ejtNpUf0FdEYMgAbcENMCH` node `40004772:7862`, hanya kartu ber-opacity 100%. Model: **Sonnet 5.5**. Kerjakan di worktree child yang dibuat PM 2 (berbasis main `5ec01cb`, sudah berisi D-195 sampai D-205), bukan di worktree `Developer`.

**Arsitektur yang wajib dihormati:**
- D-195: halaman di-scroll di wrapper `.scroller`. Posisi scroll selalu lewat `src/scripts/scroll.ts`, tidak pernah `window.scrollY`.
- D-204: URL tanpa `#hash`, dan `ghost.ts` menandai teks transparan.
- Tampilan lain, copy, timing animasi, dan kualitas 3D tidak berubah.

**Kartu performa (M-17, M-18, G-21) ditunda.** Pengguna meminta pengecekan performa dilakukan setelah update aset video. Jangan mengerjakannya di sini, dan jangan menambah beban per frame.

## 1. G-22: S10 Finishes, padding bawah panel tidak seimbang (desktop)

Di desktop 1512 px, panel "Stillway Ring · $299" berjarak 24 px di atas dan 32 px di kiri/kanan, tetapi **60 px di bawah**. Penyebabnya elemen kosong `<p class="fn__note">` (20 px) ditambah gap grid 16 px.

**Target:**
- Padding panel seimbang di semua sisi: bawah = kiri/kanan = 32 px, dan atas sebaiknya juga 32 px.
- `fn__note` yang kosong tidak memakan ruang, misalnya `.fn__note:empty { display: none }`, atau tampil absolut hanya saat ada pesan. Pastikan pesan yang muncul (jika ada) tidak menggeser layout secara kasar.
- Cek di desktop 1280, 1440, dan 1512, tablet 768/1024 (M-15), serta HP 375/390. Tombol "Choose …" tidak terpotong dan panel M-20 di HP tetap rapi.

## 2. M-23: iPhone, mockup HP S09 menutupi teks dan bagian bawahnya terpotong

Laporan 1 Des (screenshot Sans + rekaman iPhone 15 Chrome detik 71). Di iPhone, toolbar bawah Chrome/Safari tetap terlihat (D-195) dan memakan ±80–100 px. Akibatnya, di **semua state S09** (heart rate, sleep, recovery):
1. Bagian atas mockup HP menutupi baris kedua teks pembuka ("…through the day, at a glance.").
2. Bagian bawah mockup terpotong: layar HP berhenti di "Peak · Lowest" lalu hilang ke fade tangan.

Di Android Chrome sudah aman, dan **jangan diubah**.

**Target:** di tinggi layar pendek, teks pembuka terbaca penuh dan mockup HP terlihat utuh.
- Di mobile, S09 disusun sebagai kolom: teks pembuka → mockup → caption, dengan jarak minimal ±16 px. Mockup tidak menimpa teks.
- Ukuran mockup mengikuti sisa tinggi layar (`svh`). Contohnya `height: min(52svh, 520px)` dengan lebar mengikuti rasio foto tangan dan HP. Di layar pendek mockup mengecil.
- Fade/mask tangan dimulai di bawah layar HP (setelah "Peak · Lowest"), bukan memotong isi app.
- Pertahankan koordinat layar di foto tangan D-162 (layar HTML harus tetap pas di dalam HP).
- Cek di viewport **390×640** (iPhone 15 Chrome), **428×700** (iPhone 12 Pro Max dengan toolbar), **375×600**, **390×664** (Safari), dan **412×915** (Android, harus sama seperti sebelumnya). Cek ketiga state S09 serta crossfade S09 → S10 (D-192).
- Jangan menambah layer atau decode baru. Ketiga layar S09 tetap dibiarkan ter-paint (D-195 (3)), dan transisi tetap memakai transform/opacity.

## 3. G-20: Safari desktop, bintik-bintik di cahaya sensor ring

Rekaman Sans 30 Nov (MacBook, Safari). Saat lampu sensor ring menyala di S03 Sleep (hijau) dan S08 Features (hijau, biru "Blue at night", violet "Recovery", merah "Red means it's off"), muncul bintik gelap/warna-warni di area glow sekitar jendela sensor. Di Chrome hasilnya halus, jadi ini khusus Safari. Ini **masalah render, bukan performa**.

Mulai dari kode glow yang ada: `src/scripts/glow.ts`, `glowPaint.ts`, `glow.worker.ts`, dan shader ring di `ring/stage.ts`. Cari dari mana bintiknya: render target presisi rendah (8-bit karena HalfFloat tidak didukung), noise/dither yang terlalu besar, nilai warna di luar rentang sebelum additive/bloom, atau premultiplied alpha pada canvas 2D/ImageBitmap di Safari.

**Target:** glow di Safari sehalus Chrome, tanpa menurunkan kualitas 3D dan tanpa menambah beban per frame.
- Uji langsung di Safari desktop di Mac ini. Buka build lokal dengan `open -a Safari <url>`. Jika perlu otomatisasi (`safaridriver`), minta izin ke PM lewat `ask`, jangan mengubah pengaturan sistem sendiri.
- Bandingkan screenshot S03 dan S08 (keempat warna) di Safari dan Chrome, sebelum dan sesudah, di posisi scroll yang sama.

## Batasan

- Commit kecil per poin dengan format `fix(web-v2): D-206 (n) …` dan baris Co-Authored-By untuk modelmu.
- Push branch untuk preview. **Jangan deploy production dan jangan merge ke main/Developer.**
- Setelah selesai, jalankan ulang cek fungsi D-195/D-204 yang ada (`design/v2/reports/d195/tools`, `web-v2/docs/screens/d204/tools`), hitungan program shader (0 yang pertama digambar saat scroll), dan Lighthouse mobile/desktop (median 3, build lokal; ≥90, a11y 100).

## Bukti (`design/v2/reports/d206/`)

- G-22: screenshot panel sebelum/sesudah dan angka padding keempat sisi di setiap lebar.
- M-23: strip sebelum/sesudah ketiga state S09 di kelima viewport, dengan angka jarak teks → mockup dan bagian bawah layar HP yang terlihat.
- G-20: crop Safari vs Chrome sebelum/sesudah (S03 dan keempat warna S08), serta penjelasan penyebabnya.
- README: penyebab, perubahan, file yang diubah, hasil cek, dan **apa yang belum bisa dibuktikan tanpa iPhone asli** (M-23 diuji ulang Sans di production).
