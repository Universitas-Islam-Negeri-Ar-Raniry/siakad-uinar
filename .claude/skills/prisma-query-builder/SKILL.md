---
name: prisma-query-builder
description: Mewajibkan penggunaan Prisma Client Query API (Query Builder bawaan Prisma) untuk seluruh operasi database. Gunakan skill ini saat membuat, mengubah, memperbaiki, mengoptimalkan, atau meninjau query database, repository, service, dan transaksi Prisma.
---

# Standar Prisma Query Builder

## 1. Aturan Utama

SETIAP operasi database WAJIB menggunakan Prisma Client Query API (Query Builder bawaan Prisma).

Selalu prioritaskan fasilitas bawaan Prisma daripada menulis SQL secara manual.

Aturan ini berlaku untuk:

- SELECT data.
- INSERT data.
- UPDATE data.
- DELETE data.
- JOIN dan relasi antartabel.
- Filtering dan pencarian data.
- Pengurutan dan pagination.
- Agregasi dan pengelompokan data.
- Transaksi database.
- Nested writes.
- Pengambilan data relasi.
- Upsert.
- Operasi data dalam jumlah besar (bulk operations).

DILARANG menggunakan raw SQL hanya karena lebih singkat, lebih familiar, lebih mudah ditulis, atau dianggap lebih praktis.

Prisma Query API harus menjadi pilihan pertama dan standar utama dalam seluruh pengembangan database.

## 2. Prioritas API Prisma

Gunakan API Prisma yang sesuai dengan kebutuhan operasi database.

| Kebutuhan                               | API Prisma       |
| --------------------------------------- | ---------------- |
| Mengambil banyak data                   | `findMany()`     |
| Mengambil satu data                     | `findFirst()`    |
| Mengambil data berdasarkan unique field | `findUnique()`   |
| Menambahkan satu data                   | `create()`       |
| Menambahkan banyak data                 | `createMany()`   |
| Memperbarui satu data                   | `update()`       |
| Memperbarui banyak data                 | `updateMany()`   |
| Menghapus satu data                     | `delete()`       |
| Menghapus banyak data                   | `deleteMany()`   |
| Menambahkan atau memperbarui data       | `upsert()`       |
| Menghitung jumlah data                  | `count()`        |
| Melakukan agregasi                      | `aggregate()`    |
| Mengelompokkan data                     | `groupBy()`      |
| Menjalankan transaksi                   | `$transaction()` |

Jangan menggunakan raw SQL apabila kebutuhan tersebut sudah tersedia melalui API di atas.

## 3. Penggunaan Relasi Antartabel

Untuk kebutuhan JOIN, WAJIB mengutamakan fitur relasi Prisma.

Gunakan:

- `include`
- `select`
- Nested `select`
- Nested `include`
- Relation filters
- Nested writes

Contoh:

```typescript
const mahasiswa = await prisma.mahasiswa.findMany({
   where: {
      status: "AKTIF",
   },
   select: {
      id: true,
      nama: true,
      programStudi: {
         select: {
            nama: true,
         },
      },
   },
});
```

JANGAN mengganti query relasi tersebut dengan SQL JOIN manual.

Periksa terlebih dahulu definisi relasi pada `schema.prisma` sebelum membuat query.

## 4. Filtering, Pencarian, dan Pagination

Gunakan operator filtering bawaan Prisma, seperti:

- `equals`
- `not`
- `in`
- `notIn`
- `contains`
- `startsWith`
- `endsWith`
- `gt`
- `gte`
- `lt`
- `lte`
- `AND`
- `OR`
- `NOT`
- `some`
- `every`
- `none`
- `is`
- `isNot`

Gunakan fasilitas pagination dan pengurutan bawaan Prisma:

- `skip`
- `take`
- `cursor`
- `orderBy`

JANGAN membuat kondisi SQL secara manual jika Prisma sudah menyediakan operator yang sesuai.

## 5. Pembatasan Penggunaan Raw SQL

Penggunaan API berikut DIBATASI:

- `$queryRaw`
- `$queryRawUnsafe`
- `$executeRaw`
- `$executeRawUnsafe`

Jangan menggunakan API tersebut kecuali terdapat alasan teknis yang benar-benar dapat dipertanggungjawabkan.

### 5.1. Kondisi yang Memperbolehkan Raw SQL

Raw SQL hanya boleh digunakan apabila Prisma Query API tidak dapat menangani kebutuhan secara memadai.

