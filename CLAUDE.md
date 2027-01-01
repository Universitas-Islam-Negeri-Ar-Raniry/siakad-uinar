## Skill Development Standards

Seluruh skill project berada di direktori `.claude/skills/`.

Claude WAJIB mengenali dan menggunakan skill yang relevan ketika mengerjakan tugas pengembangan aplikasi.

### Daftar Skill Project

| Skill                         | Lokasi                                                | Kegunaan                                                             |
| ----------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| `prisma-query-builder`        | `.claude/skills/prisma-query-builder/SKILL.md`        | Standar query database menggunakan Prisma Query API.                 |
| `crud-endpoint-generator`     | `.claude/skills/crud-endpoint-generator/SKILL.md`     | Membuat endpoint CRUD mengikuti arsitektur backend project.          |
| `generate-filter-form`        | `.claude/skills/generate-filter-form/SKILL.md`        | Membuat form filter berdasarkan kebutuhan pencarian data.            |
| `typescript-union-from-const` | `.claude/skills/typescript-union-from-const/SKILL.md` | Membuat TypeScript Union Type dari konstanta menggunakan `as const`. |
| `web-page-design`             | `.claude/skills/web-page-design/SKILL.md`             | Pedoman desain dan implementasi halaman frontend.                    |

### Aturan Penggunaan Skill

1. Sebelum mengerjakan tugas, identifikasi skill yang relevan dengan kebutuhan.
2. WAJIB membaca dan mengikuti isi `SKILL.md` dari skill yang relevan.
3. Jika sebuah pekerjaan berkaitan dengan beberapa skill, gunakan seluruh skill yang relevan.
4. Jangan mengabaikan skill yang relevan hanya karena instruksi pengguna tidak menyebutkan nama skill tersebut.
5. Jangan membuat implementasi yang bertentangan dengan aturan dalam skill.
6. Jika skill sudah tersedia, jangan membuat ulang pedoman yang sama secara terpisah.
7. Jika terdapat konflik antara instruksi pengguna, aturan project, dan skill, prioritaskan instruksi pengguna yang eksplisit serta aturan project yang berlaku. Jika konflik tidak dapat diselesaikan, tanyakan sebelum melakukan perubahan yang berisiko.
8. Jangan memanggil skill yang tidak relevan dengan pekerjaan.
9. Jangan hanya membaca nama atau deskripsi skill. Baca isi `SKILL.md` sebelum melakukan implementasi yang diatur oleh skill tersebut.

### Mekanisme Pemanggilan Skill

1. Sebelum mengimplementasikan tugas, periksa daftar skill yang tersedia di `.claude/skills/`.
2. Identifikasi skill berdasarkan kebutuhan pekerjaan, bukan hanya berdasarkan nama tugas.
3. Baca seluruh isi `SKILL.md` dari setiap skill yang relevan sebelum melakukan implementasi.
4. Jika skill dapat dipanggil melalui mekanisme `/skill-name`, gunakan pemanggilan tersebut agar instruksinya dimuat secara eksplisit.
5. Jika terdapat beberapa skill yang relevan, pastikan seluruh instruksinya diterapkan secara bersamaan.
6. Jangan menganggap skill sudah diterapkan hanya karena namanya tercantum dalam `CLAUDE.md`.
7. Jika skill tidak ditemukan atau file `SKILL.md` tidak dapat dibaca, jangan mengarang isi instruksinya. Sampaikan kendala tersebut.

### Pemetaan Penggunaan Skill

Gunakan skill sesuai kebutuhan pekerjaan berikut:

**1. Prisma Query Builder**

WAJIB digunakan ketika:

- Membuat query database.
- Membuat atau mengubah repository.
- Membuat atau mengubah service yang mengakses database.
- Melakukan refactoring query.
- Mengoptimalkan query database.
- Melakukan audit penggunaan raw SQL.

**2. CRUD Endpoint Generator**

WAJIB digunakan ketika:

