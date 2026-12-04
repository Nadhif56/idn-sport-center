# Setup IDN Sport

## Menjalankan website

1. Jalankan `npm install`.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `SESSION_SECRET` dengan secret acak yang panjang.
4. Jalankan `npm run dev` dan buka `http://localhost:3000`.

## Menyiapkan Google Spreadsheet

1. Buat Google Spreadsheet baru.
2. Buka **Extensions > Apps Script**.
3. Salin isi `code.gs` ke editor Apps Script.
4. Salin isi `setup.gs` ke editor Apps Script sebagai file kedua.
5. Di Apps Script buka **Project Settings > Script Properties**, lalu tambahkan `APPS_SCRIPT_SECRET` dengan nilai acak yang sama dengan `APPS_SCRIPT_SECRET` di `.env.local`.
6. Jalankan fungsi `initTables()`.
7. Deploy: **Deploy > New deployment > Web app**.
8. Pilih Execute as **Me** dan Who has access **Anyone**.
9. Salin Web App URL ke `APPS_SCRIPT_URL` di `.env.local`.

Akun awal dibuat sebagai `admin@gmail.com` dengan password `123456`. Ganti password segera sebelum website dipublikasikan.

## Catatan media

Upload lokal di `public/uploads/` hanya bertahan lama di development. Vercel menggunakan disk ephemeral/temporary sehingga file upload tidak bertahan setelah deployment atau redeploy. Sebelum production, pindahkan penyimpanan ke Vercel Blob, Cloudinary, atau penyimpanan cloud lain melalui modul `src/lib/storage.ts`.
