# Brief Developer: D-195 performa scroll mobile + desktop (QA 30 Nov, PM 2)

Keputusan: **D-195** di `context/decisions.md` (worktree PM, main). Kartu QA Figma `ejtNpUf0FdEYMgAbcENMCH` node `40004772:7862`, hanya kartu ber-opacity 100%: **M-11, M-21, G-19, M-16, M-17, M-18** (tahap A) dan **M-19, M-20** (tahap B). Kartu ber-opacity 20–30% diabaikan.

Bukti perbandingan (rekaman HP Sans 28–29 Nov, production `1ad8147`):
- Android Chrome (Zenfone 10): Figma `40004883:10005`
- iPhone 12 Pro Max Chrome: `40004901:5915`
- iPhone 12 Pro Max Safari: `40004901:5930`
- Desktop Chrome (MacBook 120 Hz): `40004890:10006`

Pembanding: **ayocin.com** dan **oryzo.ai**. Keduanya memakai 3D/scroll-story berat dan tetap lancar.

**Tampilan, copy, timing, dan urutan animasi yang sudah disetujui tidak boleh berubah**, kecuali yang diminta M-19 dan M-20. Kualitas 3D tidak diturunkan; Oryzo membuktikan 3D di tiap section tetap bisa 48–58 fps. Skor PageSpeed D-193 (mobile ≥90, desktop ≥90) tidak boleh turun.

## Angka sekarang vs referensi

| Situs · perangkat | Median fps | Section ≥45 fps | Jeda ≥100 ms / menit | Jeda terlama | Address bar |
|---|---|---|---|---|---|
| Ayocin · Android Chrome | 50 | 11/12 | 4,9 | 101 ms | tetap |
| Oryzo · Android Chrome | 51 | 11/13 | 1,5 | 107 ms | tetap |
| **Stillway · Android Chrome** | **37** | **4/11** | 4,2 | 109 ms | muncul/hilang |
| Ayocin · iPhone Chrome | 48,5 | 8/10 | – | 133 ms | tetap |
| **Stillway · iPhone Chrome** | **21** | **0/10** | **43** | **1.665 ms** | muncul/hilang |
| Ayocin · iPhone Safari | 41 | 5/10 | 24 | – | tetap |
| **Stillway · iPhone Safari** | **31** | **0/11** | 16 | **400 ms** | muncul/hilang |
| Stillway · Desktop Chrome, kunjungan ulang | 120 | 10/10 | 0 | 28 ms | – |
| Stillway · Desktop Chrome, kunjungan pertama | – | – | 4 jeda | 176 ms (S06 2×, S07, S08) | – |

fps diukur dari rekaman layar, sehingga lebih rendah dari angka sebenarnya. Angka ini dipakai untuk membandingkan, bukan sebagai nilai absolut.

### Titik terberat per section (jeda terlama Android / Safari / Chrome iOS)
- **S09 App** saat layar HP berganti: 102 / 383 / **1.665 ms**. Chrome iOS beku sampai loncat ke S10. fps 29 / 23 / 21.
- **S02 Why** saat ring hero berubah ke "rhythm": 109 / 100 / **967 ms**. Di Chrome iOS ada 15 jeda.
- **S03 Sleep**: 59 / 133 / **615 ms**. Ring langsung loncat ke state 23:10.
- **S07** saat kartu "The everyday." membesar: 109 / **400** / 117 ms.
- **S06 Details**: 103 / 150 / 217 ms. fps 38 / 26 / 17.
- **S08 Features**: fps 34 / **21** / –.
- **S11 Close/footer**: 108 / 150 / **900 ms**.

## Target (disetujui pengguna di kartu Figma, 29 Nov)

