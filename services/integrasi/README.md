# API SIAKAD untuk Aplikasi Internal

API hanya-baca untuk aplikasi internal kampus. Kontrak lengkapnya ada di [openapi.json](./openapi.json).

Dokumentasi interaktif (Swagger UI) ada di `https://ALAMAT-API/docs`. Masuk dengan pengguna `docs` dan kata sandi dari pengelola SIAKAD. Untuk mencoba endpoint, klik **Authorize** lalu isi API key Anda. Permintaan dari halaman itu mengambil data asli dan ikut dihitung dalam batas permintaan.

Contoh di bawah memakai `https://ALAMAT-API`. Minta alamat yang sebenarnya kepada pengelola SIAKAD.

## Mendapatkan API key

1. Kirim nama aplikasi, penanggung jawab, dan data yang diperlukan kepada pengelola SIAKAD.
2. Pengelola mendaftarkannya di aplikasi Administrasi, menu **Aplikasi Internal**.
3. Simpan key di penyimpanan rahasia server Anda. Bila hilang, pengelola bisa melihatnya lagi selama key masih aktif.

Jangan menaruh key di kode browser, aplikasi mobile, URL, atau repository. Bila key bocor, segera minta pengelola mencabutnya.

## Memanggil API

Kirim key lewat header `X-API-Key`. Semua endpoint memakai metode `GET`, kecuali `/mahasiswa/cari` dan `/api/v1/mahasiswa/cari` yang memakai `POST`.

```bash
curl -H "X-API-Key: $SIAKAD_API_KEY" "https://ALAMAT-API/mahasiswa/220101001"
```

```json
{
   "success": true,
   "data": {
      "nim": "220101001",
      "nama": "Contoh Mahasiswa",
      "program_studi": { "id": "3f0f6a52-0f0e-4a0b-9d38-0d7a3c1f6b11", "kode": "101", "nama": "Contoh Prodi", "jenjang": "S1" },
      "fakultas": { "id": "7c1d2f7e-5a53-4f0e-8a43-1f2b7f0f9a22", "kode": "01", "singkatan": "CF", "nama": "Contoh Fakultas" },
      "angkatan": 2022,
      "status": { "jenis": "STATUS_MAHASISWA", "kode": "A", "nama": "Aktif" },
      "jenis_kelamin": "P",
      "tempat_lahir": "Kota Contoh",
      "tanggal_lahir": "2005-01-31",
      "kewarganegaraan": { "kode": "ID", "nama": "Indonesia" },
      "status_semester": [
         { "periode": { "id_periode": 20221, "nama": "Contoh Periode" }, "semester": 1, "status": { "kode": "A", "nama": "Aktif" } }
      ]
   }
}
```

`nama`, `status`, `jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, dan `kewarganegaraan` bisa bernilai `null`.

## Endpoint

| Endpoint | Izin | Filter |
|---|---|---|
| `/mahasiswa/:nim` | `mahasiswa` | |
| `POST /mahasiswa/cari` | `mahasiswa` | badan `{"nim": "..."}` |
| `/mahasiswa` | `mahasiswa` | `id_program_studi`, `id_fakultas`, `angkatan`, `status_jenis` + `status`, `page`, `limit` |
| `POST /api/v1/mahasiswa/cari` | `mahasiswa_rinci` | badan `{"nim": "..."}` |
| `/rekap/mahasiswa` | `rekap` | `id_program_studi`, `id_fakultas`, `angkatan` |
| `/referensi/fakultas` | `referensi` | |
| `/referensi/program-studi` | `referensi` | |
| `/referensi/periode` | `referensi` | |
| `/referensi/status-mahasiswa` | `referensi` | |

- **Status mahasiswa** berasal dari dua daftar yang kodenya bisa sama. Karena itu, `status_jenis` dan `status` harus dikirim bersama, misalnya `?status_jenis=STATUS_MAHASISWA&status=A`. Daftarnya ada di `/referensi/status-mahasiswa`. Bila mahasiswa sudah lulus atau keluar, status berasal dari data kelulusan atau keluar; selain itu dari status mahasiswa saat ini.
- **Status per semester** (`status_semester`) berasal dari data AKM, diurutkan dari semester terbaru, dan hanya ada di `/mahasiswa/:nim`. Nilainya `[]` bila belum ada AKM.
- **Biodata** (`jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, `kewarganegaraan`) hanya ada di `/mahasiswa/:nim`. `jenis_kelamin` bernilai `L` (laki-laki) atau `P` (perempuan), dan `tanggal_lahir` berformat `YYYY-MM-DD`.
- **`POST /mahasiswa/cari`** menjawab sama dengan `/mahasiswa/:nim`, termasuk `404` bila NIM tidak dikenal. NIM dikirim di badan supaya tidak tercatat di log akses proxy.
- **Rekap** menunjukkan kondisi saat diminta, bukan riwayat per semester.
- **Pembagian halaman** pada `/mahasiswa`: `page` mulai dari 1, `limit` bawaan 50 dan maksimal 200. Jumlah seluruh data ada di `meta.total`.