- Membuat endpoint CRUD baru.
- Membuat operasi Create, Read, Update, dan Delete.
- Membuat repository dan service untuk CRUD.
- Menambahkan validasi request dan response endpoint CRUD.
- Melakukan refactoring endpoint CRUD.

**3. Generate Filter Form**

WAJIB digunakan ketika:

- Membuat form pencarian data.
- Membuat form filter pada halaman daftar.
- Membuat kombinasi filter berdasarkan beberapa parameter.
- Mengintegrasikan filter form dengan tabel data.
- Menambahkan atau mengubah mekanisme filtering pada frontend.

**4. TypeScript Union From Const**

WAJIB digunakan ketika:

- Membuat tipe Union Type dari daftar konstanta.
- Membuat enum berbasis object `as const`.
- Membuat tipe status, kategori, jenis, atau pilihan yang memiliki nilai tetap.
- Menghindari duplikasi definisi konstanta dan tipe TypeScript.

**5. Web Page Design**

WAJIB digunakan ketika:

- Membuat halaman frontend baru.
- Mendesain ulang halaman yang sudah ada.
- Membuat layout aplikasi.
- Membuat dashboard.
- Membuat halaman form dan tabel.
- Mengembangkan komponen UI yang berkaitan dengan desain halaman.

### Aturan Penggabungan Skill

Jika satu pekerjaan melibatkan beberapa bagian aplikasi, gunakan kombinasi skill yang sesuai.

Contoh:

- Membuat halaman daftar mahasiswa dengan CRUD:
  `crud-endpoint-generator` + `prisma-query-builder` + `generate-filter-form` + `web-page-design`.

- Membuat status mahasiswa:
  `typescript-union-from-const` + `prisma-query-builder` apabila status juga digunakan dalam query database.

- Membuat halaman manajemen surat:
  `web-page-design` + `generate-filter-form` + `crud-endpoint-generator` + `prisma-query-builder`.

- Membuat audit database:
  `prisma-query-builder`.

### Prinsip Utama

Skill merupakan standar implementasi project, bukan sekadar referensi opsional.

Claude WAJIB menggunakan skill yang relevan sebelum melakukan implementasi.

JANGAN mengabaikan skill yang tersedia dan membuat pendekatan sendiri apabila sudah ada standar yang mengatur kebutuhan tersebut.

Tetap pertahankan arsitektur, konvensi penamaan, pola implementasi, dan standar kode yang sudah digunakan dalam project.

## Standar Query Database

- WAJIB menggunakan Prisma Client Query API (Query Builder bawaan Prisma) untuk seluruh operasi database.
- `$queryRaw` hanya diperbolehkan apabila kebutuhan query benar-benar tidak dapat ditangani secara memadai oleh Prisma Query API.
- `$queryRawUnsafe` DILARANG, kecuali terdapat alasan teknis luar biasa yang terdokumentasi dan dapat dipertanggungjawabkan.
- WAJIB memeriksa `schema.prisma` sebelum membuat atau mengubah query database.
- DILARANG menggunakan raw SQL hanya karena lebih singkat, lebih mudah, atau lebih familiar.
- Selalu gunakan skill `prisma-query-builder` sebagai pedoman utama dalam membuat, mengubah, mengoptimalkan, dan meninjau query database.

Lokasi skill:

`.claude/skills/prisma-query-builder/SKILL.md`

**Prioritas implementasi:**

1. Gunakan Prisma Client Query API.
2. Optimalkan implementasi menggunakan fasilitas bawaan Prisma.
3. Gunakan `$queryRaw` hanya sebagai pilihan terakhir jika terdapat keterbatasan teknis yang nyata.

Setiap penggunaan `$queryRaw` WAJIB disertai penjelasan alasan teknis mengapa Prisma Query API tidak dapat memenuhi kebutuhan tersebut.

## Git Workflow Standards

### 1. Larangan Push Langsung ke Main

