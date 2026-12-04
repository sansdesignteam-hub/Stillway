# Catatan keputusan proyek

Diperbarui: 2026-12-04 · Batas ukuran: 40 KB · Mengikuti Standar Workflow AI v1.0 (`~/Orca/projects/AI Workflow Standard/`)

**Cara membaca.** File ini hanya memuat keputusan yang **masih berlaku**, diringkas per topik dengan ID asalnya. Teks asli lengkap D-001 sampai D-209 (termasuk yang sudah digantikan atau dibatalkan) ada di `context/archive/decisions-D001-D209.md`. Log rilis ada di `context/releases.md`, dan pertanyaan terbuka di `context/open-questions.md`.

**Aturan pembaruan.** Keputusan baru hanya dicatat setelah persetujuan eksplisit pengguna, lengkap dengan kutipannya. ID diberikan **hanya oleh PM di main** lewat `scripts/next-id.sh`, dan ID berikutnya adalah D-213. Isi keputusan maksimal 3 kalimat: detail teknis masuk ke brief, sedangkan hash commit, ID deploy, dan angka Lighthouse masuk ke `releases.md`. Jika keputusan berubah, perbarui ringkasan di bawah, pindahkan teks lama ke arsip, lalu jalankan `scripts/context-lint.sh`.

---

## Keputusan baru (sejak penataan 4 Desember 2026)

| ID | Tanggal | Keputusan | Sumber persetujuan | Hubungan |
| --- | --- | --- | --- | --- |
| D-182 | 2026-12-04 (berlaku sejak 27 Nov) | Hero S01 memakai DPR supersampling (desktop supersampling, HP 2,5) agar ring tajam. Nomor ini sudah dipakai di D-183 dan brief performa, tetapi barisnya baru dicatat sekarang. | Pengguna, 4 Desember 2026: "D-182: setuju" | Dirujuk D-183, `BRIEF-dev-qa27-performance.md`, `BRIEF-dev-pagespeed-90.md`; penurunan DPR saat scroll ditunda (D-190) |
| D-210 | 2026-12-04 | Standar Workflow AI v1.0 disetujui untuk proyek berikutnya dan disimpan di luar repo, di `~/Orca/projects/AI Workflow Standard/`. Batas 2 putaran arah di kode diubah menjadi pemicu tinjauan (PM menawarkan kembali ke mockup), bukan batas keras, karena arah bisa berubah mengikuti feedback klien. Bot Orca tidak dipakai untuk kerja 24/7. | Pengguna: "Tidak jadi pakai bot … standar nya saya setujui dengan catatan batas 2 kali ganti arah belum bisa saya pastikan, karena ketika berjalannya projek kemungkinan ada yang berubah tergantung feedback client. Untuk paket ini disimpan bisa kamu pindahkan ke folder sendiri di luar repo stillway" | — |
| D-211 | 2026-12-04 | Konteks Stillway dirapikan mengikuti sistem konteks standar: `decisions.md` hanya memuat keputusan berlaku, teks asli diarsipkan, dan rilis, pertanyaan terbuka, serta status dipisah ke file sendiri. ID ganda diperbaiki di arsip (D-052b; D-183 dan D-185 dicatat dua kali). PM juga memakai pemilihan model 4 tingkat dari standar (Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2), memperbarui D-184. | Pengguna: "boleh kamu rapikan juga Stillwaynya"; konfirmasi penerapan Opus 5.5: "D-211: oke" | Memperbarui D-184 |
| D-212 | 2026-12-04 | Worker boleh memakai model GPT lewat Codex sebagai penyedia kedua; Claude tetap default. Padanan kandidat dari katalog Codex: Ringan `gpt-6-luna`, Standar `gpt-6.2-sol`, Berat `gpt-6.2-astra` (effort `high`), visual `gpt-6.1-terra`. Setiap padanan baru dipakai rutin setelah lolos uji coba pada satu kartu QA dengan brief dan kriteria review yang sama. | Pengguna, 4 Desember 2026: "Setuju, cek model GPT dari Codex lalu commit ke main" (atas usulan PM menambah penyedia dan uji coba) | Memperbarui D-211 |

---

## 1. Proyek, brand, dan aturan konten

