# Panduan agen: Stillway

Berlaku untuk semua agen (Codex, Claude Code, worker Orca). Proyek ini mengikuti Standar Workflow AI v1.0 (`~/Orca/projects/AI Workflow Standard/`, D-210).

## Wajib dibaca sebelum bekerja
1. `context/brief.md`: status proyek, URL, lingkup, dan peta konteks.
2. `context/decisions.md`: keputusan yang **masih berlaku**, diringkas per topik dan per section. Teks asli lengkap ada di `context/archive/decisions-D001-D209.md`; buka hanya jika butuh rincian satu keputusan.
3. Brief tugasmu di `design/v2/` (jika kamu worker).
4. Untuk visual: `context/Visual Directions V2/` dan `context/references.md`. Untuk copy: `context/home-copy-v2.md`.

## Aturan inti
- Proyek ini adalah design exploration Smart Ring e-commerce untuk portofolio Sans Brothers, bukan produk atau klien nyata.
- Semua teks yang tampil di website atau mockup wajib berbahasa Inggris, termasuk navigasi, CTA, FAQ, label, dan microcopy. Diskusi dan dokumen internal boleh berbahasa Indonesia.
- Ajukan pertanyaan penting secara bertahap. Rekomendasi atau diamnya pengguna bukan persetujuan.
- Konten rekaan diberi label ilustratif sampai disetujui (pengecualian yang disetujui: angka spesifikasi V2, D-067). Jangan mengarang hasil bisnis, testimoni, riset, pengujian pengguna, atau klaim kesehatan.
- Kerjakan hanya lingkup yang disetujui. Pertanyaan di luar brief diajukan ke PM lewat `ask`, bukan ditebak. Jangan menulis ke memori global tanpa permintaan pengguna.

## Peran
| Peran | Worktree / branch | Memiliki |
| --- | --- | --- |
| PM (Claude Code di main) | `main` | Keputusan dan ID, brief, review, merge, rilis, laporan |
| Strategy Director | `Strategic-Content` | Pesan, struktur konten, copy |
| Visual Director | `Visual-Director` | Arah visual, mockup, aset gambar |
| 3D Designer | `3D-Designer` | Model, material, render di `design/3d/`; tidak mengubah kode web |
| Developer | `Developer` (staging) dan `MZaimM/dev-dNNN-*` per tugas | Kode website di `web-v2/` (`web/` V1 dibekukan) |

## Konvensi
- **ID keputusan** `D-NNN` hanya diberikan PM di main (`scripts/next-id.sh`). Peran lain mengusulkan dengan `P-<PERAN>-n`.
- **Setelah mengubah `context/*.md`**, jalankan `scripts/context-lint.sh .` dan perbaiki pelanggarannya.
- **Brief baru:** `design/v2/BRIEF-<dev|3d|vd|sd|qa>-dNNN-<slug>.md`. Brief lama tidak diganti nama.
- **Bukti:** `design/v2/reports/dNNN/` dengan README berisi penyebab, perubahan, hasil cek, dan hal yang belum terbukti.
- **Commit:** `type(scope): D-NNN ringkasan` dengan baris Co-Authored-By sesuai model.
- **Worker** tidak me-merge ke `main`/`Developer` dan tidak me-deploy production.
- **Model per tugas:** Haiku 5.5 (ringan), Sonnet 5.5 (standar), Opus 5.5 (berat), Fable 5.2 (paling berat: realisme 3D/render). Worker juga boleh memakai GPT lewat Codex: `gpt-6-luna` (ringan), `gpt-6.2-sol` (standar), `gpt-6.2-astra` (berat), masih uji coba (D-212). Sebutkan penyedia dan model di brief dan laporan (D-211).
- **QA:** papan Figma `40004772:7862`. Hanya kartu ber-opacity 100% yang diproses (D-169).
- **URL:** staging https://stillway-two-git-developer-sans-brothers.vercel.app, production https://stillway-two.vercel.app/. Uji ulang di HP dilakukan di production.
- **Arsitektur web-v2 yang wajib dihormati:** scroll lewat `.scroller` dan `src/scripts/scroll.ts` (D-195), URL tanpa `#hash` (D-204), satu canvas WebGL (D-063), target Lighthouse ≥ 90 (D-191).
- **Section berat** (3D, video, scroll pin/scrub, transisi kompleks) sebaiknya punya mockup per state yang disetujui sebelum dikodekan, seperti D-208. Jika arah section berubah untuk kedua kalinya di kode, PM menawarkan kembali ke mockup (D-210).
