# Review produksi

## Pilihan cerita dan interaksi

Video mengikuti satu alur administrasi: memilih record ilustrasi, memindahkannya ke Sampah marker, memulihkannya, lalu menghapus record ilustrasi lain secara permanen dan memeriksa Log Aktivitas. Record fiktif memakai bentuk data dan UI frontend RAPI yang sebenarnya; semua request API saat perekaman dijawab fixture lokal, bukan backend produksi.

Caption mengikuti narasi secara verbatim dan menyorot kata aktif dengan gaya karaoke. Micro-copy tambahan memakai bahasa yang lebih santai—misalnya “Bisa balik?”—tanpa mengubah nama kontrol atau isi instruksi. Cursor bergerak ke kontrol yang sedang dijelaskan, highlight muncul hanya saat diperlukan, dan kartu pertanyaan memberi waktu singkat untuk menebak hasil pemulihan. Sebelum penghapusan permanen, layar berhenti 2,2 detik setelah alur pemulihan dan menampilkan peringatan selama 2 detik sebelum record dicentang.

Halaman Panduan menyediakan kontrol video bawaan, caption yang bisa diunduh, transkrip, dan lima tombol chapter untuk langsung menuju bagian tindakan.

Pilihan caption, gerak, dan tempo mengikuti [catatan riset keterlibatan tutorial](../../docs/hyperframes-engagement-research.md), yang merangkum panduan W3C/WAI, YouTube, Apple, HyperFrames, dan riset tutorial perangkat lunak.

## Pemeriksaan

- Render akhir berdurasi 38,2 detik, 1920 × 1080, 30 fps, H.264/AAC, audio 48 kHz stereo.
- `hyperframes check`: 0 error dan 0 warning pada lint, runtime, layout, motion, contrast, craft, dan audio. Pemeriksaan contrast lulus 16/16 sampel; craft memeriksa 306 frame.
- Snapshot komposisi diperiksa pada pembuka, perubahan status, pemulihan, jeda sebelum hapus permanen, dan Log Aktivitas; termasuk tampilan phone 360 px.
- `pnpm run build`: lulus dengan Node.js 24.23.0 dan Next.js 16.5.1. Peringatan Next.js tentang `forceWorkerThreads` tetap muncul karena diperlukan untuk build Hostinger yang memblokir koneksi loopback.
- Playwright headless pada 1440 × 900 dan 390 × 844: halaman Panduan tampil, metadata video terbaca, poster dan VTT merespons HTTP 200, lima chapter tersedia, seek ke “Hapus permanen” dan “Cek Log” berfungsi, tanpa error JavaScript.
- Audio final terukur −13,9 LUFS integrated, LRA 3,3 LU, true peak −4,8 dBTP, tanpa clipping.

## Batas peninjauan

Frame dan caption diperiksa visual. Audio diukur secara teknis; pemeriksaan ini tidak menggantikan mendengarkan seluruh narasi oleh penutur Bahasa Indonesia.