| Topik | Yang berlaku | ID asal |
| --- | --- | --- |
| Jenis proyek | Design exploration Smart Ring e-commerce untuk portofolio Sans Brothers, bukan produk atau klien nyata. Pembaca: calon klien e-commerce dan founder brand. Kemampuan yang ditonjolkan: brand storytelling, art direction, dan UX e-commerce. | D-001, D-002, D-008–D-010 |
| Cara kerja | Brief disusun lewat pertanyaan bertahap. Usulan bukan keputusan. Tunggu persetujuan sebelum desain atau build. Konteks bersama untuk Codex dan Claude Code ada di folder ini. | D-003, D-006, D-007 |
| Kejujuran | Nama, fitur, harga, dan konten fiktif diberi label ilustratif sampai disetujui. Dilarang mengarang hasil bisnis, testimoni, atau pengujian pengguna. | D-004, D-005 |
| Brand dan produk | Stillway: smart ring untuk memahami ritme tidur, aktivitas, dan istirahat. Karakter tenang, peka, dan jelas. Pasar internasional, premium wajar. Paket konsep satu model USD 299 tanpa langganan; Silver, Black, Gold; charger dan sizing kit termasuk. | D-011–D-015, D-017 |
| Bahasa | Semua teks website dan mockup berbahasa Inggris. Dokumen internal boleh berbahasa Indonesia. | D-021 |
| Lingkup | Hanya Home/landing page. Tanpa cart, checkout, akun, backend, form data, newsletter, atau aplikasi penuh. | D-018, D-022, D-069 |
| Spesifikasi V2 | Angka konsep tampil tanpa label ilustratif: 7 hari, 100 m, 4 g / 2,6 mm, ukuran 6–13, iPhone & Android, $299. "30-night trial" dan FAQ retur menjadi kebijakan konsep. Disclaimer di footer tetap, dan "All app data is simulated." menjadi satu-satunya penanda data simulasi. | D-067, D-068, D-161 |
| Copy | Sumber copy V2 adalah `context/home-copy-v2.md`. Copy V1 dibekukan. | D-066 |

## 2. Peran, proses, dan alat

| Topik | Yang berlaku | ID asal |
| --- | --- | --- |
| Peran | Strategy Director menangani pesan dan copy. Visual Director menangani visual, aset, dan image generation. 3D Designer menangani objek 3D di `design/3d/` tanpa mengubah kode web. Developer membangun `web-v2/`. | D-019, D-020, D-046, D-060 |
| PM | Claude Code di main adalah PM: menyusun brief, meninjau, mencatat keputusan, merilis, dan melapor. PM tidak mengerjakan visual atau kode produksi. Model dipilih per tugas: Haiku 5.5 (ringan), Sonnet 5.5 (standar), Opus 5.5 (berat), Fable 5.2 (paling berat: realisme 3D/render). Worker juga boleh memakai GPT lewat Codex sesuai padanan D-212 (masih uji coba). | D-184, D-211, D-212 |
| Versi website | V1 (`web/`, stillway-one.vercel.app) dibekukan. V2 (`web-v2/`) adalah versi aktif. | D-059 |
| Hosting | Production V2 = https://stillway-two.vercel.app/ dari `main`, project Vercel `stillway-two` dengan Root Directory `web-v2`. `noindex` disengaja. | D-025, D-094 |
| Staging | Preview branch `Developer`: https://stillway-two-git-developer-sans-brothers.vercel.app (perlu login Vercel team). Tugas PM 2 memakai branch `MZaimM/dev-dNNN-*` yang di-merge ke `Developer` lalu ke `main` dengan `--no-ff`. | D-130, D-203, D-207, D-209 |
| Uji HP | Uji ulang di HP dilakukan di production setelah rilis, dengan checklist manual. iOS Simulator tidak dipakai. | D-195 |
| QA | Papan QA Figma `40004772:7862`. Hanya kartu ber-opacity 100% yang diproses; kartu 20–30% diabaikan. PM mengubah status kartu ke "Need review" setelah memverifikasi hasil. | D-169, D-170, D-187, D-206 |
| Target performa | Lighthouse/PageSpeed Performance ≥ 90 di mobile dan desktop (median 3 run). Accessibility dan Best Practices 100. SEO diabaikan karena `noindex`. | D-191 |

## 3. Fondasi teknis dan visual V2

| Topik | Yang berlaku | ID asal |
| --- | --- | --- |
| Ring | Logo hanya teks "Stillway" yang diukir di ring. Lampu sensor hanya di jendela A: hijau (heart rate), biru (sleep), ungu (recovery), dan merah berarti ring mati. Finish glossy `silver_polished`, `black_polished`, dan Gold 18K cerah (`finishes.json`). | D-061, D-062, D-079, D-085, D-099, D-100 |
| Render | Satu canvas WebGL `position: fixed`, satu ring 3D yang posenya diatur scroll. DPR hero di-supersample (desktop, HP 2,5). | D-063, D-182 |
| Foundation | Palet, token, dan text style dari Figma Foundation, disinkronkan ke Variable Figma terbaru (ramp Cocoa baru, Ochre dihapus, Night Neutral/950). Display/Heading memakai `clamp()` 390→1440. | D-134, D-135, D-168 |
| Tipografi | Hanken Grotesk di seluruh V2. Teks tidak berwarna oranye; eyebrow tanpa kurung siku. | D-156, D-170 |
| Cahaya gelap | Cahaya pojok cocoa S03 (canvas + dither) juga dipakai di sambungan 03→04, S04, S08, dan S11. | D-139 |
| Aset | Studio Paper/Sand. Karakter tetap C-02 (laki-laki). Foto AI: logo di ring harus bersih atau tidak terlihat. | D-058, D-064, D-065, D-073 |
| Scroll | Halaman di-scroll di wrapper `.scroller`, dan posisi scroll selalu lewat `src/scripts/scroll.ts`. Toolbar mobile tetap terlihat. | D-195 |
| URL dan seleksi | URL tetap `/` tanpa `#hash`, reload mulai dari hero, dan teks bisa diblok (`ghost.ts` untuk teks transparan). | D-204 |
| Navigasi | Logo navbar dan footer memakai lockup 03A; footer selebar konten. Penanda progres global minimalis, hilang saat idle, bisa diklik ke section, dan disembunyikan di mobile. CTA "Find your size" menuju S10; tombol panah mobile punya nama aksesibel. | D-171, D-176, D-183, D-187, D-201 |
| Tombol | Pill mengikuti pola hover ayocin.com (HE-09b). | D-190 |
| Favicon | Favicon dan og:image dari Visual Director terpasang. | D-132 |

