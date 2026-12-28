-- Sinkronisasi struktur DB online (siakad-2026) agar sama dengan offline (siakad_uinar).
-- Dibuat 2026-12-15 dari: prisma migrate diff (online -> skema hasil db pull offline)
-- ditambah CHECK constraint yang tidak didukung Prisma.
-- Hanya struktur; data tidak disentuh, kecuali kolom yang di-DROP (lihat bagian AlterTable).
-- View view_matakuliah & view_matakuliah_2025 di online tidak disentuh.

BEGIN;

-- CreateEnum
CREATE TYPE "jenis_tagihan" AS ENUM ('FORMULIR', 'DAFTAR_ULANG');

-- CreateEnum
CREATE TYPE "status_verifikasi_berkas" AS ENUM ('MENUNGGU', 'VALID', 'TIDAK_VALID');

-- CreateEnum
CREATE TYPE "status_lulus_pendaftar" AS ENUM ('DITERIMA', 'DITOLAK');

-- CreateEnum
CREATE TYPE "sumber_pendaftar" AS ENUM ('PORTAL', 'ADMIN', 'IMPORT', 'LAINNYA');

-- DropForeignKey
ALTER TABLE "jenis_institusi" DROP CONSTRAINT "jenis_institusi_tingkat_pend_fk";

-- DropForeignKey
ALTER TABLE "seleksi_pendaftaran" DROP CONSTRAINT "seleksi_pendaftaran_ruang_kuliah_fk";

-- AlterTable
ALTER TABLE "ayah" ALTER COLUMN "nama" SET NOT NULL,
ALTER COLUMN "id_kebutuhan_khusus" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "ibu" ALTER COLUMN "id_kebutuhan_khusus" SET DEFAULT 0;

-- AlterTable
ALTER TABLE "jenis_institusi" DROP COLUMN "id_tingkat_pend",
ADD COLUMN     "id_jenjang_pend" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "jenis_program_periode_pendaftaran" ADD COLUMN     "kelulusan_ditetapkan_oleh" VARCHAR,
ADD COLUMN     "kelulusan_ditetapkan_pada" TIMESTAMP(6);

-- AlterTable
ALTER TABLE "komposisi_seleksi_pendaftaran" ADD COLUMN     "id_jenis_seleksi" UUID NOT NULL;

-- AlterTable
ALTER TABLE "krs_detail" ALTER COLUMN "dipakai" SET DEFAULT 'IYA';

-- AlterTable
ALTER TABLE "periode_pendaftaran" ADD COLUMN     "berbayar" "iya_tidak",
ADD COLUMN     "jumlah_kode_pendaftar" DECIMAL,
ADD COLUMN     "khusus_klaim" "iya_tidak" NOT NULL DEFAULT 'TIDAK',
ADD COLUMN     "konsentrasi" "iya_tidak",
ADD COLUMN     "penilaian_rapor" "iya_tidak",
ADD COLUMN     "prefik_kode_pendaftar" VARCHAR,
ADD COLUMN     "tanggal_akhir_perbaikan_berkas" DATE,
ADD COLUMN     "tanggal_pengumuman" DATE;

-- AlterTable
ALTER TABLE "sekolah" ALTER COLUMN "id_kecamatan" DROP NOT NULL,
ALTER COLUMN "id_jenis_sekolah" DROP NOT NULL,
ALTER COLUMN "alamat" DROP NOT NULL;

-- AlterTable
ALTER TABLE "seleksi_pendaftaran" DROP COLUMN "id_ruang_kuliah",
DROP COLUMN "jam_mulai",
DROP COLUMN "jam_selesai",
DROP COLUMN "tanggal_mulai",
DROP COLUMN "tanggal_selesai";

