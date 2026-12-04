# Brief: Stillway (Smart Ring e-commerce)

Diperbarui: 2026-12-04 · Versi sebelum penataan: `context/archive/brief-sebelum-2026-12-04.md`

## Status (per 4 Desember 2026)

- **Fase:** QA dan penyempurnaan V2 setelah rilis. Kesebelas section V2 sudah live sejak 20 November (D-101).
- **Production:** https://stillway-two.vercel.app/ dari `main` (`4f747a2`, D-209). Skor terakhir: mobile 98, desktop 100, A11y/BP 100.
- **Staging:** https://stillway-two-git-developer-sans-brothers.vercel.app (branch `Developer`, D-130).
- **V1** (`web/`, stillway-one.vercel.app) dibekukan (D-059).
- **Terakhir dirilis:** S06 menjadi video yang diputar mengikuti scroll (D-208, D-209).
- **Menunggu:** uji di iPhone/Android asli untuk M-23, G-20, dan video S06, lalu cek performa M-17, M-18, G-21 (`open-questions.md` Q-1 sampai Q-3).
- **Proses:** Claude Code di main sebagai PM; peran Strategy, Visual, Developer, dan 3D di worktree Orca; model dipilih 4 tingkat (D-184, D-211). Workflow mengikuti Standar Workflow AI v1.0 (D-210).

## Peta konteks

| File | Isi |
| --- | --- |
| `context/decisions.md` | Keputusan yang masih berlaku, diringkas per topik dan per section |
| `context/archive/decisions-D001-D209.md` | Teks asli lengkap semua keputusan sampai D-209 |
| `context/releases.md` | Log rilis production |
| `context/open-questions.md` | Pertanyaan, uji yang tertunda, dan pekerjaan terbuka |
| `context/home-copy-v2.md` | Copy V2 (sumber copy aktif, D-066) |
| `context/Visual Directions V2/` | Storyboard v2 REV 3, Moodboard v2.1 (Foundation), arah visual V2; v3 diarsipkan (D-131) |
| `context/references.md` | Telaah kompetitor dan sumber |
| `design/v2/BRIEF-*.md` | Brief tugas per peran |
| `design/v2/reports/` | Bukti dan laporan (audit performa, QA, PDF status) |

`figma-handoff.md`, `home-copy.md`, `visual-directions.md`, `dev-proposal.md`, dan `scope-proposal.md` adalah dokumen fase V1/awal dan dibaca hanya jika perlu sejarahnya.

## 1. Tujuan portofolio

Disetujui 17 November 2026 (D-008 sampai D-010):

- Pembaca utama: calon klien e-commerce dan founder brand.
- Kemampuan yang ditonjolkan: brand storytelling, art direction, dan UX e-commerce.
- Pesan, dalam kata-kata pengguna: "Sans brothers mampu mengembangkan bisnis product dari calon client melalui website dan landing page".

Ini adalah persepsi yang ingin dibangun, bukan klaim hasil bisnis.

## 2. Brand, produk, dan audiens

- Konsep: smart ring untuk memahami ritme tidur, aktivitas, dan istirahat sehari-hari (D-014). Nama Stillway (D-017); ketersediaan domain dan merek belum diperiksa.
- Pasar internasional, premium wajar, bahasa Inggris dan USD (D-011, D-012, D-021).
- Audiens **asumsi** (bukan hasil riset): profesional dan pelaku kreatif sekitar 28–45 tahun dengan rutinitas padat.
- Karakter brand: tenang, peka, dan jelas.
- Paket konsep: satu model USD 299 tanpa langganan wajib; Silver, Black, Gold; charger dan sizing kit termasuk (D-015). Harga belum divalidasi terhadap biaya produksi.
- Tidak ada klaim manfaat klinis atau akurasi. Semua rincian produk fiktif.

## 3. Lingkup

- **Masuk:** Home/landing page V2 sebelas section (S01 Hero sampai S11 Closing/FAQ/footer), desktop dan mobile, dengan 3D, motion, dan video.
- **Di luar:** halaman Product/Cart, checkout, pembayaran, akun, backend, form data, newsletter, dan aplikasi penuh (D-018, D-022, D-069).
- **Anggaran performa:** Lighthouse Performance ≥ 90 mobile dan desktop (median 3 run), Accessibility dan Best Practices 100 (D-191).

## 4. Matriks perangkat

| Perangkat | Browser | Yang menguji | Di mana |
| --- | --- | --- | --- |
| Mac desktop | Chrome, Safari | Agen (PM/Developer) | Build lokal, staging, production |
| Android | Chrome | Sans | Production |
| iPhone | Safari, Chrome | Sans | Production (iOS Simulator tidak dipakai) |

## 5. Struktur studi kasus (usulan, belum disetujui)

1. Pembuka: design exploration mandiri untuk Sans Brothers, peran, lingkup, dan periode aktual.
2. Tujuan: kemampuan yang ingin diperlihatkan dan alasan memilih kategori smart ring.
3. Brief: konsep produk, audiens asumsi, tantangan, dan batas eksplorasi.
4. Referensi dan eksplorasi: sumber, alternatif (V1 vs V2, revisi v3 yang di-rollback), serta alasan memilih atau menolak arah.
5. Keputusan desain: kaitkan struktur, visual, motion, dan 3D dengan brief.
6. Hasil akhir: artefak yang benar-benar dibuat dan kedalaman fungsinya.
7. Evaluasi: hanya pengecekan yang benar-benar dilakukan (Lighthouse, QA internal) beserta metode dan batasannya. Evaluasi internal tidak boleh disebut validasi pengguna.
8. Refleksi: yang berhasil, kompromi, dan langkah validasi berikutnya.

Jangan mengganti hasil bisnis dengan angka fiktif. Pembahasan studi kasus masih terbuka (`open-questions.md` Q-7, Q-8).
