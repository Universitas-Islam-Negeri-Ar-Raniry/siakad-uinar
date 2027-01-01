# pmb-frontend

Portal pendaftaran dan informasi Penerimaan Mahasiswa Baru (PMB) UIN Ar-Raniry. Informasi jalur dan panduan bisa dibaca publik. Pendaftaran memakai akun.

## Perintah

```bash
bun install
bun dev          # server pengembangan (http://localhost:11006)
bun run bones -- http://localhost:11006 # generate skeleton responsif; jalankan setelah dev server aktif
bun test         # unit test (src/lib/**)
bun run test:e2e # pengujian end-to-end (Playwright)
bun run lint
bun run build    # hasil di dist/
```

## Variabel lingkungan

Salin `.env.example` ke `.env`.

| Variabel | Default | Keterangan |
|----------|---------|------------|
| `VITE_API_ENDPOINT` | `http://localhost:3005` | Tujuan proxy Vite saat development. Request ke `/api`, `/public`, dan `/portal` diteruskan ke service PMB. |
| `VITE_API_URL` | kosong | Base URL API PMB untuk production, misalnya `https://…/api/pmb`. Saat development request memakai proxy dan tidak menggunakan URL ini. |
| `VITE_BASE` | `/` | Base path aplikasi saat build. |

Data prodi, pengumuman, dan periode selalu dimuat dari API PMB; aplikasi tidak menyediakan mode data mock.

## Struktur

- `src/pages/` berisi rute berbasis file. `[id].tsx` menjadi `:id`.
- `src/lib/api/` berisi hook TanStack Query. Halaman hanya memakai hook dari sini.
- `src/lib/domain/` berisi logika murni beserta test-nya.
- `src/lib/content/` berisi konten statis: kontak, FAQ, panduan.
- `default.conf` berisi konfigurasi Nginx produksi (termasuk header CSP; `img-src` mengizinkan `blob:` untuk pratinjau pas foto). `deploy.sh` mengisi origin `connect-src` dari `VITE_API_URL` di `.env.production` sebelum mengunggah konfigurasi.
- `deploy.sh` membangun `dist/`, mengunggah `dist/` + `default.conf` + `docker-compose.yml` ke server, lalu me-recreate container `portal-pmb-frontend`.

Lihat spesifikasi awal di `docs/superpowers/specs/2026-12-07-pmb-frontend-design.md` dan daftar kerja lanjutan di `docs/todo.md` (bagian `TODO Pengembangan pmb-frontend`).
