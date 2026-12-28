# Dashboard & Pelaporan

Aplikasi dashboard dan laporan lintas modul. Hanya pengguna dengan akses modul `dashboard-dan-pelaporan` yang bisa membukanya; akses diberikan dari aplikasi Administrasi, menu Pengguna.

```bash
cp .env.example .env
bun install
```

Dari root repo, jalankan aplikasi (port 11007) bersama service-nya (port 3008):

```bash
bun run dashboard-dan-pelaporan
```

Halaman baru dibuat di `src/pages/`; rutenya mengikuti nama folder. Tambahkan menunya di `src/components/layout/navigation-data.tsx`, dan prefix API barunya di `server.proxy` pada `vite.config.ts`.
