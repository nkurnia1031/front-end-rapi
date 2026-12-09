# SPEC — Panduan hapus dan pulihkan marker

**GOAL:** Setelah menonton, admin tahu cara memindahkan record satu per satu ke Sampah, memulihkan record, menghapus permanen dengan sadar, dan menemukan audit log-nya.

**OUTPUT:** HyperFrames MP4, 1920 × 1080, 30 fps, landscape.

**TIME:** Mengikuti durasi akhir voiceover ditambah penutup 2 detik. Komposisi menggunakan audio yang sama sebagai jam narasi.

**LOOK:** Latar pita caption `#F7FAF8`; warna teks `#17352C`; aksen fokus `#D28A19`; layar produk di 1920 × 900 bagian atas, hasil rekaman frontend aktual. Pita caption mengisi 180 px bagian bawah. Font UI mengikuti hasil rekaman aplikasi (Arial, sans-serif); caption 34 px, maksimal dua baris, lebar maksimal 1440 px. Tidak ada bingkai browser palsu, kartu dekoratif, glow, atau logo terpisah.

**OBJECTS:** Header dan logo RAPI dari frontend; daftar Kejadian; kotak centang; tombol Hapus pilihan; menu Kelola; tabel Sampah marker berisi `id`, `type`, `typeLabel`, `title`, `createdAt`, `updatedAt`, `deletedAt`; tombol Pulihkan pilihan dan Hapus permanen; Log Sistem dengan entri `Hapus Permanen dari Sampah`. Judul dan ID pada contoh dibuat sintetis dan mengikuti skema backend.

**MOTION:** Rekaman UI bergerak sebagai aksi utama. Penunjuk amber sederhana hanya muncul selama klik, bergerak ke sasaran dalam 10–14 frame dan berhenti saat kontrol dapat dibaca. Fokus tombol berupa outline 3 px selama 0,7 detik. Pita caption masuk dengan opacity 0,12 detik; caption diam selama dibaca, keluar 0,12 detik. Tidak ada loop.

**SHOTS:**

1. `0–6 s` — Daftar Kejadian dan record ilustrasi terbaca; tangan/cursor memilih satu baris.
2. `6–12 s` — Tombol Hapus pilihan dan perubahan ke Sampah terlihat.
3. `12–18 s` — Sampah marker menampilkan judul, jenis, ID, serta tanggal; sorot Pulihkan pilihan.
4. `18–24 s` — Record pulih; record ilustrasi Posko dipilih untuk penghapusan permanen.
5. `24–31 s` — Tabel Log Sistem menunjukkan Hapus Permanen dari Sampah.
6. `31 s–akhir` — Tahan tampilan audit log dan tutup dengan pesan bahwa hanya admin mengelola Sampah.

**BANNED:** Data produksi atau identitas anggota; reset semua marker; UI tiruan yang mengganti rekaman frontend; tabel atau tombol yang tidak ada di aplikasi; pointer berulang; caption menutupi isi tabel; efek warna/zoom berlebih; musik yang menutupi narasi; logo docked atau end-card promosi.

**QA:** Periksa setiap halaman yang direkam, posisi highlight dan kursor, ejaan setiap caption terhadap audio, semua teks pada 360 px, audibilitas VO terhadap musik, hasil render dan durasi melalui ffprobe. Audit otomatis HyperFrames harus lulus; periksa snapshot dan audio hasil render sebelum rilis.
