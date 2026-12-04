# Maintenance Log - IDN Sport Center

## Backlog Fitur
- [ ] Migrasi penyimpanan media lokal (`public/uploads/`) ke cloud storage (Vercel Blob / Cloudinary) agar file upload bertahan di production Vercel.
- [ ] Integrasi notifikasi email/WhatsApp untuk formulir pendaftaran siswa (opsional).

## Bug Diketahui
- Belum ada bug terbuka.

## Riwayat Perubahan
- 2026-12-03: Inisiasi proyek, Landing Page (Step 1), User Management & Dashboard dengan Google Spreadsheet (Step 2).
- 2026-12-03: Perbaikan koneksi Apps Script, hash password admin awal, kelengkapan halaman dashboard (`/dashboard/users`, `/dashboard/roles`, `/dashboard/news`), API routes, dan koneksi berita landing page.
- 2026-12-04: Penambahan halaman 404 khusus (`src/app/not-found.tsx`) dan persiapan QA sebelum deploy ke Vercel (Step 4).
- 2026-12-04: Menghubungkan formulir pendaftaran di landing page ke Google Spreadsheet (`Registrations` di `setup.gs`, `/api/registrations`) dan menambahkan menu Pendaftaran Masuk di `/dashboard/registrations` lengkap dengan tombol Hubungi WA.
- 2026-12-04: Menambahkan daftar publik "Siswa yang Sudah Mendaftar" di landing page (dengan filter cabang olahraga dan penyembunyian nomor ponsel demi privasi).