- **DILARANG melakukan commit atau push langsung ke branch `main` untuk perubahan pekerjaan.**
- Semua perubahan wajib dikerjakan pada branch baru yang dibuat dari `main` terbaru.
- Jangan pernah menggunakan `git push origin main` untuk mengirim perubahan pekerjaan.
- Jika sedang berada di branch `main`, buat branch baru sebelum mulai mengubah atau melakukan commit.
- Jika ada perubahan lokal yang belum di-commit, amankan perubahan tersebut sebelum berpindah branch. Jangan sampai perubahan pengguna hilang atau tertimpa.

### 2. Workflow Wajib

Ikuti urutan berikut untuk setiap pekerjaan yang perlu dikirim ke repository remote:

1. **Sync Main**
   - Pastikan working tree bersih atau perubahan lokal sudah diamankan.
   - Checkout `main`.
   - Ambil perubahan terbaru dari remote menggunakan `git fetch`.
   - Sinkronkan `main` dengan `origin/main`.
   - Jangan menimpa perubahan lokal yang belum diamankan.

2. **Create Branch**
   - Buat branch baru berdasarkan `main` terbaru.
   - Gunakan nama branch yang deskriptif dan sesuai jenis pekerjaan.
   - Contoh: `feat/nama-fitur`, `fix/nama-bug`, `refactor/nama-modul`.

3. **Develop and Commit**
   - Kerjakan seluruh perubahan pada branch tersebut.
   - Jalankan pemeriksaan yang relevan, seperti lint, typecheck, test, dan build.
   - Buat commit dengan pesan yang jelas dan sesuai konvensi repository.

4. **Push and Create Pull Request**
   - Push branch pekerjaan ke remote.
   - Buat Pull Request (PR) dengan target branch `main`.
   - Sertakan ringkasan perubahan, alasan perubahan, dan hasil pengujian.
   - Jangan melakukan merge sendiri tanpa mengikuti kebijakan review dan persetujuan repository.
   - Setelah push berhasil, WAJIB menjalankan `bun run commit:pdf`.
   - Pastikan proses generate PDF berhasil sebelum melanjutkan workflow.
   - Jika gagal, periksa penyebabnya dan laporkan kendalanya.

5. **Wait for Merge**
   - Setelah PR dibuat, periksa status PR.
   - Jika PR belum di-merge, jangan menghapus branch dan jangan menganggap pekerjaan sudah selesai.
   - Jika diperlukan review atau perbaikan, lakukan pada branch yang sama, kemudian push pembaruan ke PR tersebut.
   - Setiap kali melakukan push pembaruan ke PR, WAJIB menjalankan kembali `bun run commit:pdf`.
   - Jangan membuat PR duplikat untuk pekerjaan yang sama.

6. **Cleanup After Merge**
   - Setelah PR dipastikan berhasil di-merge:
      - Checkout ke `main`.
      - Sinkronkan `main` dengan `origin/main`.
      - Pastikan commit hasil merge sudah tersedia secara lokal.
      - Hapus branch pekerjaan dari lokal.
      - Hapus branch pekerjaan dari remote jika belum otomatis terhapus oleh platform.
   - Jangan menghapus branch sebelum merge berhasil dipastikan.

7. **Final Verification**
   - Pastikan posisi kerja kembali berada di branch `main`.
   - Pastikan `main` sudah sinkron dengan `origin/main`.
   - Pastikan working tree bersih.
   - Jalankan `bun run commit:pdf` setelah proses resync `main` selesai.
   - Pastikan proses generate PDF berhasil.
   - Laporkan PR, status merge, branch yang dihapus, status sinkronisasi terakhir, dan hasil generate PDF.

### 3. Generate Commit PDF (Wajib)

Perintah berikut WAJIB dijalankan pada setiap kondisi yang ditentukan:

```bash
bun run commit:pdf
```

**Kondisi wajib menjalankan perintah:**

1. Setelah berhasil melakukan push branch pekerjaan ke remote.
2. Setelah berhasil melakukan push pembaruan ke PR.
3. Setelah berhasil melakukan sinkronisasi ulang `main` dengan `origin/main` pasca-merge PR.

