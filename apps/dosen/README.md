# Portal Dosen

Aplikasi untuk dosen. Hanya akun dengan peran `dosen` yang bisa membukanya; peran diatur dari aplikasi Administrasi, menu Pengguna.

```bash
cp .env.example .env
bun install
```

Dari root repo, jalankan aplikasi (port 11008) bersama layanannya (port 3009):

```bash
bun run dosen
```

Untuk mencoba tanpa login, isi `VITE_BYPASS_AUTH=true` di `.env` aplikasi dan `BYPASS_AUTH=true` di `.env` root, lalu isi NIP yang sama pada `VITE_DEV_DOSEN_NIP` dan `DEV_DOSEN_NIP`.

Halaman baru dibuat di `src/pages/`; rutenya mengikuti nama folder. Tambahkan menunya di `src/components/layout/navigation-data.tsx`, dan prefix API barunya di `server.proxy` pada `vite.config.ts`.