- **Android Chrome:** median ≥50 fps · ≥90% section ≥45 fps · jeda ≥100 ms maksimal 1 per menit · tidak ada jeda ≥150 ms · address bar tidak berubah.
- **iPhone Chrome:** median ≥45 fps · ≥80% section ≥45 fps · jeda ≥100 ms maksimal 15 per menit · tidak ada jeda ≥200 ms · toolbar tidak berubah.
- **iPhone Safari:** median ≥40 fps · jeda ≥100 ms maksimal 10 per menit · tidak ada jeda ≥300 ms · address bar tidak berubah.
- **Desktop:** kunjungan pertama juga tanpa jeda ≥100 ms; ≥100 fps di layar 120 Hz (≥55 fps di 60 Hz) di setiap section. Kualitas render dan resolusi tekstur desktop tidak diturunkan.

## Tahap A (Fable 5.2): performa, urut dari dampak terbesar

1. **M-11: address bar/toolbar tetap terlihat seperti ayocin.com.** Ini arahan Sans 28 Nov. Perubahan tinggi viewport saat bar muncul/hilang membuat kanvas 3D di-resize dan section pin dihitung ulang. Ini dugaan terbesar penyebab beku di Chrome iOS (M-18), strip abu-abu di bawah hero, dan tangan S06 yang terpotong 80 px (M-20 bagian 1).
   - Cara yang umum dipakai: dokumen tidak di-scroll (`html, body { height: 100%; overflow: hidden }`). Scroll terjadi di satu wrapper tinggi penuh (`position: fixed; inset: 0; overflow-y: auto`). Lenis dan ScrollTrigger diarahkan ke wrapper itu (`wrapper`/`content` Lenis, `scroller` atau `scrollerProxy` ScrollTrigger). Pelajari dulu cara ayocin.com dan oryzo.ai melakukannya di DevTools.
   - Pastikan semua `pin`, crossfade D-192, navigasi progres D-176, anchor/hash link, tombol navbar, accordion FAQ, scroll keyboard, `scrollTo`, dan `prefers-reduced-motion` tetap jalan.
   - Kanvas WebGL hanya di-resize saat lebar berubah atau orientasi berganti, bukan saat tinggi berubah sedikit. Tujuannya tidak ada `setSize`/realokasi buffer selama scroll.
   - Cek `theme-color` dan warna toolbar Safari agar mengikuti section (M-17 poin 4).
2. **M-21 + G-19: tidak ada kerja berat saat section masuk.** Gambar, tekstur, dan shader disiapkan sebelum section terlihat. Jaga anggaran awal S01 dari D-191 (jangan kembali ke pemuatan semua di awal).
   - Prefetch dan `img.decode()` semua gambar section berikutnya, minimal 1–2 section di depan. Ini termasuk **semua layar HP S09**, foto kartu S07, dan foto S06/S08.
   - Kompilasi shader dan upload tekstur (`renderer.initTexture`, `compileAsync`) untuk section berikutnya dilakukan saat idle, dipecah <50 ms.
   - **Render berhenti saat ring diam.** Jika tidak ada perubahan kamera, objek, atau hover, tidak ada `renderer.render` per frame.
   - S09: pergantian layar HP tidak boleh memicu layout/decode besar. Pakai crossfade `opacity`/`transform` pada layer yang sudah siap. Hindari `display` toggle atau mengganti `src` saat itu juga.
   - S07: kartu "The everyday." yang membesar dianimasikan dengan `transform: scale` (bukan `width/height/top/left`). Layer harus sudah dipromosikan sebelum animasi.
   - S02/S03: transisi ring ke "rhythm" dan ke 23:10 tidak boleh memicu compile atau alokasi baru. Siapkan materi/geometri sebelum section masuk.
   - S11/footer (900 ms di Chrome iOS) dan S08 (21 fps di Safari): profil dan temukan penyebabnya (filter/blur besar, `backdrop-filter`, layer terlalu besar, layout thrash).
