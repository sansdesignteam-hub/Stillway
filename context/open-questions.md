# Pertanyaan dan pekerjaan terbuka

Diperbarui: 2026-12-04 · Menggantikan "Hal yang masih terbuka" dan "Antrean pembahasan" di arsip keputusan, yang basi sejak 18 November.

## Menunggu pengguna (uji dan keputusan)

| # | Hal | Pemilik | Asal | Status |
| --- | --- | --- | --- | --- |
| Q-1 | Uji ulang di iPhone asli (production): M-23 (mockup S09) dan G-20 (glow sensor di Safari desktop) | Sans | D-207 | terbuka |
| Q-2 | Uji S06 video di HP: scrub di Safari iOS untuk video yang belum diputar, mode Low Power, apakah iOS mengunduh seluruh file, decode maju-mundur di Android menengah, tepi bawah di bawah toolbar Safari, sambungan #EEEEE2 ke Paper | Sans | D-209 | terbuka |
| Q-3 | Cek performa kartu M-17, M-18, G-21 (dan video) di production setelah D-209 | PM + Sans | D-206, D-208 | siap dikerjakan |
| Q-4 | Tablet tegak S06 memakai layout 4:5 buatan Developer; belum ada mockup resmi. Perlu disetujui atau dibuatkan mockup? | Pengguna | D-209 (2) | terbuka |
| Q-14 | Uji coba worker Codex (D-212) pada kartu QA MINOR berikutnya, lalu tetapkan padanan GPT yang lolos | PM | D-212 | menunggu kartu QA berikutnya |
| Q-5 | Render ulang gambar diam cadangan ring (G-18) dan penurunan DPR saat scroll | Pengguna | D-190 | ditunda ("nanti saja") |

## Pencatatan yang perlu dilengkapi

| # | Hal | Status |
| --- | --- | --- |
| Q-6 | **D-182** (DPR supersampling hero) belum pernah dicatat. | selesai: dikonfirmasi pengguna 4 Des dan dicatat di `decisions.md` |
| Q-7 | Gerbang persetujuan brief (tantangan rinci, halaman/alur/hasil akhir, aset, narasi studi kasus) tidak pernah dicentang. Dalam praktiknya lingkup Home V2 disetujui lewat D-059–D-070 dan D-101. Perlu ditutup resmi saat penyusunan studi kasus. | terbuka |

## Masih terbuka dari brief awal

| # | Hal | Status |
| --- | --- | --- |
| Q-8 | Narasi studi kasus, peran, bukti proses, dan batasannya (lihat usulan struktur di `brief.md` §5) | belum dibahas |
| Q-9 | Hak pakai, sumber, dan atribusi aset (foto AI, foto dari pengguna, video S06 dari teman pengguna) | belum didokumentasikan |
| Q-10 | Apakah demo production ditautkan dari studi kasus; kapan `noindex` dicabut | belum dibahas |
| Q-11 | Spesifikasi teknis rinci, rentang ukuran, sizing kit, pengiriman, dan retur di luar angka konsep D-067/D-068 | di luar fase ini |

## Kebersihan repo (usulan PM, butuh persetujuan)

| # | Hal | Status |
| --- | --- | --- |
| Q-12 | Riwayat `.git` 1,1 GB karena aset biner. Migrasi ke Git LFS menulis ulang riwayat dan memengaruhi semua worktree, jadi butuh persetujuan dan waktu khusus. | usulan |
| Q-13 | Nama 48 brief di `design/v2/` tidak seragam. Brief baru memakai `BRIEF-<peran>-dNNN-<slug>.md` sesuai standar (D-210); brief lama tidak diganti nama agar rujukan tetap valid. | berjalan |