**Ketentuan pelaksanaan:**

- Jangan melewati perintah ini meskipun perubahan yang dikirim hanya berupa perbaikan kecil.
- Perintah harus dijalankan setelah proses push atau sinkronisasi selesai.
- Pastikan proses generate PDF berhasil sebelum menyatakan tahapan tersebut selesai.
- Jika terjadi kegagalan, periksa penyebabnya dan laporkan kendala tersebut.
- Jangan menganggap PDF berhasil dibuat apabila proses generate mengalami error.
- Jangan mengubah atau menghapus hasil PDF secara otomatis tanpa alasan yang jelas.

**Prinsip utama:**

Setiap push ke remote dan setiap sinkronisasi ulang `main` pasca-merge WAJIB diikuti dengan menjalankan `bun run commit:pdf`.

### 4. Ketentuan Tambahan

- Jangan pernah memaksa push (`--force` atau `--force-with-lease`) tanpa alasan teknis yang jelas dan persetujuan pengguna.
- Jangan menghapus branch lain yang bukan bagian dari pekerjaan saat ini.
- Jangan melakukan reset, clean, checkout paksa, atau operasi Git destruktif yang berpotensi menghilangkan perubahan pengguna tanpa persetujuan.
- Jika terjadi konflik saat sinkronisasi, hentikan proses dan selesaikan konflik dengan aman.
- Jika PR tidak dapat dibuat, jangan melakukan push ke `main` sebagai alternatif. Laporkan kendalanya.
- Jika pengguna secara eksplisit meminta push langsung ke `main`, tetap ikuti kebijakan repository dan minta konfirmasi sebelum melakukan tindakan yang menyimpang dari workflow ini.

**Prinsip utama:**

Semua pekerjaan harus melalui branch dan Pull Request. Setelah PR berhasil di-merge, hapus branch pekerjaan dan kembalikan workspace ke `main` yang sudah tersinkronisasi dengan remote. Pastikan `bun run commit:pdf` dijalankan pada setiap tahapan push dan resync sesuai ketentuan di atas.

## Task Checklist Standards

### 1. Wajib Membuat Checklist Sebelum Bekerja

- Setiap kali menerima pekerjaan, Claude WAJIB membuat daftar checklist pekerjaan secara detail sebelum memulai implementasi.
- Checklist harus mencakup seluruh tahapan pekerjaan, mulai dari analisis, persiapan, implementasi, pengujian, hingga verifikasi akhir.
- Setiap item harus spesifik, terukur, dan dapat diverifikasi.
- Jangan memulai implementasi sebelum checklist selesai dibuat.
- Seluruh checklist disimpan dalam satu file: `docs/todo.md`. Jangan membuat file `docs/todo-*.md` terpisah.
- Setiap pekerjaan baru ditambahkan sebagai satu bagian di akhir `docs/todo.md` dengan format:

   ```markdown
   ---

   <a id="todo-{jenis-pekerjaan}"></a>

   ## Judul pekerjaan
   ```

- Gunakan `{jenis-pekerjaan}` yang deskriptif dan unik, dengan huruf kecil dan tanda hubung.
- Tambahkan tautan ke bagian tersebut pada daftar isi "Masih ada item terbuka". Setelah seluruh itemnya selesai, pindahkan tautannya ke daftar isi "Selesai" dan sesuaikan jumlah pada kedua judul daftar isi.
- Jika pekerjaan merupakan lanjutan dari bagian yang sudah ada, perbarui bagian tersebut, jangan membuat bagian baru.
- Ubah hanya bagian milik pekerjaan yang sedang dikerjakan. Jangan menulis ulang seluruh file.
- Jika `docs/todo.md` belum tersedia, buat terlebih dahulu beserta kedua daftar isinya.

### 2. Format Checklist

Gunakan format Markdown Task List:

