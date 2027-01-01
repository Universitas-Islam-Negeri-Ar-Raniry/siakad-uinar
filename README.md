# SIAKAD UIN Ar-Raniry

Monorepo aplikasi akademik, portal mahasiswa, administrasi, MBKM, PMB, dashboard dan pelaporan, portal dosen, serta layanan backend.

## Struktur

- `apps/` — aplikasi frontend mandiri. Setiap aplikasi memiliki `package.json`, konfigurasi Vite, dan skrip deploy sendiri.
- `services/` — API Fastify, worker, modul domain, serta tipe backend hasil generate.
- `prisma/` dan `generated/` — skema Prisma, konfigurasi database, dan Prisma Client hasil generate.
- `scripts/` — utilitas untuk generate tipe dan tugas pengembangan.
- `docker-compose.yml` — konfigurasi layanan dan portal untuk deployment.

## Pengembangan

Dependensi backend dan utilitas root dipasang dari root:

```bash
bun install
bun run typecheck
bun run build
```

Setiap frontend memasang dependensinya sendiri dari folder aplikasi. Contoh:

```bash
cd apps/akademik
bun install
bun run dev
```

Dari root, jalankan satu portal beserta API-nya dengan salah satu perintah berikut:

```bash
bun run akademik
bun run administrasi
bun run mahasiswa
bun run dashboard-dan-pelaporan
bun run dosen
bun run pmb      # portal staf, portal pendaftar, dan API PMB
bun run landing  # landing page dan API Akademik
bun run --parallel dev:mbkm dev:mbkm:service
```

Frontend development memakai port `11000`–`11008` agar bisa dijalankan tanpa hak akses root di macOS; port Compose `1000`–`1008` tetap untuk layanan Docker. Port API development mengikuti port host di Compose.

| Aplikasi | Port development | Port Compose | API |
| --- | ---: | ---: | ---: |
| Akademik | 11000 | 1000 | 3000 |
| Landing | 11001 | 1001 | — |
| Administrasi | 11002 | 1002 | 3001 |
| MBKM | 11003 | 1003 | 3003 |
| Mahasiswa | 11004 | 1004 | 3004 |
| PMB | 11005 | 1005 | 3005 |
| PMB frontend | 11006 | 1006 | — |
| Dashboard & Pelaporan | 11007 | 1007 | 3008 |
| Dosen | 11008 | 1008 | 3009 |
| API aplikasi internal | — | — | 3007 |

Worker dijalankan terpisah karena memproses antrean dan membutuhkan Redis, RabbitMQ, serta database:

| Worker | Perintah | Port |
| --- | --- | ---: |
| Akademik | `bun run dev:worker` | 3006 |
| Administrasi | `bun run dev:worker:administrasi` | 3002 |

Untuk menjalankan satu frontend atau API saja, gunakan `bun run dev:<nama-aplikasi>` atau `bun run dev:<nama>:service` dari root. Build backend menghasilkan JavaScript ke `services/dist/`.

## Kontribusi

Commit langsung ke `main` dilarang; perubahan harus dibuat di branch tugas dan
digabungkan melalui pull request. Jalankan `bun install` dari root agar hook
Git lokal aktif. Lihat [CONTRIBUTING.md](./CONTRIBUTING.md) untuk rinciannya.

## API untuk aplikasi internal

Panduannya ada di [services/integrasi/README.md](./services/integrasi/README.md). Sebelum deploy pertama:

1. Jalankan berkas berikut dari `prisma/sql` sebagai admin database, secara berurutan: `20261225_api_integrasi.sql`, `20261225_api_integrasi_mahasiswa_rinci.sql`, `20261225_api_integrasi_kunci_tanpa_batas.sql`, `20261225_api_integrasi_lihat_kunci.sql`.
2. Isi `KUNCI_ENKRIPSI_API` di `.env` server dengan hasil `openssl rand -base64 32`, dan simpan cadangannya. Tanpa nilai ini, API key baru tidak bisa dibuat.
3. Isi `SANDI_DOKUMENTASI_API` di `.env` server dengan hasil `openssl rand -hex 24` untuk membuka Swagger UI di `/docs`. Tanpa nilai ini, `/docs` tidak tersedia di produksi.
4. Jalankan ulang `siakad-firewall.sh` dan arahkan reverse proxy ke port `3007`.

## Generate tipe Prisma

Jalankan `bun run prisma:types` dari root setelah Prisma Client tersedia. Tipe frontend ditulis ke `apps/<aplikasi>/src/lib/types/`, sedangkan tipe backend ditulis ke `services/types/`.

## GitHub Actions CI/CD

Workflow berada di `.github/workflows/`:

| Workflow | Trigger dan fungsi |
| --- | --- |
| `Production Readiness CI` | Setiap push ke semua branch, pull request menuju `main`, atau dijalankan manual. Menjalankan install beku Bun, generate Prisma Client tanpa koneksi database, type-check backend, unit test, lint dan build seluruh frontend/backend, serta E2E PMB frontend. Validasi Docker juga berjalan untuk pull request ke `main` dan push ke `main`. Test tidak memerlukan PostgreSQL maupun credential production. |

### Setup GitHub

Aktifkan GitHub Actions untuk repository. CI, validasi PR, dan Docker build tidak memerlukan secrets production dan tidak mempublikasikan image atau melakukan deployment.

### Alur Pull Request

Buat branch untuk perubahan, lalu ajukan PR ke `main`. CI menjalankan pemeriksaan kualitas dan membangun Docker tanpa credential produksi. Deployment tetap dilakukan secara manual menggunakan prosedur/script deploy yang tersedia di repository.

Untuk menjadikan hasil PR sebagai syarat merge, konfigurasikan Branch Protection/Ruleset untuk `main`: wajibkan PR, review yang sesuai, dan status check dari `Production Readiness CI`; nonaktifkan force push dan penghapusan branch. Nama check yang tepat dapat dipilih dari hasil workflow pertama. Pengaturan branch protection pada repository privat ini belum dapat diakses pada plan saat ini; admin repository perlu mengaktifkan fitur tersebut melalui plan/organisasi yang mendukungnya.

Log CI dapat dilihat pada **Actions → pilih workflow run → buka job dan step yang gagal**.

Docker Compose produksi saat ini memakai image upstream `nginx:alpine` dan `oven/bun:1-alpine` dengan bind-mounted build output, dan repository tidak memiliki Dockerfile. Karena itu `.github/docker/` berisi Dockerfile khusus validasi CI yang mengemas output build; image tersebut tidak menggantikan image Compose produksi dan tidak dipublikasikan.
