# Storylines — Panduan hapus dan pulihkan marker

## Rekomendasi: Satu record, tiga langkah

**Perangkat dan bentuk:** rekaman layar aplikasi RAPI bergerak dari daftar Kejadian ke Sampah marker, kembali ke daftar aktif, lalu ke Log Aktivitas.

Admin memilih satu kejadian contoh, memindahkannya ke Sampah, lalu memulihkannya. Setelah itu ia menghapus record contoh lain secara permanen dan memeriksa catatan aksinya. Alur ini menunjukkan bahwa penghapusan biasa mempertahankan data, sedangkan penghapusan permanen tetap meninggalkan audit log.

- **Dua detik pertama:** halaman Kejadian sudah terbuka; satu record ilustrasi terlihat di tabel.
- **Rangkaian:** pilih record → pindahkan ke Sampah → buka Sampah marker → pulihkan → hapus permanen record ilustrasi lain → periksa Log Aktivitas.
- **Tampilan:** rekaman UI frontend sungguhan; bidang data sintetis yang mengikuti response API; pita caption di bawah layar.
- **Suara:** narasi Bahasa Indonesia dengan suara Putri dari HeyGen, instrumental lembut di bawah narasi, tanpa efek bunyi dekoratif.

## Alternatif 1: Data aman di Sampah

Mulai dari daftar marker, lalu fokus pada record yang masuk ke Sampah dan kembali setelah dipulihkan. Alur ini lebih menekankan ketenangan pengguna dan mempertahankan satu kejadian yang sama sepanjang video.

## Alternatif 2: Jejak audit

Mulai dari Log Aktivitas, telusuri catatan penghapusan permanen, lalu mundur ke Sampah dan daftar aktif. Bentuk ini menekankan audit, tetapi kurang langsung untuk pengguna yang pertama kali mencari cara menghapus.

## Asumsi produksi

- Durasi mengikuti tempo narasi, sekitar 35–45 detik.
- Format landscape 16:9, 1920 × 1080, 30 fps.
- Video memakai voiceover Bahasa Indonesia, caption tersinkron, dan musik instrumental lembut.
- Akses HeyGen tersedia melalui akun Free yang sudah terhubung. Voiceover sekitar satu menit dan musik katalog dipilih tanpa membuat avatar atau menggandakan suara siapa pun.
- Semua record di layar adalah ilustrasi; tidak ada request video yang mengambil data backend produksi.
