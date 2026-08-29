# Konfigurasi Authentication Aktual

Status: `Diverifikasi dari source pada 2026-08-20`

Dokumen ini menjelaskan perilaku runtime yang saat ini benar-benar dipakai. Dokumentasi lama tentang default admin session dan kredensial demo sudah tidak berlaku dan tidak dipertahankan.

## Source of truth

- Client auth service: `front-end/api/AuthService.ts`
- Token transport: `front-end/api/BaseApi.ts`
- Session guard: `front-end/hooks/use-auth.ts` dan `front-end/components/auth-guard.tsx`
- Server entry/authentication: `api-server/index.php`
- Server entity mutation ownership: `api-server/app/Controller/RapiEntityController.php`

## Perilaku saat ini

- Default admin session **tidak aktif**. `isDefaultSessionEnabled()` dan `isUsingDefaultSession()` mengembalikan `false`.
- Token client disimpan melalui key local-storage `rapi.jwt` dan dikirim sebagai header `Authorization: Bearer ...` oleh transport API.
- Data session client disimpan melalui key `rapi.auth.session` setelah login berhasil.
- `AuthGuard` hanya membuka `/` dan `/login` tanpa session. Route lain diarahkan ke login dengan callback URL yang dibatasi ke path internal.
- Logout tetap membersihkan session lokal walaupun request logout ke server gagal atau token sudah kedaluwarsa.
- PHP memvalidasi Bearer token, mengisi session server, lalu menerapkan role route sebelum controller dijalankan.
- Untuk mutation entity yang member-scoped, PHP tetap menjadi enforcement authority. Guard frontend hanya mengatur UX dan tidak menggantikan pemeriksaan server.

## Demo/browser testing

Demo browser harus memakai session repository yang disediakan project. Helper `scripts/browser/Use-AdminSession.ps1`, state `tests/browser/.auth/admin.json`, dan `AkunDemo.md` belum tersedia; pada run ini smoke lokal dilakukan memakai credential yang diberikan user tanpa menyimpannya ke repository.

Jangan menaruh username, password, token, auth state, atau nilai environment ke source, dokumentasi, screenshot, fixture, log, atau commit. Kredensial demo harus diberikan melalui mekanisme session lokal yang aman, bukan ditulis di dokumen.

## Konfigurasi environment

Nama environment dan CORS harus mengikuti source/deployment yang telah diverifikasi. Dokumen ini tidak menetapkan atau mengganti nilai environment. Perbedaan nama `ALLOWED_ORIGINS` pada PHP dan `CORS_ALLOWED_ORIGINS` pada dokumentasi lama tetap menjadi item integrasi terpisah.

## Verifikasi perubahan auth

Perubahan auth/session/permission berikutnya wajib dilakukan serial dengan smoke browser, tanpa mengubah endpoint, role, atau ownership policy secara implisit. Jika hasil runtime berbeda dari dokumen ini, hentikan checkpoint dan perbarui decision ledger terlebih dahulu.
