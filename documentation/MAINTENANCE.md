# Maintenance Log - IDN Sport Center

## Backlog Fitur
- [ ] Migrasi penyimpanan media lokal (`public/uploads/`) ke cloud storage (Vercel Blob / Cloudinary) agar file upload bertahan di production Vercel.
- [ ] Integrasi notifikasi email/WhatsApp untuk formulir pendaftaran siswa (opsional).

## Bug Diketahui
- Tidak ada bug terbuka.
- [x] [2026-12-04] Dashboard Pendaftaran crash jika nomor telepon dibaca sebagai angka dari Google Sheets. Prioritas: tinggi. Diperbaiki dengan normalisasi data di API dan konversi defensif sebelum membuat tautan WhatsApp.

## Riwayat Perubahan
- 2026-12-03: Inisiasi proyek, Landing Page (Step 1), User Management & Dashboard dengan Google Spreadsheet (Step 2).
- 2026-12-03: Perbaikan koneksi Apps Script, hash password admin awal, kelengkapan halaman dashboard (`/dashboard/users`, `/dashboard/roles`, `/dashboard/news`), API routes, dan koneksi berita landing page.
- 2026-12-04: Penambahan halaman 404 khusus (`src/app/not-found.tsx`) dan persiapan QA sebelum deploy ke Vercel (Step 4).
- 2026-12-04: Menghubungkan formulir pendaftaran di landing page ke Google Spreadsheet (`Registrations` di `setup.gs`, `/api/registrations`) dan menambahkan menu Pendaftaran Masuk di `/dashboard/registrations` lengkap dengan tombol Hubungi WA.
- 2026-12-04: Menambahkan daftar publik "Siswa yang Sudah Mendaftar" di landing page (dengan filter cabang olahraga dan penyembunyian nomor ponsel demi privasi).
- 2026-12-04: Memperbaiki TypeError `.replace()` pada nomor pendaftar bertipe angka; string data pendaftaran dinormalisasi saat dibaca.
- 2026-12-04: Menambahkan toggle mode pagi/gelap di landing page, login, dan dashboard. Preferensi disimpan di browser dan dipertahankan setelah refresh.
- 2026-12-04: Menghilangkan kilatan tema terang saat perpindahan dashboard dengan navigasi client-side dan menerapkan preferensi tersimpan sebelum halaman dirender.
