# perancangan-pemrograman-fe (kondisi akhir Modul 11)

Frontend untuk project perancangan pemrograman, dibuat dengan **React + Vite**.

## Prasyarat

- Node.js (disarankan versi LTS terbaru) dan npm
- Backend sudah jalan di `http://localhost:3001`

## Setup

1. Pastikan backend sudah berjalan (PostgreSQL aktif, `npm run start:dev` di folder BE).

2. Install dependency:
   ```bash
   npm install
   ```
3. Buat file `.env` dari template, lalu sesuaikan nilainya:
   ```bash
   cp .env.example .env
   ```
   Isi contoh:
   ```
   VITE_API_URL=http://localhost:3001
   ```
   > Di Vite, variabel env harus diawali `VITE_` agar bisa dibaca di kode lewat `import.meta.env`.
4. Jalankan development server:
   ```bash
   npm run dev
   ```
   Buka http://localhost:5173

## Script

| Perintah           | Fungsi                                  |
| ------------------ | --------------------------------------- |
| `npm run dev`      | Menjalankan dev server                  |
| `npm run build`    | Build untuk production (folder `dist/`) |
| `npm run preview`  | Preview hasil build secara lokal        |
| `npm run lint`     | Mengecek kode dengan linter             |

## Troubleshooting

- **FE tidak bisa konek ke BE**: pastikan BE menyala di port 3001 dan nilai `VITE_API_URL` sudah benar. Restart `npm run dev` setelah mengubah `.env`.
- **Error CORS**: pastikan `app.enableCors()` aktif di `main.ts` pada BE.
- **Port 5173 sudah dipakai**: Vite akan otomatis pindah ke port lain, cek alamat yang tampil di terminal.