3. **Kurangi beban per frame di mobile** tanpa mengubah tampilan. Cek `backdrop-filter`/`filter: blur` di layer besar, jumlah layer komposit, ScrollTrigger yang menulis style di luar `transform`/`opacity`, DPR kanvas di mobile (kualitas yang terlihat tidak boleh turun), dan listener `scroll` yang membaca layout.
4. **M-17 khusus Safari.** Tekan lama saat scroll di S06 tidak boleh memblok section (seleksi biru) atau memunculkan menu Salin/Temukan. Gunakan `user-select: none` dan `-webkit-touch-callout: none` pada area visual/kanvas saja; teks body tetap bisa diseleksi.

## Tahap B (Sonnet 5.5): tata letak, dikerjakan setelah tahap A di-commit

5. **M-19: navbar transparan menimpa teks** di S10 Finishes, S11 Close/FAQ, dan footer, di semua HP. Ikuti "Seharusnya" di kartu Figma M-19 (`40004878:14`): saat konten di bawah navbar bukan scene pinned (S10, S11, footer), navbar diberi latar mengikuti warna section (krem/gelap) dengan blur halus dan transisi opacity ±200 ms. Di scene pinned, navbar tetap transparan seperti sekarang. Alternatifnya, beri konten jarak atas setinggi navbar agar tidak pernah lewat di belakangnya. Tunjukkan before/after.
6. **M-20 bagian 2: tata letak menyesuaikan tinggi layar.** Di tinggi iPhone 12 Pro Max (746 px dengan bar terlihat, 833 px tanpa bar):
   - S07 menyisakan ruang kosong ±460–550 px di bawah kartu.
   - Setelah panel S10 Finishes selesai, ±85% layar kosong sebelum S11 masuk.
   - Rapatkan dengan ukuran berbasis `svh`/clamp, dan pendekkan sisa jarak scroll pin yang kosong. Urutan dan timing animasi tidak berubah. Cek juga di 667 px (iPhone SE) dan 915 px (Android tinggi).

## Batasan

- Kerjakan di worktree child yang dibuat PM 2 (bukan worktree `Developer` yang sedang dipakai PM 1 untuk D-194). Commit kecil per poin, pesan commit mengikuti pola repo `fix(web-v2): D-195 …`.
- Jangan ubah file hero yang sedang dikerjakan PM 1 untuk D-194 (latar foto hero, lampu/tone ring dan alas S01) kecuali perlu untuk resize/scroller. Jika perlu, catat di laporan.
- Jangan cabut `noindex` (D-025). Jangan deploy ke production. Push branch boleh supaya ada preview Vercel.
- Jangan mengubah copy dan aset visual.

## Bukti yang diminta (simpan di `design/v2/reports/d195/`)

1. **Desktop:** trace Chrome (MacBook atau headless 120 Hz) untuk kunjungan pertama dengan cache kosong dan kunjungan ulang. Laporkan tabel per section: fps dan jeda ≥100 ms, before/after.
2. **Mobile emulasi:** Chrome DevTools dengan CPU throttle 4× dan 6×, viewport 390×746 dan 390×833, scroll otomatis yang sama untuk Stillway sebelum, Stillway sesudah, dan ayocin.com. Laporkan tabel per section: fps, long task, dan jeda terlama.
3. **iOS:** jika Xcode/iOS Simulator tersedia (`xcrun simctl list`), uji Safari di simulator iPhone 12 Pro Max. Laporkan apakah address bar tetap terlihat dan section pin tidak bergeser. Jika tidak tersedia, tulis jelas bahwa iOS belum diuji.
4. **Lighthouse** mobile dan desktop, median 3 run, di preview branch. Skor tidak boleh turun dari D-193.
5. Screenshot before/after untuk M-19 dan M-20, serta video atau strip frame S09, S07, S02/S03.
6. Laporan singkat: penyebab tiap jeda yang ditemukan, perbaikannya, dan apa yang **belum** bisa dibuktikan tanpa HP fisik. Uji di HP fisik dilakukan Sans setelah review.
