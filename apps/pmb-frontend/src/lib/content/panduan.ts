export const langkahPendaftaran = [
   { judul: "Buat akun", deskripsi: "Daftar dengan email yang aktif, verifikasi email melalui tautan yang dikirim, lalu masuk ke portal pendaftaran." },
   { judul: "Pilih periode dan jenis program", deskripsi: "Buka jalur seleksi yang tersedia, pilih periode pendaftaran, lalu tentukan jenis program sebelum mengisi biodata." },
   { judul: "Isi biodata dan unggah pas foto", deskripsi: "Lengkapi data diri, kontak, dan sekolah asal, lalu unggah pas foto. Jika ada tagihan formulir, biodata dan pas foto tetap dapat dilengkapi sebelum pembayaran lunas." },
   {
      judul: "Bayar biaya formulir",
      deskripsi: "Langkah ini hanya muncul bila periode pilihan memiliki tagihan. Tagihan muncul setelah biodata disimpan; lanjutkan setelah status pembayaran diperbarui oleh sistem atau panitia.",
   },
   { judul: "Unggah berkas administrasi", deskripsi: "Unggah semua berkas wajib. Jika periode memiliki biaya formulir, berkas dapat diunggah setelah pembayaran lunas." },
   { judul: "Lengkapi data keluarga", deskripsi: "Isi data ayah dan ibu sesuai formulir pendaftaran." },
   { judul: "Lengkapi data pendidikan", deskripsi: "Isi riwayat dan informasi pendidikan sesuai keadaanmu." },
   { judul: "Pilih program studi", deskripsi: "Tentukan pilihan program studi sesuai jumlah dan ketentuan pada periode pendaftaranmu." },
   { judul: "Finalisasi", deskripsi: "Periksa kembali semua data, lalu kirim. Pilih finalisasi hanya setelah semua bagian lengkap." },
] as const;

export const langkahJalurNasional = [
   { judul: "Buat akun", deskripsi: "Daftar dengan email yang aktif, verifikasi email melalui tautan yang dikirim, lalu masuk ke portal pendaftaran." },
   {
      judul: "Klaim data",
      deskripsi: "Di halaman Daftar, pilih kartu \"Lulus seleksi nasional? Klaim data Anda\". Isi nomor ujian, tanggal lahir, dan nama ibu kandung sesuai data kelulusanmu.",
   },
   {
      judul: "Lengkapi data",
      deskripsi: "Isi biodata dan pas foto, unggah berkas, lalu lengkapi data keluarga dan pendidikan. Jalur ini tidak memerlukan biaya formulir; pilihan program studi berasal dari data kelulusan yang diklaim.",
   },
   { judul: "Finalisasi", deskripsi: "Periksa kembali semua data, lalu kirim. Berkasmu harus diverifikasi panitia sebelum daftar ulang." },
   {
      judul: "Daftar ulang dan UKT",
      deskripsi: "Setelah berkas terverifikasi, isi kuesioner dan konfirmasi daftar ulang. Lalu bayar UKT. NIM terbit setelah panitia mengonfirmasi pembayaran UKT.",
   },
] as const;

export const dokumenDisiapkan = [
   "KTP atau Kartu Keluarga (untuk NIK)",
   "Email dan nomor WhatsApp aktif",
   "Pas foto terbaru (JPG/PNG, maks. 2 MB)",
   "Saldo untuk biaya formulir jika periode pilihan mengenakan biaya",
] as const;
