# Riset Lapangan: UX Live Tracking, Manajemen Unit, & Roster Personel Tanggap Darurat

Tanggal: 2026-12-09
Tujuan: Menjadi dasar desain perbaikan UI/UX dan kelengkapan CRUD untuk modul Live Tracking, Manajemen Unit, dan Manajemen Roster/Personel di `front-end-rapi` & `api-server-rapi`.

---

## 1. Sumber Primer Standar Operasi Lapangan & CAD

### 1.1 FEMA NIMS — Resource Management & Credentialing
- **Sumber**: FEMA *National Incident Management System (NIMS) — Resource Management* & *Resource Typing Library Tool (RTLT)* (`https://rtlt.preptoolkit.fema.gov/`, kursus FEMA IS-0700.b / IS-0703.b).
- **Temuan kunci untuk UI/UX**:
  1. **Resource Typing & Deskripsi Kapabilitas**: Setiap unit lapangan harus punya kode unik (callsign/kode regu), nama, tipe sumber daya (Damkar, Ambulans, SAR, RAPI, Polisi, dll.), serta deskripsi/spesifikasi singkat (mis. kapasitas tangki, nomor polisi, frekuensi radio, perlengkapan utama) agar komandan posko tidak salah menugaskan unit.
  2. **Siklus Hidup Status Sumber Daya (Continuous Status Tracking)**: Unit selalu berada pada status operasional yang jelas (`Tersedia`, `Ditugaskan`, `Menuju Lokasi`, `Di Lokasi`, `Kembali`, `Offline`) dan status administratif (`Aktif` vs `Diarsipkan/Nonaktif`) — unit yang sedang diperbaiki atau tidak operasional diarsipkan tanpa menghapus histori tracking & dispatch 30 hari.
  3. **Check-In / Roster Accountability (Manajemen Personel)**: Dalam ICS, setiap personel yang turun ke lapangan wajib tercatat *check-in* pada satu unit/regu aktif dengan peran jelas (Komandan Regu / Leader, Pengemudi / Driver, Medis / Paramedis, Operator Radio / Komunikasi, Personel Lapangan / SAR). Komandan harus langsung bisa melihat:
     - Siapa saja di dalam setiap unit,
     - Siapa personel yang belum ditugaskan (*standby / unassigned*),
     - Mutasi cepat (ubah peran, pindah unit/regu, atau lepas tugas / *check-out* saat pergantian shift).

### 1.2 BNPB — Pedoman Komando & Posko Tanggap Darurat Bencana
- **Sumber**: Peraturan Kepala BNPB No. 10 Tahun 2008 (*Pedoman Komando Tanggap Darurat Bencana*) & Perka BNPB No. 14 Tahun 2010 (*Pedoman Pembentukan Pos Komando Tanggap Darurat Bencana*).
- **Temuan kunci untuk konteks Indonesia (RAPI / BPBD / Damkar / SAR)**:
  1. **Struktur Posko Lapangan**: Posko memisahkan secara tegas antara **Pemantauan Situasi Real-time (Peta Operasi & Alert SOS)** dengan **Administrasi Sumber Daya (Daftar Unit/Armada & Kekuatan Personel/TRC)**.
  2. **Pelaporan Kekuatan Regu (Strength Summary)**: Operator posko perlu langsung melihat ringkasan kesiapan: jumlah unit aktif vs online vs siaga, unit tanpa personel (*understaffed/kosong*), dan total personel terplot di lapangan.
  3. **Komunikasi Radio & Callsign (RAPI)**: Di operasi RAPI/relawan Indonesia, identitas personel di lapangan sangat bergantung pada **nama + callsign** (mis. `JZ11XXX`) dan peran regu.

### 1.3 BJA/DHS LEITSC — Computer-Aided Dispatch (CAD) UX Standards
- **Sumber**: U.S. DOJ BJA *Law Enforcement Information Technology Standards Council (LEITSC) Standard Functional Specifications for CAD Systems* (`https://bja.ojp.gov/`) & DHS *CAD Systems TechNote*.
- **Temuan kunci untuk UX Dispatch & Live Map**:
  1. **Pemisahan Workspace Monitoring vs Administrasi**: Layar peta live tidak boleh dijejali form administrasi CRUD di bawahnya. Operator butuh ruang pandang peta yang bersih untuk memantau pergerakan, SOS, dan dispatch; sementara manajemen unit & roster punya tab/panel terstruktur sendiri dengan tabel/kartu, pencarian, filter, dan aksi cepat.
  2. **Rekomendasi Unit Terdekat (Unit Recommendation)**: Saat membuat dispatch untuk sebuah kejadian, sistem CAD modern menampilkan urutan unit terdekat yang sedang `Tersedia` beserta jarak/estimasi waktu tempuh sehingga operator cukup 1 klik memilih unit.
  3. **Transisi Status Cepat & Pengaman Aksi Destruktif**: Perubahan status unit/dispatch harus cepat (1 klik), namun aksi yang berdampak pada data operasional (arsip/hapus unit, lepas personel, kirim SOS) wajib memiliki dialog konfirmasi jelas, bukan `window.confirm` mentah atau tanpa pengaman.

---

## 2. Audit Kesenjangan Codebase Saat Ini

