# Brief 3D Designer: D-194 (2) ketebalan ukiran "Stillway" dikembalikan

Keputusan: D-194 di `context/decisions.md` (worktree PM, main). Model: Sonnet 5.5 (tugas kecil).

## Masalah
Pengguna melihat huruf ukiran "Stillway" di ring 3D production (https://stillway-two.vercel.app/, hero S01) **lebih tebal** daripada iterasi sebelumnya. Penyebabnya G-18 (commit `480bd74`, `design/3d/v2/ring-engrave-bevel.py`): "rounded 0.04 mm lip" ditambahkan **di luar** kontur huruf, sehingga setiap goresan melebar. Bukti: `design/3d/v2/renders/g18/blender-logocloseup-before-after.png` (kiri sebelum, kanan sesudah). Pengguna menyukai ketebalan **sebelum G-18** (Geist Medium, kontur asli D-071, GLB di `0742ce3`).

## Yang harus dikerjakan
1. Kembalikan lebar goresan huruf persis ke kontur sebelum G-18 (Geist Medium, tinggi ±2 mm, kedalaman 0,10 mm, posisi sama; D-071).
2. Kehalusan tepi dari G-18 boleh dipertahankan **hanya jika tidak menambah lebar**: bevel/round harus masuk ke dalam kontur huruf (inset), bukan keluar. Jika tidak bisa tanpa melebar, buang lip dan pertahankan smooth normals saja. Lebar optis huruf harus sama dengan `0742ce3`.
3. Ekspor ulang kedua GLB web dengan nama yang sama: `design/3d/v2/stillway-ring-v2-silver_web.glb` dan `stillway-ring-v2-silver-polished_web.glb` (pakai `ring-export-web.py`). Ukuran file tidak boleh naik signifikan dibanding `480bd74` (PageSpeed 90+, D-191).
4. Jangan ubah material, pose, kamera, atau plate S01. Itu tugas lanjutan (D-194 (1)).

## Bukti (deliverable)
- Close-up Blender tiga panel: `0742ce3` | `480bd74` | baru, sudut dan lampu sama, di `design/3d/v2/renders/d194/`.
- Pengukuran lebar goresan (px pada render close-up yang sama) untuk minimal 3 huruf (S, t, w) di ketiga versi. Baru harus ±1 px dari `0742ce3`.
- Close-up sudut grazing S03 State 1 (ring hitam): cek bahwa aliasing G-18 tidak kembali parah. Laporkan jujur bila ada sisa.
- Commit di branch `3D-Designer` dengan pesan `fix(3d): D-194 engraving back to pre-G-18 stroke weight ...`. Catat di `design/3d/v2/HANDOFF-v2-ring.md`. Jangan merge ke main.

Batas edit: hanya worktree 3D-Designer (`design/3d/v2/`). Output yang tampil di web berbahasa Inggris (tidak ada teks baru di sini).
