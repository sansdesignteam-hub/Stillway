# Cek manual iPhone untuk D-195 (performa scroll)

Dipakai setelah Developer selesai tahap A dan PM 2 meninjau hasilnya. iOS Simulator tidak dipakai karena membuat Mac berat (pengguna, 30 Nov).

- **Perangkat:** iPhone 12 Pro Max, sama seperti rekaman 28–29 Nov. Uji di **Safari** dan **Chrome**. Jika sempat, ulangi di Android Zenfone 10 (Chrome).
- **Cara merekam:** sama seperti sebelumnya. Rekam layar, scroll dari S01 sampai footer dengan kecepatan biasa, lalu kirim lewat WhatsApp supaya kualitasnya setara dengan rekaman lama.
- **URL uji ulang resmi: production https://stillway-two.vercel.app/**, setelah D-195 tahap A+B dirilis (keputusan pengguna 30 Nov). Link preview di bawah hanya untuk cek cepat.
- **URL tahap A:** deployment `4e8d24d` (kode `ba4ffc6`, D-195 tahap A + D-194). Bisa dibuka tanpa login sampai ±1 Des 12:05 WIB: https://stillway-duscj7g51-sans-brothers.vercel.app/?_vercel_share=Ym7N5JssmQzJ9vy6GRDSzLaxJYkGdWym. Link ini dikunci ke satu deployment, jadi tidak putus saat ada push baru. Jika link meminta login atau sudah kedaluwarsa, minta link baru ke PM.

## A. Address bar dan tinggi layar (M-11, M-18, M-20 bagian 1)

1. Address bar/toolbar **tetap terlihat dan tidak mengecil** selama scroll dari atas sampai bawah, seperti ayocin.com. Di Chrome iOS, toolbar atas dan bawah tidak muncul/hilang.
2. Hero S01: ring dan wordmark tidak goyang atau ter-scale, dan tidak ada strip abu-abu di bawah layar.
3. S06: tangan dan cincin tidak terpotong di bawah layar.
4. Putar HP ke landscape lalu kembali ke portrait. Halaman tetap rapi dan posisi scroll tidak loncat jauh.
5. Ketuk status bar (jam di atas layar) untuk scroll ke atas, lalu catat apakah halaman ikut kembali ke atas. *Ini perilaku bawaan iPhone yang bisa hilang karena wrapper scroll baru; catat saja hasilnya.*
6. Tarik ke bawah di paling atas halaman (pull-to-refresh / overscroll). Catat apakah terasa aneh atau tersangkut.

## B. Jeda/beku di titik yang dulu bermasalah (M-21, M-17, M-18)

Catat apakah layar **diam sebentar lalu loncat**. Target: tidak ada beku yang terasa (Safari <300 ms, Chrome iOS <200 ms).

| Titik | Dulu (Safari / Chrome iOS) |
|---|---|
| S02 Why: ring hero berubah ke "rhythm" | 100 ms / **967 ms** |
| S03 Sleep: ring ke state 23:10 | 133 ms / **615 ms** |
| S06 Details | 150 ms / 217 ms |
| S07: kartu "The everyday." membesar | **400 ms** / 117 ms |
| S08 Features (paling patah di Safari, 21 fps) | – |
| S09 App: layar HP berganti | **383 ms** / **1.665 ms** |
| S09 → S10 | Chrome iOS beku sampai loncat |
| S11 Close/FAQ dan footer | 150 ms / **900 ms** |

## C. Khusus Safari (M-17)

1. Di S06, **tekan lama** di area tangan/cincin saat scroll: section tidak boleh terblok biru dan menu Salin/Temukan tidak boleh muncul.
2. Teks paragraf biasa masih bisa diseleksi dengan tekan lama (fungsi normal tidak hilang).
3. Warna toolbar bawah Safari mengikuti section (terang di section terang, gelap di section gelap), tidak cokelat terus.

## D. Fungsi yang bisa rusak karena wrapper scroll baru

1. Menu navbar (≡): buka, pilih section, menu tertutup, dan halaman pindah ke section yang dipilih. Saat menu terbuka, halaman di belakangnya tidak ikut ter-scroll.
2. Tombol jam/panah di navbar dan tombol "Find your size" mengarah ke tempat yang benar.
3. Accordion FAQ S11 bisa dibuka/tutup, dan halaman tidak loncat saat dibuka.
4. Crossfade S06 → S07 dan S09 → S10 (D-192) tetap sama seperti sebelumnya.
5. Ring S10 bisa di-drag/putar, dan swipe di ring tidak ikut menggulir halaman secara aneh.
6. Footer: semua link bisa diketuk, dan logo besar tampil penuh.
7. Settings iPhone → Accessibility → Motion → **Reduce Motion ON**: halaman tetap bisa di-scroll sampai bawah tanpa tersangkut.

## E. Masih di luar D-195 tahap A (dicek setelah tahap B)

- M-19: navbar tidak menimpa teks di S10, S11, dan footer.
- M-20: ruang kosong di bawah kartu S07 dan setelah panel S10 sudah rapat.

## Laporan yang dibutuhkan PM 2

Rekaman per browser dan catatan singkat per poin (OK / tidak OK + detik di video). PM 2 mengukur fps dan jeda dari rekaman dengan cara yang sama seperti kartu M-16 sampai M-18, lalu membandingkannya dengan tabel 28–29 Nov dan target D-195.