Contoh kondisi yang diperbolehkan:

1. Recursive CTE (`WITH RECURSIVE`) untuk kebutuhan query hierarki atau penelusuran data bertingkat.
2. Window functions PostgreSQL tingkat lanjut yang tidak dapat direpresentasikan melalui Prisma Query API.
3. Operasi khusus PostgreSQL atau ekstensi database yang belum didukung Prisma.
4. Query database khusus yang tidak dapat diimplementasikan secara wajar menggunakan Prisma Query API.
5. Optimasi performa yang telah dibuktikan melalui profiling bahwa Prisma Query API tidak memadai.
6. Operasi bulk khusus yang tidak didukung secara memadai oleh Prisma.

### 5.2. Alasan yang Tidak Diperbolehkan

Berikut BUKAN alasan yang sah untuk menggunakan raw SQL:

- Query terlalu panjang.
- Query memiliki banyak relasi.
- Query memiliki banyak kondisi.
- Query membutuhkan pagination.
- Query membutuhkan agregasi yang sudah didukung Prisma.
- Developer lebih terbiasa menggunakan SQL.
- Raw SQL dianggap lebih mudah dibaca.
- Developer tidak ingin mempelajari Prisma Query API.
- Query Prisma terlihat lebih kompleks dibandingkan SQL manual.

Jika kebutuhan masih dapat diselesaikan menggunakan Prisma Query API, WAJIB menggunakan Prisma Query API.

## 6. Keamanan Penggunaan Raw SQL

Jika raw SQL benar-benar diperlukan, ikuti aturan berikut:

1. Utamakan `$queryRaw` dibandingkan `$queryRawUnsafe`.
2. Gunakan parameterisasi query untuk seluruh nilai dinamis.
3. Gunakan `Prisma.sql`, `Prisma.join`, dan `Prisma.empty` apabila sesuai dengan kebutuhan.
4. DILARANG menggabungkan input pengguna secara langsung ke dalam string SQL.
5. Jangan menginterpolasikan nama tabel, nama kolom, atau fragmen SQL yang tidak tepercaya.
6. Letakkan raw SQL hanya pada repository atau lapisan akses database yang sesuai.
7. Tentukan tipe hasil query secara eksplisit menggunakan TypeScript.
8. Dokumentasikan alasan teknis penggunaan raw SQL.
9. Pastikan query tidak membuka celah SQL Injection.
10.   Pastikan hasil query tetap konsisten dengan tipe data dan struktur schema.

Contoh penggunaan yang aman:

```typescript
const result = await prisma.$queryRaw<{ total: bigint }[]>`
   SELECT COUNT(*) AS total
   FROM mahasiswa
   WHERE status = ${"AKTIF"}
`;
```

Contoh yang DILARANG:

```typescript
const result = await prisma.$queryRawUnsafe(`SELECT * FROM mahasiswa WHERE nama = '${nama}'`);
```

JANGAN menggunakan `$queryRawUnsafe` untuk menghindari parameterisasi query.

## 7. Prosedur Sebelum Membuat Query

Sebelum mengimplementasikan operasi database, WAJIB mengikuti tahapan berikut:

1. Identifikasi kebutuhan operasi database.
2. Periksa model dan relasi pada `schema.prisma`.
3. Periksa apakah Prisma Client memiliki API bawaan untuk kebutuhan tersebut.
4. Periksa apakah relasi dapat ditangani menggunakan `include` atau `select`.
5. Periksa apakah filtering, sorting, pagination, dan agregasi dapat dilakukan secara native.
6. Periksa apakah nested writes atau transaksi dapat menyelesaikan kebutuhan.
7. Pertimbangkan optimasi query menggunakan fasilitas bawaan Prisma.
8. Jika Prisma Query API benar-benar tidak memadai, pertimbangkan `$queryRaw`.
9. Dokumentasikan keterbatasan teknis yang menjadi alasan penggunaan raw SQL.

DILARANG langsung menulis raw SQL tanpa terlebih dahulu mengevaluasi kemampuan Prisma Query API.

## 8. Optimasi Performa Query

Penggunaan Prisma Query API bukan berarti mengabaikan performa database.

Selalu perhatikan:

- Hindari masalah N+1 query.
- Gunakan `select` untuk mengambil kolom yang benar-benar diperlukan.
- Pastikan kolom yang sering digunakan untuk filtering memiliki indeks yang sesuai.
- Hindari mengambil relasi yang tidak dibutuhkan.
- Gunakan pagination untuk data berjumlah besar.
- Gunakan `createMany`, `updateMany`, dan `deleteMany` untuk operasi massal apabila sesuai.
- Gunakan `$transaction` ketika beberapa operasi harus berjalan secara atomik.
- Hindari menjalankan query berulang di dalam perulangan jika dapat diselesaikan secara kolektif.
- Evaluasi `relationLoadStrategy` apabila didukung oleh versi Prisma dan konfigurasi project.
- Gunakan query logging atau profiling untuk mengidentifikasi masalah performa.
- Hindari over-fetching dan pemrosesan data berlebihan di aplikasi.

JANGAN mengganti Prisma Query API dengan raw SQL hanya atas dasar dugaan bahwa SQL manual lebih cepat.

Optimasi harus berdasarkan kebutuhan dan hasil pengukuran yang dapat dibuktikan.

## 9. Standar Kualitas Kode

Seluruh operasi database WAJIB:

- Menggunakan Prisma Client dengan tipe data yang kuat (strong typing).
- Menghindari penggunaan TypeScript `any`.
- Menghindari type assertion yang tidak diperlukan.
- Mengikuti arsitektur repository yang sudah digunakan project.
- Menempatkan akses database pada repository atau lapisan data-access yang sesuai.
- Menangani error Prisma secara tepat.
- Menjaga konsistensi transaksi.
- Mengikuti struktur model dan relasi yang sudah didefinisikan.
- Tidak menduplikasi query yang sebenarnya dapat digunakan kembali.
- Tidak mengubah schema database tanpa kebutuhan yang jelas.

JANGAN mengarang nama model, relasi, atau field.

Selalu periksa `schema.prisma` dan implementasi yang sudah ada sebelum membuat query baru.

## 10. Standar Code Review

Sebelum menyelesaikan pekerjaan yang melibatkan database, lakukan pemeriksaan berikut:

- [ ] Seluruh query menggunakan Prisma Query API jika memungkinkan.
- [ ] Tidak terdapat penggunaan `$queryRaw` yang tidak diperlukan.
- [ ] Tidak terdapat penggunaan `$queryRawUnsafe` tanpa justifikasi teknis luar biasa.
- [ ] Relasi menggunakan `include` atau `select` apabila sesuai.
- [ ] Filtering dan pagination menggunakan operator Prisma.
- [ ] Agregasi menggunakan API bawaan Prisma apabila tersedia.
- [ ] Transaksi menggunakan `$transaction` apabila diperlukan.
- [ ] Tidak terdapat masalah N+1 query.
- [ ] Query menggunakan tipe TypeScript yang sesuai.
- [ ] Tidak mengambil kolom atau relasi yang tidak diperlukan.
- [ ] Raw SQL yang digunakan memiliki dokumentasi alasan teknis.
- [ ] Raw SQL menggunakan parameterisasi yang aman.

## 11. Penegakan Aturan

Aturan ini merupakan standar WAJIB dalam seluruh pengembangan database pada project.

Setiap kali membuat, mengubah, memperbaiki, melakukan refactoring, mengoptimalkan, atau meninjau kode database, gunakan urutan prioritas berikut:

**PRIORITAS 1 — Prisma Client Query API**

Gunakan Query Builder bawaan Prisma untuk seluruh operasi yang didukung.

**PRIORITAS 2 — Optimasi Prisma Query API**

Optimalkan implementasi menggunakan fasilitas bawaan Prisma tanpa berpindah ke raw SQL.

**PRIORITAS 3 — Raw SQL sebagai pilihan terakhir**

Gunakan `$queryRaw` hanya jika terdapat keterbatasan teknis nyata yang tidak dapat ditangani secara memadai oleh Prisma Query API.

Setiap penggunaan raw SQL WAJIB menjelaskan:

1. Mengapa Prisma Query API tidak mencukupi.
2. Fitur PostgreSQL atau keterbatasan Prisma yang membutuhkan raw SQL.
3. Mengapa alternatif Prisma-native tidak sesuai.
4. Bagaimana keamanan query dijamin.
5. Bagaimana implementasi tersebut menjaga konsistensi data.

JANGAN pernah memasukkan raw SQL ke dalam codebase tanpa alasan teknis yang jelas dan terdokumentasi.

**Prinsip utama: Prisma Query API adalah standar. Raw SQL adalah pengecualian, bukan alternatif yang setara.**