-- AlterTable
ALTER TABLE "status_semester" ALTER COLUMN "ips" SET DEFAULT 0,
ALTER COLUMN "ipk" SET DEFAULT 0,
ALTER COLUMN "sks_semester" SET DEFAULT 0,
ALTER COLUMN "total_sks" SET DEFAULT 0,
ALTER COLUMN "biaya_kuliah_smt" SET DEFAULT 0,
ALTER COLUMN "ipk_lulus" SET DEFAULT 0,
ALTER COLUMN "sks_lulus" SET DEFAULT 0;

-- CreateTable
CREATE TABLE "auth_user" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "image" VARCHAR,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_user_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_session" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_auth_user" UUID NOT NULL,
    "token" VARCHAR NOT NULL,
    "expires_at" TIMESTAMP(6) NOT NULL,
    "ip_address" VARCHAR,
    "user_agent" VARCHAR,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_session_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_account" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_auth_user" UUID NOT NULL,
    "account_id" VARCHAR NOT NULL,
    "provider_id" VARCHAR NOT NULL,
    "access_token" TEXT,
    "refresh_token" TEXT,
    "id_token" TEXT,
    "access_token_expires_at" TIMESTAMP(6),
    "refresh_token_expires_at" TIMESTAMP(6),
    "scope" VARCHAR,
    "password" VARCHAR,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_account_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_verification" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "identifier" VARCHAR NOT NULL,
    "value" TEXT NOT NULL,
    "expires_at" TIMESTAMP(6) NOT NULL,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_verification_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "berkas_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "id_syarat_pendaftaran" UUID NOT NULL,
    "nama_berkas" VARCHAR,
    "mime_type" VARCHAR,
    "link_view" VARCHAR NOT NULL,
    "link_download" VARCHAR,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,
    "status_verifikasi" "status_verifikasi_berkas" NOT NULL DEFAULT 'MENUNGGU',
    "catatan_verifikasi" VARCHAR,
    "diverifikasi_oleh" VARCHAR,
    "diverifikasi_pada" TIMESTAMP(6),

    CONSTRAINT "berkas_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verifikasi_berkas_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_berkas_pendaftar" UUID NOT NULL,
    "status" "status_verifikasi_berkas" NOT NULL,
    "catatan" VARCHAR,
    "nama_berkas" VARCHAR,
    "link_view" VARCHAR,
    "user_modified" VARCHAR,
    "create_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verifikasi_berkas_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "nama_mahasiswa" VARCHAR(100) NOT NULL,
    "jenis_kelamin" "JenisKelamin" NOT NULL,
    "tempat_lahir" VARCHAR(32) NOT NULL,
    "tanggal_lahir" DATE NOT NULL,
    "id_agama" INTEGER NOT NULL,
    "nik" VARCHAR(16) NOT NULL,
    "nisn" VARCHAR(10) NOT NULL,
    "npwp" VARCHAR(16),
    "id_negara" VARCHAR(2) NOT NULL,
    "jalan" VARCHAR(100) NOT NULL,
    "dusun" VARCHAR(60) NOT NULL,
    "rt" VARCHAR(2),
    "rw" VARCHAR(2),
    "kelurahan" VARCHAR(60),
    "kode_pos" DECIMAL(5,0) NOT NULL,
    "id_wilayah" VARCHAR(8) NOT NULL,
    "id_jenis_tinggal" INTEGER NOT NULL,
    "id_alat_transportasi" INTEGER NOT NULL,
    "telepon" VARCHAR(20),
    "handphone" VARCHAR(20),
    "email" VARCHAR(60) NOT NULL,
    "penerima_kps" "iya_tidak",
    "nomor_kps" VARCHAR(80),
    "id_suku" INTEGER,
    "berat_badan" DECIMAL(5,2),
    "tinggi_badan" DECIMAL(5,2),
    "golongan_darah" "jenis_golongan_darah",
    "nomor_kk" VARCHAR NOT NULL,
    "id_jas_almamater" INTEGER NOT NULL,
    "tanggal_daftar" DATE NOT NULL,
    "id_periode_pendaftaran" UUID NOT NULL,
    "kebutuhan_khusus" "iya_tidak" NOT NULL DEFAULT 'TIDAK',
    "aktif" "iya_tidak" NOT NULL DEFAULT 'IYA',
    "finalisasi_data" "iya_tidak" NOT NULL DEFAULT 'TIDAK',
    "kode_pendaftar" VARCHAR NOT NULL,
    "id_jenis_program_periode_pendaftaran" UUID NOT NULL,
    "id_auth_user" UUID,
    "foto_link_view" VARCHAR,
    "foto_link_download" VARCHAR,
    "foto_mime_type" VARCHAR,
    "foto_diperbarui" TIMESTAMP(6),
    "status_verifikasi_foto" "status_verifikasi_berkas",
    "catatan_verifikasi_foto" VARCHAR(500),
    "foto_diverifikasi_oleh" VARCHAR,
    "foto_diverifikasi_pada" TIMESTAMP(6),
    "sumber" "sumber_pendaftar" NOT NULL DEFAULT 'LAINNYA',
    "status_bayar_formulir" "iya_tidak" NOT NULL DEFAULT 'TIDAK',
    "sudah_dihubungi" "iya_tidak" NOT NULL DEFAULT 'TIDAK',

    CONSTRAINT "pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kebutuhan_khusus_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "id_kebutuhan_khusus" INTEGER NOT NULL,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "kebutuhan_khusus_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pilihan_prodi_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "id_periode_pendaftaran" UUID NOT NULL,
    "pilihan_ke" DECIMAL NOT NULL,
    "id_program_studi" INTEGER NOT NULL,
    "nilai" DECIMAL,
    "rekomendasi" "iya_tidak" DEFAULT 'TIDAK',
    "cadangan" "iya_tidak" DEFAULT 'TIDAK',
    "pj_cadangan" "iya_tidak" DEFAULT 'TIDAK',
    "cadangan_disetujui" "iya_tidak" DEFAULT 'TIDAK',
    "status_lulus" "status_lulus_pendaftar",
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "pilihan_prodi_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ayah_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "nik" VARCHAR(16),
    "nama" VARCHAR(100) NOT NULL,
    "tanggal_lahir" DATE NOT NULL,
    "id_pendidikan" INTEGER NOT NULL,
    "id_pekerjaan" INTEGER NOT NULL,
    "id_penghasilan" INTEGER NOT NULL,
    "id_kebutuhan_khusus" INTEGER DEFAULT 0,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "ayah_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ibu_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "nik" VARCHAR(16),
    "nama" VARCHAR(100) NOT NULL,
    "tanggal_lahir" DATE NOT NULL,
    "id_pendidikan" INTEGER NOT NULL,
    "id_pekerjaan" INTEGER NOT NULL,
    "id_penghasilan" INTEGER NOT NULL,
    "id_kebutuhan_khusus" INTEGER DEFAULT 0,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "ibu_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wali_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "tanggal_lahir" DATE,
    "id_pendidikan" INTEGER,
    "id_pekerjaan" INTEGER,
    "id_penghasilan" INTEGER,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "wali_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pendidikan_pendaftar" (
    "id_pendaftar" UUID NOT NULL,
    "id_jenjang_pend" INTEGER NOT NULL,
    "id_wilayah" VARCHAR(8) NOT NULL,
    "id_jenis_institusi" UUID NOT NULL,
    "id_sekolah" UUID,
    "nama_jurusan" VARCHAR,
    "nisn" VARCHAR NOT NULL,
    "nilai_un" VARCHAR,
    "tahun_lulus" DECIMAL(4,0) NOT NULL,
    "id_all_pt" UUID,
    "id_all_prodi" UUID,
    "nim" VARCHAR,
    "ipk" DECIMAL,
    "sks" DECIMAL,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR
);

