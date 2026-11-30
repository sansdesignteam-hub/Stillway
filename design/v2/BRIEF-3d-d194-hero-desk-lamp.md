# Brief 3D Designer: D-194 (1) latar hero baru dan tone cahaya ring/alas

Keputusan: D-194 di `context/decisions.md` (worktree PM, main). Model: Fable 5.2 (realisme berat). Kerjakan **setelah** brief `BRIEF-3d-d194-engrave-weight.md` selesai (ring dengan ukiran yang sudah dibetulkan harus dipakai di render ini).

## Sumber
Latar hero S01 baru dari pengguna: `/Users/zaimmaulana/Orca/projects/Smart Ring/design/assets/v2/s01/Hero_BG_Stillway_Desk_Lamp_3840x2400.webp` (3840×2400, 16:10). Salin ke `design/assets/v2/s01/` di branch Anda. Ini menggantikan `Hero_BG_Stillway_New_3840x2400.avif` (D-186).

Perbedaan dengan foto D-186 (bandingkan sendiri): adegan sama (buku kiri, lampu keramik kanan atas, laptop kanan bawah), tetapi crop/posisi berubah (lampu lebih terpotong di kanan atas, laptop lebih rendah, buku sedikit lebih kecil), dan **cahayanya lebih redup dan lebih dramatis**: latar belakang lebih gelap, sorot lampu di meja lebih sempit dan berada di kanan-tengah, sisi kiri meja lebih gelap.

## Yang harus dikerjakan (alur sama dengan D-186, `design/3d/v2/HANDOFF-s01-pedestal.md`)
1. Kalibrasi ulang kamera/perspektif ke foto baru (garis meja, titik hilang serat kayu). Posisi alas dan ring di frame tetap sama dengan layout web sekarang (ringLeft, skala) kecuali perspektif menuntut lain. Laporkan perubahan angkanya.
2. **Sesuaikan tone pencahayaan objek 3D dengan foto baru:** arah, warna, dan intensitas key light mengikuti lampu di foto baru; ambient/fill diturunkan sesuai latar yang lebih gelap; highlight hangat di rim ring (D-185) tetap ada tetapi selaras dengan lampu baru; bayangan alas dan ring jatuh konsisten dengan sorot lampu baru. Ring tetap Silver yang terbaca (jangan sampai hampir hitam), alas oak menyatu dengan nada meja.
3. Render ulang semua plate dengan nama file yang sama (`plate-s01-3840.png`, `-mobile-`, `still-s01-*`, `ring-overlay-s01-*`, `layer-pedestal-rgba-*`, `layer-desk-multiply-*`) dan perbarui JSON lampu/pose yang dibaca web.
4. Pertahankan polish D-186b (defocus, pori, saturasi, pantulan) di plate baru.

## Bukti (deliverable)
- Still sebelum/sesudah (foto D-186 vs foto baru) desktop dan mobile, plus crop 100% di kontak alas–meja dan ring, di `design/3d/v2/renders/d194/`.
- Tabel angka: kamera, lampu (arah/warna/intensitas) lama vs baru, luma ring dan alas vs meja di sekitarnya.
- Bagian baru "D-194" di atas `HANDOFF-s01-pedestal.md` untuk Developer: file, angka JSON, yang berubah.
- Commit di branch `3D-Designer`. Jangan merge ke main. Laporkan jujur tanda CG yang masih tersisa.

Batas edit: hanya worktree 3D-Designer.
