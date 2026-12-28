# Uji Beban Pengisian KRS (k6)

Skrip [`pengisian-krs.js`](pengisian-krs.js) mensimulasikan ribuan mahasiswa yang mengisi KRS bersamaan di service mahasiswa.

Setiap virtual user (VU) memakai **NIM yang berbeda** dan menjalankan alur yang sama seperti halaman pengisian KRS:

1. **Buka halaman.** `GET /akademik/pengisian-krs` dan `GET /akademik/pengisian-krs/daftar-kelas` dikirim paralel, seperti frontend.
2. **Pilih kelas.** VU memilih 1–3 kelas acak dan mengirim `POST /akademik/pengisian-krs`. Sebagian VU sengaja memilih dari 10 kelas teratas, supaya ada perebutan kelas favorit. Kalau kelas sudah penuh, VU memuat ulang daftar lalu mencoba sekali lagi.
3. **Muat ulang halaman** setelah menyimpan.
4. **Bersih-bersih.** VU menghapus lagi kelas yang tadi ditambahkan (`DELETE`), supaya kapasitas kelas kembali dan uji bisa diulang.

Di antara langkah ada jeda acak 1–10 detik untuk meniru waktu membaca.

## ⚠️ Peringatan

- **Hanya untuk staging, dengan salinan database.** Skrip ini **menulis data**: membuat KRS, menambah dan menghapus `krs_detail`, serta mengubah `kelas_kuliah.terisi`.
- **Kalau uji dihentikan di tengah jalan** (misalnya dengan Ctrl+C), sebagian kelas bisa tertinggal di KRS VU dan belum terhapus. Pulihkan dari snapshot database sebelum uji berikutnya.
- **`AJUKAN=true` tidak bisa dibatalkan lewat API.** KRS milik VU itu terkunci dan tidak bisa dipakai lagi untuk uji berikutnya.
- **Jangan commit `nim.txt`**, karena berisi data mahasiswa. File ini sudah masuk `.gitignore`.

## Persiapan

### 1. Jalankan service mahasiswa dalam mode uji beban

```bash
LOAD_TEST_AUTH=true bun run services/mahasiswa/app.ts
```

Dalam mode ini, identitas mahasiswa diambil dari header `x-load-test-nim`, **tanpa** verifikasi Keycloak. Kalau `NODE_ENV=production`, service **menolak start** saat mode ini aktif.

Variabel lain yang memengaruhi hasil uji (lihat `.env.example`):

| Variabel | Pengaruh |
|---|---|
| `DB_POOL_MAX` | Jumlah koneksi database per proses |
| `DB_POOL_CONNECTION_TIMEOUT_MS` | Batas waktu menunggu koneksi saat pool penuh |
| `RATE_LIMIT_MAX` | Batas request per NIM per menit. Satu iterasi skrip memakai sekitar 8–10 request dalam 15–30 detik, jadi masih di bawah default 50/menit |

### 2. Siapkan daftar NIM (`nim.txt`)

Satu NIM per baris. Pilih mahasiswa yang **memenuhi syarat mengisi KRS** di periode aktif. Kalau tidak, VU hanya akan membuka halaman tanpa menambah kelas.

```bash
psql "$DATABASE_URL" -At -c "
SELECT rp.nim
FROM riwayat_pendidikan rp
JOIN status_semester ss ON ss.id_riwayat_pendidikan = rp.id
JOIN periode p ON p.id_periode = ss.id_semester AND p.status = 'AKTIF'
LEFT JOIN krs k ON k.id_riwayat_pendidikan = rp.id AND k.id_periode = p.id_periode
WHERE ss.id_status_mahasiswa IN ('A', 'M')
  AND ss.sks_semester > 0
  AND rp.id_tahun_kurikulum IS NOT NULL
  AND (k.id IS NULL OR k.status = 'DRAFT')
ORDER BY random()
LIMIT 2000;" > services/mahasiswa/loadtest/nim.txt
```

Jumlah NIM harus **≥ `VUS`**. Kalau kurang, skrip berhenti di awal.

### 3. Pasang k6

