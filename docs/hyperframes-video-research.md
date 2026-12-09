# Riset: HyperFrames untuk video motion UI dan tutorial produk

Diriset 9 Desember 2026. Catatan ini merangkum dokumentasi resmi HyperFrames, W3C/WAI, dan Section 508.gov. Tautan diarahkan langsung ke dokumentasi sumber.

## Ringkasan

- HyperFrames membuat video dari HTML, CSS, JavaScript, media, dan animasi yang dapat dicari per frame. Komposisi dapat diedit lewat berkas proyek atau editor browser, lalu dipratinjau dan dirender menjadi video. [Pengenalan HyperFrames](https://hyperframes.heygen.com/introduction), [README resmi](https://github.com/heygen-com/hyperframes#how-it-works)
- Untuk video produk, bentuk yang praktis adalah satu tugas utuh: konteks produk, tindakan pada UI, lalu hasilnya. Dokumentasi HyperFrames menyarankan memakai layar dan label produk yang nyata, menjaga UI terbaca, dan tidak mengarang kontrol atau interaksi. [Panduan video produk](https://hyperframes.heygen.com/guides/product-launch-video)
- Untuk video prerecorded yang memiliki audio dan disampaikan lewat web, WCAG 2.2 Level A mensyaratkan captions. Informasi visual penting juga perlu disampaikan melalui audio description atau alternatif teks pada Level A; Level AA mensyaratkan audio description. [WCAG 2.2, media berbasis waktu](https://www.w3.org/TR/WCAG22/#time-based-media)

## 1. Alur kerja HyperFrames

### Komposisi, scene, dan timeline

Komposisi HyperFrames adalah HTML dengan ukuran dan ID komposisi. Elemen yang ditiming memakai atribut seperti `data-start`, `data-duration`, dan `data-track-index`; elemen dapat berupa teks/DOM, gambar, video, audio, atau komposisi bersarang. Komposisi bersarang dapat dipakai sebagai scene yang dapat digunakan ulang; durasi dan posisi setiap pemakaiannya diatur di komposisi induk. [Compositions](https://hyperframes.heygen.com/concepts/compositions), [atribut waktu](https://hyperframes.heygen.com/concepts/data-attributes)

Dalam editor, `data-track-index` menentukan baris timeline, bukan urutan depan-belakang elemen; atur tumpukan visual dengan CSS `z-index`. [Atribut waktu](https://hyperframes.heygen.com/concepts/data-attributes)

HyperFrames mendukung editor timeline di browser: klip dapat digeser, dipangkas dari tepinya, dipisah pada playhead, dan disejajarkan dengan snapping atau ripple edit. Perubahan disimpan ke berkas proyek. Setelah mengubah timing, putar bagian yang berubah karena durasi masuk/keluar klip dan narasi tidak otomatis ditulis ulang. [Edit timing on the timeline](https://hyperframes.heygen.com/studio/timeline)

Untuk motion yang dikodekan dengan GSAP, dokumentasi meminta timeline ber-durasi terbatas dan dalam keadaan `paused`, lalu didaftarkan pada `window.__timelines` memakai ID komposisi. Posisi tween yang eksplisit dan `fromTo()` membantu animasi tetap benar ketika preview melompat atau mencari mundur ke frame tertentu. [Animate with GSAP](https://hyperframes.heygen.com/guides/gsap-animation)

### Rancang tutorial UI

Pilih satu tugas dan tunjukkan alur sampai berhasil: dari layar awal, tindakan pertama, langkah yang relevan, hingga hasil. Panduan HyperFrames membedakan tur produk dari video promosi dan mendeskripsikan tur sebagai satu tugas lengkap di layar nyata. Untuk menjaga keakuratan, pertahankan label dan nilai yang sesungguhnya, hubungkan close-up kontrol dengan konteks layar produk, dan jangan menciptakan kontrol atau interaksi yang tidak ada. [Panduan video produk](https://hyperframes.heygen.com/guides/product-launch-video)

Storyboard dapat dipakai untuk menyetujui shot sebagai still sebelum animasi dibuat. Saat meninjau, pastikan layar produk dan teksnya terbaca selama bergerak, dan setiap shot menunjukkan perubahan atau informasi baru, bukan hanya kamera bergerak di atas layar statis. [Panduan video produk](https://hyperframes.heygen.com/guides/product-launch-video), [quickstart](https://hyperframes.heygen.com/quickstart)

### Voiceover dan sinkronisasi

Voiceover dapat dibuat dari script dengan text-to-speech; dokumentasi menyarankan menyebutkan kualitas suara, nada, dan kecepatan secara eksplisit. CLI juga menyediakan `npx hyperframes tts <script>` untuk membuat narasi dan `npx hyperframes transcribe <file>` untuk mentranskripsi audio. Narasi yang dibuat HyperFrames ditranskripsikan dengan timestamp per kata; footage yang sudah ada dapat ditranskripsi untuk memperoleh timing caption. [Voice, music and sound](https://hyperframes.heygen.com/prompting/media-and-audio), [CLI guide](https://hyperframes.heygen.com/developers/cli)

Sinkronkan reveal UI ke kata atau cue narasi yang relevan. HyperFrames menyebut voiceover sebagai jam untuk reveal: visual mendarat saat narator menyebutnya. Take narasi baru memerlukan timing baru, jadi periksa ulang sinkronisasi setelah perubahan script atau audio. [Voice, music and sound](https://hyperframes.heygen.com/prompting/media-and-audio)

### Captions di HyperFrames

Captions HyperFrames mengikuti kata yang diucapkan dan ditiming ke voiceover. Jika footage dipotong lebih dulu, buat captions setelah potongan final agar timestamp-nya mengikuti edit terakhir. Dokumentasi menyarankan caption rail yang bersih untuk sebagian besar kata, lalu memakai kata besar/kinetic emphasis secara hemat; minta agar grafik tidak menutupi wajah atau teks layar. [Captions and recuts](https://hyperframes.heygen.com/guides/captions-and-recuts), [Captions, assets and variables](https://hyperframes.heygen.com/studio/assets-and-blocks)

### Preview, pemeriksaan, dan export

Alur CLI dasar dari dokumentasi resmi:

```sh
npx hyperframes init my-video
cd my-video
npx hyperframes preview
npx hyperframes lint
npx hyperframes check
npx hyperframes render --output output.mp4
```

`preview` membuka proyek di editor browser; `lint` memeriksa struktur komposisi; `check` mencakup pemeriksaan browser, runtime, layout, motion, dan kontras WCAG; `render` menghasilkan berkas video. Pemeriksaan teknis tidak dapat menilai apakah cerita atau instruksi sudah jelas, sehingga preview penuh tetap perlu ditinjau manusia. Proyek lokal membutuhkan Node.js 22.19+ dan FFmpeg menurut README HyperFrames. [CLI guide](https://hyperframes.heygen.com/developers/cli), [rendering guide](https://hyperframes.heygen.com/guides/rendering), [README resmi](https://github.com/heygen-com/hyperframes#quick-start-for-developers)

Di browser editor, atur format, resolusi, frame rate, dan kualitas di panel Renders sebelum memilih Export. Dokumentasi menyarankan MP4 untuk berbagi/unggah, WebM untuk web atau transparansi, dan MOV (ProRes) sebagai master untuk editor lain. Sebelum membagikan hasil, buka berkas hasil render dan tonton bagian awal/akhir serta momen tersibuk untuk memeriksa captions, cut, dan suara. [Export and slideshows](https://hyperframes.heygen.com/studio/export)

## 2. Praktik tutorial produk dan aksesibilitas

### Rancang instruksi untuk audio dan visual

Untuk tutorial, narasi dapat mengintegrasikan deskripsi visual: sebutkan nama layar/kontrol, tindakan, serta perubahan yang harus diamati. W3C/WAI menyebut integrated description sebagai cara yang biasanya paling sesuai untuk video instruksional ketika informasi visual penting dimasukkan ke script utama; ini dapat membuat deskripsi audio terpisah tidak diperlukan bila seluruh informasi penting sudah tersedia di audio. [Audio Content and Video Content](https://www.w3.org/WAI/media/av/av-content/), [WCAG 2.2 SC 1.2.5](https://www.w3.org/TR/WCAG22/#audio-description-prerecorded)

Gunakan bahasa yang jelas, jelaskan jargon atau akronim, bicara dengan kecepatan yang dapat diikuti, dan beri jeda antar topik. Jangan mengandalkan warna, arah, atau tampilan visual saja untuk menjelaskan langkah; W3C/WAI menyarankan informasi dibuat dapat dipahami oleh orang yang tidak dapat melihat dan/atau mendengar konten. [Audio Content and Video Content](https://www.w3.org/WAI/media/av/av-content/)

Jika menggunakan musik latar, campur agar ucapan mudah dibedakan. Panduan W3C/WAI untuk kriteria WCAG AAA menyebut audio latar setidaknya 20 dB lebih rendah daripada ucapan utama, kecuali bunyi sesekali yang hanya berlangsung satu atau dua detik. [Audio Content and Video Content](https://www.w3.org/WAI/media/av/av-content/)

### Captions, transcript, dan akses pemutar

WCAG 2.2 SC 1.2.2 Level A mensyaratkan captions untuk semua audio prerecorded dalam synchronized media. Captions perlu memuat dialog, siapa yang berbicara, dan informasi non-ucapan penting seperti efek suara; captions juga perlu tersinkron dengan audio dan tidak menutupi informasi relevan di video. [WCAG 2.2 SC 1.2.2](https://www.w3.org/TR/WCAG22/#captions-prerecorded), [Understanding SC 1.2.2](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html), [WAI: Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/)

Periksa ulang captions otomatis terhadap audio: ejaan, tanda baca, nama, angka, label UI, bunyi penting, dan timing. Panduan Section 508.gov menyarankan teks captions cukup lama untuk dibaca, konsisten untuk pembicara/bunyi/musik, maksimal dua baris dan 45 karakter per baris sebagai panduan umum, serta menghindari efek berkedip atau bergerak yang mengganggu. [Section 508.gov: Captions and Transcripts](https://www.section508.gov/create/captions-transcripts/)

Pertimbangkan menyediakan transcript dekat video, termasuk deskripsi visual jika visual membawa informasi penting. Pilih pemutar yang dapat digunakan tanpa mouse, mendukung keyboard, menampilkan fokus dan label yang jelas, serta memiliki kontras kontrol yang cukup. Jika tersedia, pilihan kecepatan dan pengaturan tampilan captions membantu pengguna menyesuaikan pengalaman. [WAI: Planning Audio and Video Media](https://www.w3.org/WAI/media/av/planning/), [WAI: Media Players](https://www.w3.org/WAI/media/av/player/)

### Pemeriksaan sebelum rilis

- Tugas produk, tindakan yang ditunjukkan, dan hasil akhir cocok dengan produk aktual; label dan klaim sudah diperiksa. [Panduan video produk HyperFrames](https://hyperframes.heygen.com/guides/product-launch-video)
- UI, captions, dan overlay dapat dibaca pada ukuran/destinasi akhir; teks tidak tertutup oleh captions atau gerakan. [Panduan video produk HyperFrames](https://hyperframes.heygen.com/guides/product-launch-video), [WAI: Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/)
- Narasi menyebut informasi visual yang diperlukan; captions tersinkron dan mencakup ucapan serta audio penting. [WAI: Audio Content and Video Content](https://www.w3.org/WAI/media/av/av-content/), [WCAG 2.2 SC 1.2.2](https://www.w3.org/TR/WCAG22/#captions-prerecorded)
- Tonton hasil render lengkap dengan suara, lalu periksa kembali captions dan keterbacaan tanpa mengandalkan preview atau pemeriksaan otomatis saja. [HyperFrames: Render a video to MP4](https://hyperframes.heygen.com/guides/export-and-share), [HyperFrames: Export](https://hyperframes.heygen.com/studio/export)

## Catatan ruang lingkup

WCAG adalah standar untuk aksesibilitas konten web. Kriteria di atas menjelaskan tingkat A/AA/AAA WCAG; penerapan kewajiban hukum atau kebijakan bergantung pada konteks publikasi dan yurisdiksi. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