### Pencarian mahasiswa untuk surat

`POST /api/v1/mahasiswa/cari` dipakai aplikasi persuratan. NIM dikirim di badan supaya tidak tercatat di log akses.

- Jawabannya langsung berisi `periode_berjalan`, `periode_sebelumnya`, dan `mahasiswa`, tanpa `success` dan `data`.
- NIM yang tidak dikenal dijawab `200` dengan `"mahasiswa": null`, bukan `404`.
- `status` adalah `aktif`, `cuti`, `nonaktif`, atau `lulus`. Data kelulusan atau keluar mengalahkan status semester terakhir.
- `akm_dua_periode` berisi status mahasiswa pada periode berjalan dan periode sebelumnya. Semester pendek tidak dihitung.
- `503` berarti data tidak bisa dibaca atau tidak lengkap. Sebabnya ada di log layanan, tanpa NIM.

## Kode kesalahan

```json
{
   "success": false,
   "message": "Parameter tidak valid",
   "errors": [{ "field": "angktan", "message": "Parameter tidak dikenal" }]
}
```

| Kode | Arti | Tindakan |
|---|---|---|
| `400` | Parameter salah atau tidak dikenal | Periksa `errors` |
| `401` | Key kosong, salah, kedaluwarsa, atau dicabut, atau aplikasi dinonaktifkan | Hubungi pengelola SIAKAD |
| `403` | Aplikasi tidak punya izin untuk data ini | Minta izin tambahan |
| `404` | Data atau alamat tidak ditemukan | Periksa NIM atau alamat |
| `429` | Batas permintaan terlampaui | Tunggu sesuai header `Retry-After` bila ada, atau satu menit |
| `500` | Gangguan di server | Coba lagi nanti |
| `503` | Data mahasiswa tidak bisa dibaca (hanya `/api/v1/mahasiswa/cari`) | Coba lagi nanti; bila berulang, hubungi pengelola SIAKAD |

Batas bawaan adalah 120 permintaan per menit untuk satu aplikasi, berapa pun jumlah key-nya.

## Mengganti key tanpa menghentikan layanan

Satu aplikasi boleh punya dua key aktif. Key berlaku sampai tanggal kedaluwarsanya, maksimal satu tahun, atau tanpa batas waktu sampai dicabut.

1. Minta key kedua sebelum key lama kedaluwarsa.
2. Pasang key baru di server aplikasi, lalu pastikan permintaannya berhasil.
3. Minta pengelola mencabut key lama.

## Perubahan API

API tidak memakai nomor versi. Field baru bisa ditambahkan kapan saja, jadi abaikan field yang tidak Anda kenal. Field dan endpoint yang sudah dipakai tidak diubah atau dihapus sebelum semua aplikasi pemakainya menyesuaikan diri.

## Untuk pengembang SIAKAD

```bash
bun run dev:integrasi:service   # port 3007, dokumentasi interaktif di /docs
bun run openapi:integrasi       # perbarui openapi.json setelah skema berubah
```

Di produksi, `/docs` hanya tersedia bila `SANDI_DOKUMENTASI_API` diisi. Mengganti kata sandi berlaku setelah layanan dijalankan ulang.

Layanan ini memakai `DATABASE_URL`, akun yang sama dengan layanan lain. Database tidak membatasi kolom, jadi setiap query wajib memakai `select` yang hanya memuat kolom yang boleh keluar dari API. Setiap rute data wajib menyatakan `config.izin`; tanpa itu layanan menolak dijalankan.

Pengelola bisa melihat lagi key yang masih aktif di halaman Administrasi. Key disimpan terenkripsi dengan `KUNCI_ENKRIPSI_API`, yang hanya dimiliki layanan administrasi. Layanan ini cukup memakai hash.