Lihat <https://grafana.com/docs/k6/latest/set-up/install-k6/>. Di macOS: `brew install k6`.

## Menjalankan

```bash
# Uji kecil dulu untuk memastikan semuanya jalan
k6 run -e BASE_URL=http://localhost:3000 -e VUS=20 -e RAMP_UP=30s -e HOLD=1m \
   services/mahasiswa/loadtest/pengisian-krs.js

# Simulasi pembukaan masa KRS: 2.000 mahasiswa masuk dalam 2 menit, bertahan 10 menit
k6 run -e BASE_URL=http://staging:3000 -e VUS=2000 -e RAMP_UP=2m -e HOLD=10m \
   --summary-export=services/mahasiswa/loadtest/hasil.json \
   services/mahasiswa/loadtest/pengisian-krs.js
```

Naikkan `VUS` bertahap (misalnya 200 → 500 → 1.000 → 2.000) sampai ambang batas mulai gagal. Titik itulah kapasitas sistem.

| Variabel | Default | Keterangan |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Alamat service mahasiswa |
| `NIM_FILE` | `./nim.txt` | Relatif terhadap folder skrip |
| `VUS` | `200` | Jumlah mahasiswa bersamaan |
| `RAMP_UP` / `HOLD` / `RAMP_DOWN` | `2m` / `5m` / `1m` | Tahap naik, bertahan, dan turun |
| `MAX_KELAS` | `3` | Maksimum kelas sekali simpan |
| `HOT_RATIO` | `0.5` | Peluang memilih dari 10 kelas teratas (perebutan kelas favorit) |
| `CLEANUP` | `true` | Hapus kembali kelas yang ditambahkan |
| `AJUKAN` | `false` | Ajukan KRS di akhir iterasi (tidak bisa dibatalkan) |

## Membaca hasil

**Ambang batas.** Uji dinyatakan gagal kalau salah satu terlampaui:

| Metrik | Batas | Artinya kalau gagal |
|---|---|---|
| `http_req_failed` | < 1% | Terlalu banyak response selain 200 atau 400 |
| `http_req_duration{endpoint:krs}` dan `{endpoint:daftar_kelas}` | p95 < 1 detik | Halaman terasa lambat |
| `http_req_duration{endpoint:tambah}` dan `{endpoint:hapus}` | p95 < 2 detik | Menyimpan terasa lambat |
| `krs_rate_limited` | 0 | Ada mahasiswa yang terkena 429. `RATE_LIMIT_MAX` terlalu kecil |
| `krs_server_error` | 0 | Ada 5xx, misalnya pool database habis atau deadlock |
| `checks` | > 99% | Ada response yang tidak sesuai harapan |

**Response 400 tidak dihitung gagal.** Penolakan seperti *kelas penuh*, *bentrok jadwal*, dan *batas SKS* adalah perilaku normal saat kelas diperebutkan. Jumlahnya dicatat di `krs_tambah_ditolak` dengan tag `alasan`, sedangkan yang berhasil di `krs_tambah_berhasil`.

**Gejala yang perlu dicermati**

| Gejala | Kemungkinan penyebab |
|---|---|
| `krs_server_error` naik dan latensi melonjak | Pool koneksi database habis. Naikkan `DB_POOL_MAX` atau pasang PgBouncer |
| p95 `daftar_kelas` tinggi walaupun ada cache | Query daftar kelas berat. Cek index di `sebaran_kelas` dan `kelas_kuliah` |
| p95 `tambah` tinggi | Antrean row lock di kelas favorit. Turunkan `HOT_RATIO` untuk membandingkan |

Pantau juga CPU dan koneksi PostgreSQL (`pg_stat_activity`), CPU dan memori Redis, serta CPU service selama uji berjalan.

## Yang tidak terukur

- **Verifikasi token Keycloak dan cek role** (`requireRoles`, satu query ke tabel `pengguna` per request) dilewati dalam mode uji beban. Di produksi, setiap request memikul beban tambahan ini.
- **Penyajian frontend statis.**
- **Endpoint mahasiswa lain** yang dibuka bersamaan, misalnya jadwal atau nilai.