| Area | Kondisi Backend (`api-server-rapi`) | Kondisi Frontend (`front-end-rapi`) | Kesenjangan (Gap) |
|---|---|---|---|
| **Edit Unit** | `PUT TrackingUnits-CRUD` sudah ada ([`TrackingUnitsController.php`](file:///home/antigravity/nkurnia1031/api-server-rapi/app/Controller/TrackingUnitsController.php#L106-L131)), mendukung `code`, `name`, `type`, `status`, `isActive`, `description`. | `updateTrackingUnit` sudah ada di [`TrackingApi.ts`](file:///home/antigravity/nkurnia1031/front-end-rapi/api/TrackingApi.ts#L38-L41), **tidak terpasang di UI**. | Tidak ada tombol/modal Edit Unit; field `description` juga belum ada di form Tambah/Edit. |
| **Arsip / Aktifkan / Hapus Unit** | `DELETE TrackingUnits-CRUD` melakukan soft-archive (`isActive = 0`), namun `IndexApi` mengunci `WHERE u.isActive = 1`. Belum ada opsi list unit nonaktif atau hapus permanen. | `archiveTrackingUnit` sudah ada di [`TrackingApi.ts`](file:///home/antigravity/nkurnia1031/front-end-rapi/api/TrackingApi.ts#L43-L45), **tidak terpasang di UI**. | Tidak ada tombol Nonaktifkan/Arsipkan, tidak bisa melihat/mengaktifkan kembali unit nonaktif, dan tidak ada opsi hapus permanen untuk unit salah input (tanpa histori). |
| **Manajemen Roster & Personel** | `GET/POST/PUT/DELETE TrackingAssignments-CRUD` sudah ada ([`TrackingAssignmentsController.php`](file:///home/antigravity/nkurnia1031/api-server-rapi/app/Controller/TrackingAssignmentsController.php)), namun belum mendukung pindah unit (`unitId`) pada `PUT` dan belum mengembalikan `callsign` / `unitCode` / `unitName`. | `updateTrackingAssignment` & `removeTrackingAssignment` sudah ada di [`TrackingApi.ts`](file:///home/antigravity/nkurnia1031/front-end-rapi/api/TrackingApi.ts#L52-L59) (bahkan sudah di-import di [`tracking-dashboard.tsx`](file:///home/antigravity/nkurnia1031/front-end-rapi/components/tracking-dashboard.tsx#L31)), **tidak terpasang di UI**. | Roster hanya tampil teks read-only. Tidak ada tombol edit peran, pindah unit, lepas personel, preset peran lapangan, daftar personel belum terplot (*unassigned*), atau pintasan tambah/kelola akun personel. |
| **Dispatch & Unit Terdekat** | [`TrackingNearestController.php`](file:///home/antigravity/nkurnia1031/api-server-rapi/app/Controller/TrackingNearestController.php) sudah siap (`TrackingNearest`), menghitung jarak Haversine ke insiden. | Belum dipanggil di [`TrackingApi.ts`](file:///home/antigravity/nkurnia1031/front-end-rapi/api/TrackingApi.ts) maupun form Dispatch. | Operator harus menebak sendiri unit mana yang paling dekat dengan lokasi kejadian. |
| **Arsitektur Informasi UI** | — | [`tracking-dashboard.tsx`](file:///home/antigravity/nkurnia1031/front-end-rapi/components/tracking-dashboard.tsx) (632 baris) menumpuk KPI, SOS, Peta, Daftar Unit, Tracker Browser, Dispatch Aktif, dan 3 form Admin dalam satu halaman panjang. | Halaman sangat padat, sulit dinavigasi di layar laptop/tablet lapangan, dan fungsi CRUD tersembunyi di paling bawah halaman. |

---

## 3. Rekomendasi Desain Awal (Untuk Dikonfirmasi di `/grill-with-docs`)

1. **Workspace Berbasis Tab Operasional di `/dashboard/tracking`**:
   - **Tab 1 — Peta & Operasi Live**: Peta penuh + daftar unit + quick-detail unit terpilih (termasuk roster & riwayat posisi) + panel Tracker Browser & Dispatch Aktif + banner SOS.
   - **Tab 2 — Kelola Unit** *(Admin)*: Daftar/tabel lengkap unit (filter Aktif / Nonaktif / Semua, pencarian, tipe, status, jumlah personel, deskripsi), tombol **Tambah Unit**, **Edit**, **Nonaktifkan/Aktifkan Kembali**, dan **Hapus Permanen** (jika aman).
   - **Tab 3 — Roster & Personel** *(Admin)*: Tampilan dua sisi atau terstruktur: daftar penugasan aktif per unit (dengan aksi **Ubah Peran**, **Pindah Unit**, **Lepas Tugas**) + daftar **Personel Standby (Belum Terplot)** untuk 1-klik plot ke unit + tombol cepat tambah/buka manajemen akun anggota (`/dashboard/anggota` atau modal buat personel baru).
   - **Tab 4 — Dispatch & SOS** *(Admin / ringkasan untuk semua)*: Form buat dispatch dengan rekomendasi **Unit Terdekat** otomatis (memakai `TrackingNearest`), daftar dispatch aktif & histori singkat, serta penanganan alert SOS.
2. **Standarisasi Peran Lapangan (Preset + Custom)**:
   - Dropdown preset peran lapangan (`Komandan Regu`, `Pengemudi`, `Medis / Paramedis`, `Operator Radio`, `Tim SAR`, `Personel`) dengan opsi isi manual jika butuh peran khusus.
3. **Pengaman Konfirmasi & Umpan Balik Jelas**:
   - Gunakan dialog konfirmasi UI (bukan `window.confirm` browser) untuk arsip/hapus unit, lepas personel, dan kirim SOS, disertai toast/banner status yang jelas.