-- CreateTable
CREATE TABLE "api_sevima_key" (
    "app_key" VARCHAR NOT NULL,
    "secret_key" VARCHAR NOT NULL
);

-- CreateTable
CREATE TABLE "tingkat_pend_jenjang_pend" (
    "id_tingkat_pend" INTEGER NOT NULL,
    "id_jenjang_pend" INTEGER NOT NULL,

    CONSTRAINT "tingkat_pend_jenjang_pend_pk" PRIMARY KEY ("id_tingkat_pend","id_jenjang_pend")
);

-- CreateTable
CREATE TABLE "jadwal_seleksi_pendaftaran" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_periode_pendaftaran" UUID NOT NULL,
    "id_jenis_program_periode_pendaftaran" UUID NOT NULL,
    "id_seleksi_pendaftaran" UUID NOT NULL,
    "id_ruang_kuliah" INTEGER,
    "tanggal_mulai" DATE NOT NULL,
    "tanggal_selesai" DATE NOT NULL,
    "jam_mulai" TIME(6) NOT NULL,
    "jam_selesai" TIME(6) NOT NULL,
    "create_at" TIMESTAMP(6),
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "jadwal_seleksi_pendaftaran_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ruang_jadwal_seleksi" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_jadwal_seleksi_pendaftaran" UUID NOT NULL,
    "id_ruang_kuliah" INTEGER NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 1,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "ruang_jadwal_seleksi_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peserta_ruang_seleksi" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_ruang_jadwal_seleksi" UUID NOT NULL,
    "id_jadwal_seleksi_pendaftaran" UUID NOT NULL,
    "id_pendaftar" UUID NOT NULL,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "user_modified" VARCHAR,

    CONSTRAINT "peserta_ruang_seleksi_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nilai_seleksi_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_jadwal_seleksi_pendaftaran" UUID NOT NULL,
    "id_pendaftar" UUID NOT NULL,
    "hadir" "iya_tidak" NOT NULL DEFAULT 'IYA',
    "nilai" DECIMAL(5,2),
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "nilai_seleksi_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daftar_ulang_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "id_program_studi_pendaftaran" UUID NOT NULL,
    "dikonfirmasi_pada" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lunas_pada" TIMESTAMP(6),
    "lunas_oleh" VARCHAR,
    "catatan_pembayaran" TEXT,
    "nim" VARCHAR,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "daftar_ulang_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jawaban_kuesioner_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "id_kuesioner_pmb" UUID NOT NULL,
    "id_pilihan_jawaban_kuesioner_pmb" UUID,
    "jawaban_teks" TEXT,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jawaban_kuesioner_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tagihan_pendaftar" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_pendaftar" UUID NOT NULL,
    "jenis" "jenis_tagihan" NOT NULL,
    "nominal" DECIMAL NOT NULL,
    "batas_bayar" DATE NOT NULL,
    "nomor_tagihan" VARCHAR,
    "lunas_pada" TIMESTAMP(6),
    "ditandai_oleh" VARCHAR,
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "tagihan_pendaftar_pk" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peserta_lulus_nasional" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_periode_pendaftaran" UUID NOT NULL,
    "id_jenis_program_periode_pendaftaran" UUID NOT NULL,
    "nomor_ujian" VARCHAR NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "tanggal_lahir" DATE NOT NULL,
    "nama_ibu" VARCHAR(100) NOT NULL,
    "nama_ibu_normal" VARCHAR(100) NOT NULL,
    "id_program_studi" INTEGER NOT NULL,
    "nisn" VARCHAR(10),
    "id_pendaftar" UUID,
    "diklaim_pada" TIMESTAMP(6),
    "create_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(6),
    "user_modified" VARCHAR,

    CONSTRAINT "peserta_lulus_nasional_pk" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "auth_user_email_unique" ON "auth_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "auth_session_token_unique" ON "auth_session"("token");

