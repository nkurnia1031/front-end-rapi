# SPEC — Panduan hapus dan pulihkan marker

**GOAL:** Setelah menonton, admin tahu cara memindahkan record satu per satu ke Sampah, memulihkan record, menghapus permanen dengan sadar, dan menemukan audit log-nya.

**OUTPUT:** HyperFrames MP4, 1920 × 1080, 30 fps, landscape.

**TIME:** Durasi akhir 38,2 detik. Narasi memakai timing kata yang sama dengan caption; rekaman layar menyisipkan jeda 2,2 detik setelah pemulihan dan menahan penutup setelah narasi selesai.

**LOOK:** Layar produk hasil rekaman frontend aktual pada 1920 × 900 bagian atas. Pita 180 px di bawah memakai pill hijau gelap `#102B22`, stroke lime `#CFFF42`, dan caption 38 px; kata yang sedang diucapkan berubah ke `#D8FF4F`. Caption mengutip audio, maksimal dua baris dan lebar maksimal 1460 px. Prompt berada di area kosong bawah kiri layar; panel tanya-jawab dan peringatan memakai warna lime/amber, berbeda jelas dari kontrol produk.

**OBJECTS:** Header dan logo RAPI dari frontend; daftar Kejadian; kotak centang; tombol Hapus pilihan; menu Kelola; tabel Sampah marker berisi `id`, `type`, `typeLabel`, `title`, `createdAt`, `updatedAt`, `deletedAt`; tombol Pulihkan pilihan dan Hapus permanen; Log Sistem dengan entri `Hapus Permanen dari Sampah`. Judul dan ID pada contoh dibuat sintetis dan mengikuti skema backend.

**MOTION:** Satu pointer lime 62 × 78 px menempuh jalur antarkontrol pada posisi klik yang direkam; pointer berhenti di target sebelum tiap aksi, mengecil sekali saat klik, lalu keluar setelah Log Aktivitas terbaca. Outline hijau 3 px hanya menyala pada kontrol aktif. Caption karaoke menyorot satu kata sesuai timing ucapan. Prompt "Bisa balik?" memberi 1,2 detik untuk menebak sebelum jawaban muncul. Sesudah narasi pemulihan selesai, layar berhenti 2,2 detik; kartu "Pause dulu" tampil selama 2 detik sebelum record dicentang. Gerak masuk 0,2–0,3 detik, keluar 0,12–0,15 detik; tidak ada loop atau zoom yang menutup konteks.

**SHOTS:**

1. `0–6 s` — Daftar Kejadian terbaca; pointer bergerak ke satu baris dan memilihnya.
2. `6–12 s` — Pointer memilih Hapus pilihan; hasil masuk Sampah ditahan dengan prompt "Belum permanen".
3. `12–18 s` — Sampah marker terlihat; prompt tanya-jawab muncul, lalu pointer memilih Pulihkan.
4. `18–24 s` — Hasil pemulihan ditahan; tampil jeda 2 detik untuk mengecek record sebelum penghapusan permanen.
5. `24–31 s` — Pointer memilih Hapus permanen, lalu Log Aktivitas menampilkan jejaknya.
6. `31 s–akhir` — Tahan audit log dan tutup dengan pesan bahwa menu Sampah khusus admin.

**BANNED:** Data produksi atau identitas anggota; reset semua marker; UI tiruan yang mengganti rekaman frontend; tabel atau tombol yang tidak ada di aplikasi; pointer yang tidak menunjuk aksi nyata; caption yang mengubah ucapan; caption menutupi isi tabel; click rings generik; slang di label kontrol; efek warna/zoom berlebih; musik yang menutupi narasi; logo docked atau end-card promosi.

**QA:** Periksa setiap halaman yang direkam, jalur cursor, posisi highlight/prompt, dan timing jeda. Cocokkan tiap kata caption dengan audio; uji keterbacaan video dan chapter buttons di desktop serta mobile, audibilitas VO terhadap musik, hasil render dan durasi melalui ffprobe. Audit otomatis HyperFrames harus lulus; periksa snapshot dan audio hasil render sebelum rilis.