## 4. Keadaan berlaku per section

Ringkasan keadaan production per 4 Desember 2026 (main `4f747a2`). Rincian setiap poin ada di keputusan yang disebut, dengan keputusan terbaru di depan.

| Section | Keadaan berlaku | ID acuan |
| --- | --- | --- |
| S01 Hero | Foto meja lampu hangat (`Hero_BG_Stillway_Desk_Lamp_3840x2400.webp`). Alas berupa plate foto + proxy 3D tak terlihat. Ring 3D dengan bayangan PCSS, highlight hangat, dan tilt hover di desktop. Ketebalan ukiran sudah disesuaikan. Transisi ke S02 berupa satu fade ke Paper. | D-197, D-194, D-186, D-185, D-181, D-180 |
| S02 Why | Latar Paper polos. Ke S03 memakai scroll biasa dengan ring sticky; teks kecil mobile lewat di belakang ring. Label "Why Stillway" dihapus. | D-148, D-137, D-136, D-171, D-089 |
| S03 Sleep | Ring meredup lalu diterangi cahaya pojok cocoa dan menjadi hangat; sensor hijau menyala setelah ring terang. Statistik tetap 2× sampai keluar layar. | D-172, D-140, D-137, D-136 |
| S04 Activity & rest | Day arc dari Figma dengan sambungan Lensa 03→04. Lima foto mengikuti frame State 3. Judul "Activity and rest." seluruhnya putih. | D-172, D-158, D-141, D-138 |
| S05 Insight | Sambungan dari foto 15:30 ke Dusk, kartu kaca beranimasi, judul tanpa reflow, chip "LAST NIGHT" bergaris putih. | D-158, D-143, D-142 |
| S06 Product details | **Video yang diputar mengikuti scroll** (11,5 detik; AV1 + H.264, dimuat malas, cadangan gambar diam, reduced motion menampilkan frame terakhir). Menggantikan seluruh S06 3D. Arsip rollback: tag `archive/s06-3d-before-video`, branch `archive/s06-3d`, dan `web-v2/_archive/s06-3d/`. Copy tetap. | D-209, D-208 |
| S07 Specs & benefits | Motion kartu tumpukan berkedalaman bergaya obsidianassembly.com. Penutup "The everyday." satu baris dengan latar foto 4K tiga ring, kartu di belakang teks, dan exposure diturunkan. S06→S07 di desktop hanya fade. | D-209, D-189, D-185, D-175, D-172, D-151, D-153, D-149 |
| S08 Features | Mengikuti Figma empat state, termasuk lampu merah. Ring netral, legenda berupa label. | D-158, D-154, D-141 |
| S09 The app | UI app HTML terikat scroll di dalam foto tangan variasi B. Heart rate, Sleep, dan Recovery diperkaya. Di iPhone mockup mengikuti `svh` dan tidak menutupi teks. S09→S10 crossfade di desktop, scroll biasa di mobile. | D-207, D-192, D-172, D-165, D-164, D-163, D-162 |
| S10 Finishes | Swatch Silver/Black/Gold dengan toggle Daylight/Lamp. Tombol "Choose … · $299" hanya memunculkan catatan konsep. Padding panel seimbang. Mobile memakai scroll biasa dengan ring stabil, dan rotasi drag tidak berlebihan ke S11. | D-207, D-171, D-165, D-100, D-074, D-069 |
| S11 Closing, FAQ, footer | FAQ terbuka; jawaban Battery lengkap. Footer berisi tautan Sans Brothers, email tebal, dan lima media sosial, dengan komposisi mobile yang dirapikan. | D-202, D-199, D-171, D-099 |

## 5. Ditunda (bukan keputusan aktif)

Pekerjaan yang pernah disebut tetapi sengaja ditunda pengguna. Rinciannya ada di `open-questions.md`.

- Kartu performa M-17, M-18, G-21 menunggu pengecekan setelah video S06 (D-206, D-208).
- Render ulang gambar diam cadangan ring untuk G-18 ("nanti saja") dan penurunan DPR saat scroll (D-190).