- [ ] Analisis kebutuhan pekerjaan.
- [ ] Identifikasi file dan komponen yang terdampak.
- [ ] Periksa skill dan standar project yang relevan.
- [ ] Implementasikan perubahan.
- [ ] Jalankan pemeriksaan lint dan typecheck.
- [ ] Jalankan pengujian.
- [ ] Verifikasi hasil implementasi.
- [ ] Review perubahan sebelum commit.

Sesuaikan item checklist dengan kebutuhan pekerjaan. Jangan menggunakan daftar generik tanpa menyesuaikannya dengan tugas yang sedang dikerjakan.

### 3. Pembaruan Checklist Secara Langsung

- Setiap kali satu item pekerjaan selesai dikerjakan dan berhasil diverifikasi, Claude WAJIB langsung mengubah statusnya menjadi selesai (`[x]`).
- Jangan menunggu seluruh pekerjaan selesai untuk memperbarui checklist.
- Jangan mencentang item yang belum benar-benar selesai.
- Jika suatu item gagal atau belum dapat diselesaikan, biarkan tetap `[ ]` dan dokumentasikan kendalanya jika diperlukan.
- Jika ditemukan pekerjaan tambahan selama implementasi, tambahkan item baru ke checklist sebelum mengerjakannya.
- Pengecualian untuk item pasca-merge (sinkronkan `main`, hapus branch, `bun run commit:pdf`):
   - `docs/todo.md` dilacak git, jadi jangan mencentang item ini langsung di `main` dan jangan membuat PR khusus untuk itu.
   - Centang item tersebut di branch pekerjaan berikutnya, sebelum menambahkan checklist pekerjaan baru, lalu perbarui daftar isinya.
   - Selama menunggu, pekerjaan tetap boleh dinyatakan selesai. Sebutkan item yang belum dicentang dalam laporan akhir.

### 4. Sinkronisasi Checklist dengan Pekerjaan

- Checklist harus selalu mencerminkan kondisi pekerjaan yang sebenarnya.
- Jika terdapat perubahan pendekatan atau ruang lingkup pekerjaan, perbarui checklist.
- Jangan menghapus item yang belum selesai hanya untuk membuat checklist terlihat lengkap.
- Pastikan seluruh item yang relevan sudah berstatus selesai sebelum menyatakan pekerjaan tuntas.

### 5. Ketentuan Penyelesaian

Sebelum menyatakan pekerjaan selesai:

1. Periksa kembali seluruh item checklist.
2. Pastikan tidak ada item yang terlewat.
3. Pastikan seluruh implementasi sudah diuji sesuai kebutuhan.
4. Pastikan checklist tersimpan di `docs/todo.md` dan daftar isinya sudah diperbarui.
5. Sertakan nama bagian checklist di `docs/todo.md` dalam laporan akhir.

**Prinsip utama:**

Setiap pekerjaan WAJIB memiliki checklist yang terdokumentasi.
Pekerjaan dilakukan secara bertahap dan setiap item yang selesai harus langsung dicentang.

JANGAN mengandalkan ingatan atau hanya melaporkan progres melalui percakapan. File `docs/todo.md` merupakan sumber utama untuk melacak progres pekerjaan.

## File Change Report Standards

- Setiap kali ada file yang ditambahkan, diubah, dihapus, atau dipindahkan, Claude WAJIB menampilkan daftar seluruh file tersebut dalam laporan kepada pengguna.
- Kelompokkan daftar menurut jenis perubahannya: **Ditambahkan**, **Diubah**, **Dihapus**, dan **Dipindahkan**. Kelompok yang kosong tidak perlu ditampilkan.
- Tulis path lengkap dari root project, disertai keterangan singkat tentang perubahannya.
- Jangan meringkas daftar, misalnya dengan "dan beberapa file lainnya".
- Cocokkan daftar dengan hasil `git status` dan `git diff --stat` sebelum ditampilkan.
- Sertakan juga file yang diabaikan git apabila ikut diubah.

Contoh:

```markdown
**Ditambahkan**
- `services/mahasiswa/modules/contoh/service.ts`: logika pengajuan

**Diubah**
- `services/mahasiswa/routes.ts`: mendaftarkan rute baru
```
