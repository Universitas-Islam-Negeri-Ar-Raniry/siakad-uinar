-- Verifikasi berkas administrasi pendaftar PMB.
-- Status terkini disimpan di berkas_pendaftar; setiap keputusan verifikasi dicatat di verifikasi_berkas_pendaftar.
-- Batas perbaikan berkas diatur per periode (NULL = perbaikan tidak dibuka).
-- Idempoten: aman dijalankan ulang.
DO $$
BEGIN
   CREATE TYPE status_verifikasi_berkas AS ENUM ('MENUNGGU', 'VALID', 'TIDAK_VALID');
EXCEPTION
   WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE berkas_pendaftar
   ADD COLUMN IF NOT EXISTS status_verifikasi status_verifikasi_berkas NOT NULL DEFAULT 'MENUNGGU',
   ADD COLUMN IF NOT EXISTS catatan_verifikasi varchar NULL,
   ADD COLUMN IF NOT EXISTS diverifikasi_oleh varchar NULL,
   ADD COLUMN IF NOT EXISTS diverifikasi_pada timestamp(6) NULL;

CREATE TABLE IF NOT EXISTS verifikasi_berkas_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_berkas_pendaftar uuid NOT NULL,
   status status_verifikasi_berkas NOT NULL,
   catatan varchar NULL,
   -- Snapshot berkas yang dinilai. link_view hanya diisi untuk syarat bertipe link;
   -- file Drive unggahan lama dihapus saat diganti.
   nama_berkas varchar NULL,
   link_view varchar NULL,
   user_modified varchar NULL,
   create_at timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT verifikasi_berkas_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT verifikasi_berkas_pendaftar_berkas_pendaftar_fk FOREIGN KEY (id_berkas_pendaftar)
      REFERENCES berkas_pendaftar (id) ON DELETE CASCADE ON UPDATE RESTRICT
);

CREATE INDEX IF NOT EXISTS verifikasi_berkas_pendaftar_berkas_idx
   ON verifikasi_berkas_pendaftar (id_berkas_pendaftar, create_at DESC);

ALTER TABLE periode_pendaftaran
   ADD COLUMN IF NOT EXISTS tanggal_akhir_perbaikan_berkas date NULL;
