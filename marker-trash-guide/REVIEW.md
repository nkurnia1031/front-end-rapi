# Review produksi

## Pilihan cerita

Video mengikuti satu alur administrasi yang lengkap: memilih record ilustrasi, memindahkannya ke Sampah marker, memulihkannya, lalu menghapus record ilustrasi lain secara permanen dan melihat Log Aktivitas. Alur ini menjelaskan perbedaan penghapusan biasa dengan penghapusan permanen, termasuk jejak auditnya.

Rekaman memakai UI frontend RAPI yang sebenarnya. Request API saat pengambilan layar dijawab dengan fixture sintetis, sehingga tidak ada data pengguna atau backend produksi yang direkam. Label data ilustrasi tetap tampak di video.

## Pemeriksaan

- `hyperframes check`: 0 error dan 0 warning pada komposisi final.
- Screenshot diperiksa pada pembuka, fokus tindakan, perubahan status, log aktivitas, dan penutup dalam tampilan landscape dan phone.
- Audio final berdurasi 35,533 detik, 48 kHz stereo; hasil ukur −13,9 LUFS terintegrasi, −12,8 LUFS maksimum jangka pendek, true peak −4,8 dBTP, dan 0 clipping.
- `pnpm run build`: lulus pada Node 24.23.0 dengan Next.js 16.5.1 dan `forceWorkerThreads`. Next.js memberi peringatan bahwa strategi paksa melewati perlindungan atas bug teardown worker Node.js yang diketahui; strategi biasa sengaja kembali ke child process pada versi Node ini dan tidak menghindari masalah koneksi loopback Hostinger.
- Playwright headless pada 1440 × 900 dan 390 × 844: halaman Panduan tampil, video/poster/VTT merespons HTTP 200, transkrip bisa dibuka, tombol admin tersedia, konten dapat discroll sampai bawah, dan tidak ada error JavaScript.

## Alternatif cerita

- **Data aman di Sampah:** satu record yang sama terlihat masuk ke Sampah dan kembali setelah dipulihkan. Lebih menekankan pemulihan, tetapi tidak menunjukkan jejak penghapusan permanen.
- **Jejak audit:** dimulai dari Log Aktivitas lalu menelusuri penghapusan ke Sampah. Lebih menekankan audit, tetapi alurnya kurang langsung bagi pengguna baru.

## Batas peninjauan

UI dan caption diperiksa visual dari hasil snapshot HyperFrames. Audio diukur secara teknis; pemeriksaan ini tidak menggantikan mendengarkan hasil render penuh oleh penutur Bahasa Indonesia.
