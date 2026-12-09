# Panduan RAPI: produksi seri video

Seri ini berisi delapan video panduan yang direncanakan pada GitHub Issues #8–#15. Fondasi library dan pemutar berada pada #7, sedangkan tiket induk seri ada pada #6.

## Struktur

- `content.json` adalah sumber skrip, bab, langkah, role, CTA, caption, dan jeda mini-kuis.
- `capture-manifest.json` mencatat route, target UI, bounding box, error browser, dan permintaan API saat capture.
- `screenshots/<id>/` berisi capture UI yang dipakai proyek HyperFrames.
- `projects/<id>/` berisi proyek HyperFrames yang bisa diedit serta `REVIEW.md` hasil pemeriksaan visual.
- `scripts/capture-product-ui.py` merekam frontend lokal memakai fixture API sintetis dengan bentuk data seperti backend.
- `scripts/kokoro-id.py` membuat VO Bahasa Indonesia secara lokal memakai Kokoro (`af_heart`) dan fonemisasi eSpeak.
- `scripts/build-series.py` menyusun proyek, caption WebVTT, animasi, dan audio dari sumber tersebut.
- `scripts/build-library-catalog.py` menyusun katalog runtime setelah MP4 dan poster tersedia.

## Membangun ulang

Siapkan Python environment dengan Playwright, NumPy, SoundFile, dan `kokoro-onnx`; unduh Chromium untuk Playwright serta model `kokoro-v1.0.onnx` dan `voices-v1.0.bin` ke cache HyperFrames TTS. Jalankan capture terhadap aplikasi lokal yang berisi UI terkini. Untuk screenshot Live Tracking, aktifkan `NEXT_PUBLIC_TRACKING_ENABLED=true` hanya pada server lokal sebelum menjalankan capture. Semua API aplikasi tetap memakai fixture lokal; tile peta publik hanya digunakan saat membuat screenshot. Render HyperFrames memakai aset lokal tanpa request jaringan.

```sh
RAPIGIS_BASE_URL=http://127.0.0.1:3000 python guide-video-series/scripts/capture-product-ui.py
python guide-video-series/scripts/kokoro-id.py
python guide-video-series/scripts/build-series.py
```

Untuk render, pasang Chrome Headless Shell yang versinya sama dengan Chromium HyperFrames:

```sh
npx --yes @puppeteer/browsers install chrome-headless-shell@158.0.8127.107
```

Render setiap `projects/<id>` ke `public/videos/panduan-<id>.mp4` dengan HyperFrames CLI v0.10.27 (`--resolution 1080p --fps 24 --quality delivery --workers 2`) dan set `HYPERFRAMES_BROWSER_PATH` ke executable yang dicetak oleh perintah install. Ambil poster dari hasil render, lalu jalankan:

```sh
python guide-video-series/scripts/optimize-web-videos.py
python guide-video-series/scripts/build-library-catalog.py
```

Output web yang dihasilkan adalah MP4 H.264 1080p yang dioptimalkan untuk web, poster PNG, dan subtitle WebVTT di `public/videos/`; katalog berisi metadata video untuk library. Pengoptimal menjaga resolusi dan durasi, menyalin stream audio Kokoro apa adanya, dan mengatur MP4 agar siap diputar saat diunduh. WAV Kokoro menjadi sumber audio yang dapat diregenerasi, bukan file yang dikirim ke pengguna.

## Konten dan batasan data

Capture UI memakai route frontend yang sebenarnya dan fixture sintetis lokal untuk kejadian, akun, posko, unit, dispatch, dan SOS. Fixture tidak berisi data produksi. Jangan menyalin data akun/pelapor nyata ke screenshot. Live Tracking direkam dalam mode aktif agar alur dapat dijelaskan; tiket dan panduan tetap mengingatkan bahwa admin harus mengaktifkan fitur dan menyiapkan endpoint sebelum digunakan di produksi.