-- CreateIndex
CREATE INDEX "auth_session_id_auth_user_idx" ON "auth_session"("id_auth_user");

-- CreateIndex
CREATE INDEX "auth_account_id_auth_user_idx" ON "auth_account"("id_auth_user");

-- CreateIndex
CREATE INDEX "auth_verification_identifier_idx" ON "auth_verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "berkas_pendaftar_unique" ON "berkas_pendaftar"("id_pendaftar", "id_syarat_pendaftaran");

-- CreateIndex
CREATE INDEX "verifikasi_berkas_pendaftar_berkas_idx" ON "verifikasi_berkas_pendaftar"("id_berkas_pendaftar", "create_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "pendaftar_unique" ON "pendaftar"("kode_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "pendaftar_unique_nik" ON "pendaftar"("nik", "id_periode_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "pendaftar_auth_user_periode_unique" ON "pendaftar"("id_auth_user", "id_periode_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "kebutuhan_khusus_pendaftar_unique" ON "kebutuhan_khusus_pendaftar"("id_pendaftar", "id_kebutuhan_khusus");

-- CreateIndex
CREATE UNIQUE INDEX "ayah_pendaftar_unique" ON "ayah_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "ibu_pendaftar_unique" ON "ibu_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "wali_pendaftar_unique" ON "wali_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "pendidikan_pendaftar_unique" ON "pendidikan_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "jadwal_seleksi_pendaftaran_unique" ON "jadwal_seleksi_pendaftaran"("id_periode_pendaftaran", "id_seleksi_pendaftaran", "id_jenis_program_periode_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "ruang_jadwal_seleksi_unique" ON "ruang_jadwal_seleksi"("id_jadwal_seleksi_pendaftaran", "id_ruang_kuliah");

-- CreateIndex
CREATE INDEX "peserta_ruang_seleksi_ruang_idx" ON "peserta_ruang_seleksi"("id_ruang_jadwal_seleksi");

-- CreateIndex
CREATE UNIQUE INDEX "peserta_ruang_seleksi_unique" ON "peserta_ruang_seleksi"("id_jadwal_seleksi_pendaftaran", "id_pendaftar");

-- CreateIndex
CREATE INDEX "nilai_seleksi_pendaftar_pendaftar_idx" ON "nilai_seleksi_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "nilai_seleksi_pendaftar_unique" ON "nilai_seleksi_pendaftar"("id_jadwal_seleksi_pendaftaran", "id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "daftar_ulang_pendaftar_unique" ON "daftar_ulang_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "daftar_ulang_pendaftar_nim_unique" ON "daftar_ulang_pendaftar"("nim");

-- CreateIndex
CREATE INDEX "daftar_ulang_pendaftar_prodi_idx" ON "daftar_ulang_pendaftar"("id_program_studi_pendaftaran");

-- CreateIndex
CREATE INDEX "jawaban_kuesioner_pendaftar_kuesioner_idx" ON "jawaban_kuesioner_pendaftar"("id_kuesioner_pmb");

-- CreateIndex
CREATE UNIQUE INDEX "jawaban_kuesioner_pendaftar_unique" ON "jawaban_kuesioner_pendaftar"("id_pendaftar", "id_kuesioner_pmb", "id_pilihan_jawaban_kuesioner_pmb");

-- CreateIndex
CREATE INDEX "tagihan_pendaftar_pendaftar_idx" ON "tagihan_pendaftar"("id_pendaftar");

-- CreateIndex
CREATE UNIQUE INDEX "tagihan_pendaftar_unique" ON "tagihan_pendaftar"("id_pendaftar", "jenis");

-- CreateIndex
CREATE UNIQUE INDEX "peserta_lulus_nasional_pendaftar_unique" ON "peserta_lulus_nasional"("id_pendaftar");

-- CreateIndex
CREATE INDEX "peserta_lulus_nasional_jenis_program_idx" ON "peserta_lulus_nasional"("id_jenis_program_periode_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "peserta_lulus_nasional_unique" ON "peserta_lulus_nasional"("id_periode_pendaftaran", "nomor_ujian");

-- CreateIndex
CREATE UNIQUE INDEX "periode_pendaftaran_unique" ON "periode_pendaftaran"("prefik_kode_pendaftar");

-- AddForeignKey
ALTER TABLE "auth_session" ADD CONSTRAINT "auth_session_auth_user_fk" FOREIGN KEY ("id_auth_user") REFERENCES "auth_user"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "auth_account" ADD CONSTRAINT "auth_account_auth_user_fk" FOREIGN KEY ("id_auth_user") REFERENCES "auth_user"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "jenis_institusi" ADD CONSTRAINT "jenis_institusi_jenjang_pend_fk" FOREIGN KEY ("id_jenjang_pend") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "komposisi_seleksi_pendaftaran" ADD CONSTRAINT "komposisi_seleksi_pendaftaran_jenis_seleksi_fk" FOREIGN KEY ("id_jenis_seleksi") REFERENCES "jenis_seleksi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "berkas_pendaftar" ADD CONSTRAINT "berkas_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE NO ACTION ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "berkas_pendaftar" ADD CONSTRAINT "berkas_pendaftar_syarat_pendaftaran_fk" FOREIGN KEY ("id_syarat_pendaftaran") REFERENCES "syarat_pendaftaran"("id") ON DELETE NO ACTION ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "verifikasi_berkas_pendaftar" ADD CONSTRAINT "verifikasi_berkas_pendaftar_berkas_pendaftar_fk" FOREIGN KEY ("id_berkas_pendaftar") REFERENCES "berkas_pendaftar"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_agama_fk" FOREIGN KEY ("id_agama") REFERENCES "agama"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_alat_transportasi_fk" FOREIGN KEY ("id_alat_transportasi") REFERENCES "alat_transportasi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_auth_user_fk" FOREIGN KEY ("id_auth_user") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_jas_almamater_fk" FOREIGN KEY ("id_jas_almamater") REFERENCES "jas_almamater"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_jenis_program_periode_pendaftaran_fk" FOREIGN KEY ("id_jenis_program_periode_pendaftaran") REFERENCES "jenis_program_periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_jenis_tinggal_fk" FOREIGN KEY ("id_jenis_tinggal") REFERENCES "jenis_tinggal"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_negara_fk" FOREIGN KEY ("id_negara") REFERENCES "negara"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_periode_pendaftaran_fk" FOREIGN KEY ("id_periode_pendaftaran") REFERENCES "periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_suku_fk" FOREIGN KEY ("id_suku") REFERENCES "suku"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendaftar" ADD CONSTRAINT "pendaftar_wilayah_fk" FOREIGN KEY ("id_wilayah") REFERENCES "wilayah"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "kebutuhan_khusus_pendaftar" ADD CONSTRAINT "kebutuhan_khusus_pendaftar_kebutuhan_khusus_fk" FOREIGN KEY ("id_kebutuhan_khusus") REFERENCES "kebutuhan_khusus"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "kebutuhan_khusus_pendaftar" ADD CONSTRAINT "kebutuhan_khusus_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pilihan_prodi_pendaftar" ADD CONSTRAINT "pilihan_prodi_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pilihan_prodi_pendaftar" ADD CONSTRAINT "pilihan_prodi_pendaftar_periode_pendaftaran_fk" FOREIGN KEY ("id_periode_pendaftaran") REFERENCES "periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pilihan_prodi_pendaftar" ADD CONSTRAINT "pilihan_prodi_pendaftar_program_studi_fk" FOREIGN KEY ("id_program_studi") REFERENCES "program_studi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ayah_pendaftar" ADD CONSTRAINT "ayah_pendaftar_jenjang_pend_fk" FOREIGN KEY ("id_pendidikan") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ayah_pendaftar" ADD CONSTRAINT "ayah_pendaftar_kebutuhan_khusus_fk" FOREIGN KEY ("id_kebutuhan_khusus") REFERENCES "kebutuhan_khusus"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ayah_pendaftar" ADD CONSTRAINT "ayah_pendaftar_pekerjaan_fk" FOREIGN KEY ("id_pekerjaan") REFERENCES "pekerjaan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ayah_pendaftar" ADD CONSTRAINT "ayah_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ayah_pendaftar" ADD CONSTRAINT "ayah_pendaftar_penghasilan_fk" FOREIGN KEY ("id_penghasilan") REFERENCES "penghasilan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ibu_pendaftar" ADD CONSTRAINT "ibu_pendaftar_jenjang_pend_fk" FOREIGN KEY ("id_pendidikan") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ibu_pendaftar" ADD CONSTRAINT "ibu_pendaftar_kebutuhan_khusus_fk" FOREIGN KEY ("id_kebutuhan_khusus") REFERENCES "kebutuhan_khusus"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ibu_pendaftar" ADD CONSTRAINT "ibu_pendaftar_pekerjaan_fk" FOREIGN KEY ("id_pekerjaan") REFERENCES "pekerjaan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ibu_pendaftar" ADD CONSTRAINT "ibu_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ibu_pendaftar" ADD CONSTRAINT "ibu_pendaftar_penghasilan_fk" FOREIGN KEY ("id_penghasilan") REFERENCES "penghasilan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "wali_pendaftar" ADD CONSTRAINT "wali_pendaftar_jenjang_pend_fk" FOREIGN KEY ("id_pendidikan") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "wali_pendaftar" ADD CONSTRAINT "wali_pendaftar_pekerjaan_fk" FOREIGN KEY ("id_pekerjaan") REFERENCES "pekerjaan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "wali_pendaftar" ADD CONSTRAINT "wali_pendaftar_penghasilan_fk" FOREIGN KEY ("id_penghasilan") REFERENCES "penghasilan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_all_prodi_fk" FOREIGN KEY ("id_all_prodi") REFERENCES "all_prodi"("id_prodi") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_all_pt_fk" FOREIGN KEY ("id_all_pt") REFERENCES "all_pt"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_jenis_institusi_fk" FOREIGN KEY ("id_jenis_institusi") REFERENCES "jenis_institusi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_jenjang_pend_fk" FOREIGN KEY ("id_jenjang_pend") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_sekolah_fk" FOREIGN KEY ("id_sekolah") REFERENCES "sekolah"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "pendidikan_pendaftar" ADD CONSTRAINT "pendidikan_pendaftar_wilayah_fk" FOREIGN KEY ("id_wilayah") REFERENCES "wilayah"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tingkat_pend_jenjang_pend" ADD CONSTRAINT "tingkat_pend_jenjang_pend_jenjang_pend_fk" FOREIGN KEY ("id_jenjang_pend") REFERENCES "jenjang_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tingkat_pend_jenjang_pend" ADD CONSTRAINT "tingkat_pend_jenjang_pend_tingkat_pend_fk" FOREIGN KEY ("id_tingkat_pend") REFERENCES "tingkat_pend"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jadwal_seleksi_pendaftaran" ADD CONSTRAINT "jadwal_seleksi_pendaftaran_jenis_program_periode_pendaftaran_fk" FOREIGN KEY ("id_jenis_program_periode_pendaftaran") REFERENCES "jenis_program_periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jadwal_seleksi_pendaftaran" ADD CONSTRAINT "jadwal_seleksi_pendaftaran_periode_pendaftaran_fk" FOREIGN KEY ("id_periode_pendaftaran") REFERENCES "periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jadwal_seleksi_pendaftaran" ADD CONSTRAINT "jadwal_seleksi_pendaftaran_seleksi_pendaftaran_fk" FOREIGN KEY ("id_seleksi_pendaftaran") REFERENCES "seleksi_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ruang_jadwal_seleksi" ADD CONSTRAINT "ruang_jadwal_seleksi_jadwal_fk" FOREIGN KEY ("id_jadwal_seleksi_pendaftaran") REFERENCES "jadwal_seleksi_pendaftaran"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "ruang_jadwal_seleksi" ADD CONSTRAINT "ruang_jadwal_seleksi_ruang_kuliah_fk" FOREIGN KEY ("id_ruang_kuliah") REFERENCES "ruang_kuliah"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_ruang_seleksi" ADD CONSTRAINT "peserta_ruang_seleksi_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_ruang_seleksi" ADD CONSTRAINT "peserta_ruang_seleksi_ruang_fk" FOREIGN KEY ("id_ruang_jadwal_seleksi") REFERENCES "ruang_jadwal_seleksi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "nilai_seleksi_pendaftar" ADD CONSTRAINT "nilai_seleksi_pendaftar_jadwal_fk" FOREIGN KEY ("id_jadwal_seleksi_pendaftaran") REFERENCES "jadwal_seleksi_pendaftaran"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "nilai_seleksi_pendaftar" ADD CONSTRAINT "nilai_seleksi_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "daftar_ulang_pendaftar" ADD CONSTRAINT "daftar_ulang_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "daftar_ulang_pendaftar" ADD CONSTRAINT "daftar_ulang_pendaftar_program_studi_pendaftaran_fk" FOREIGN KEY ("id_program_studi_pendaftaran") REFERENCES "program_studi_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jawaban_kuesioner_pendaftar" ADD CONSTRAINT "jawaban_kuesioner_pendaftar_kuesioner_pmb_fk" FOREIGN KEY ("id_kuesioner_pmb") REFERENCES "kuesioner_pmb"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jawaban_kuesioner_pendaftar" ADD CONSTRAINT "jawaban_kuesioner_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "jawaban_kuesioner_pendaftar" ADD CONSTRAINT "jawaban_kuesioner_pendaftar_pilihan_fk" FOREIGN KEY ("id_pilihan_jawaban_kuesioner_pmb") REFERENCES "pilihan_jawaban_kuesioner_pmb"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "tagihan_pendaftar" ADD CONSTRAINT "tagihan_pendaftar_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_lulus_nasional" ADD CONSTRAINT "peserta_lulus_nasional_jenis_program_periode_pendaftaran_fk" FOREIGN KEY ("id_jenis_program_periode_pendaftaran") REFERENCES "jenis_program_periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_lulus_nasional" ADD CONSTRAINT "peserta_lulus_nasional_pendaftar_fk" FOREIGN KEY ("id_pendaftar") REFERENCES "pendaftar"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_lulus_nasional" ADD CONSTRAINT "peserta_lulus_nasional_periode_pendaftaran_fk" FOREIGN KEY ("id_periode_pendaftaran") REFERENCES "periode_pendaftaran"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "peserta_lulus_nasional" ADD CONSTRAINT "peserta_lulus_nasional_program_studi_fk" FOREIGN KEY ("id_program_studi") REFERENCES "program_studi"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- CheckConstraint (tidak didukung Prisma, ditambahkan manual dari DB offline)
ALTER TABLE "daftar_ulang_pendaftar" ADD CONSTRAINT "daftar_ulang_pendaftar_nim_check" CHECK (((lunas_pada IS NULL) = (nim IS NULL)));
ALTER TABLE "jawaban_kuesioner_pendaftar" ADD CONSTRAINT "jawaban_kuesioner_pendaftar_isi_check" CHECK (((id_pilihan_jawaban_kuesioner_pmb IS NOT NULL) <> (jawaban_teks IS NOT NULL)));
ALTER TABLE "nilai_seleksi_pendaftar" ADD CONSTRAINT "nilai_seleksi_pendaftar_nilai_check" CHECK (((nilai IS NULL) OR ((nilai >= (0)::numeric) AND (nilai <= (100)::numeric))));

COMMIT;
