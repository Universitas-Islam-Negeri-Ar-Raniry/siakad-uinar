-- Kartu peserta seleksi PMB: pas foto pendaftar, ruang per jadwal seleksi, penempatan peserta.
-- Idempoten: aman dijalankan ulang.

ALTER TABLE pendaftar
   ADD COLUMN IF NOT EXISTS foto_link_view varchar NULL,
   ADD COLUMN IF NOT EXISTS foto_link_download varchar NULL,
   ADD COLUMN IF NOT EXISTS foto_mime_type varchar NULL,
   ADD COLUMN IF NOT EXISTS foto_diperbarui timestamp(6) NULL,
   ADD COLUMN IF NOT EXISTS status_verifikasi_foto status_verifikasi_berkas NULL,
   ADD COLUMN IF NOT EXISTS catatan_verifikasi_foto varchar(500) NULL,
   ADD COLUMN IF NOT EXISTS foto_diverifikasi_oleh varchar NULL,
   ADD COLUMN IF NOT EXISTS foto_diverifikasi_pada timestamp(6) NULL;

CREATE TABLE IF NOT EXISTS ruang_jadwal_seleksi (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_jadwal_seleksi_pendaftaran uuid NOT NULL,
   id_ruang_kuliah int4 NOT NULL,
   urutan int4 NOT NULL DEFAULT 1,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT ruang_jadwal_seleksi_pk PRIMARY KEY (id),
   CONSTRAINT ruang_jadwal_seleksi_unique UNIQUE (id_jadwal_seleksi_pendaftaran, id_ruang_kuliah),
   CONSTRAINT ruang_jadwal_seleksi_jadwal_fk FOREIGN KEY (id_jadwal_seleksi_pendaftaran)
      REFERENCES jadwal_seleksi_pendaftaran (id) ON DELETE CASCADE ON UPDATE RESTRICT,
   CONSTRAINT ruang_jadwal_seleksi_ruang_kuliah_fk FOREIGN KEY (id_ruang_kuliah)
      REFERENCES ruang_kuliah (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);

-- Satu peserta hanya di satu ruang per jadwal (tahapan).
CREATE TABLE IF NOT EXISTS peserta_ruang_seleksi (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_ruang_jadwal_seleksi uuid NOT NULL,
   id_jadwal_seleksi_pendaftaran uuid NOT NULL,
   id_pendaftar uuid NOT NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   user_modified varchar NULL,
   CONSTRAINT peserta_ruang_seleksi_pk PRIMARY KEY (id),
   CONSTRAINT peserta_ruang_seleksi_unique UNIQUE (id_jadwal_seleksi_pendaftaran, id_pendaftar),
   CONSTRAINT peserta_ruang_seleksi_ruang_fk FOREIGN KEY (id_ruang_jadwal_seleksi)
      REFERENCES ruang_jadwal_seleksi (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT peserta_ruang_seleksi_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE CASCADE ON UPDATE RESTRICT
);

CREATE INDEX IF NOT EXISTS peserta_ruang_seleksi_ruang_idx ON peserta_ruang_seleksi (id_ruang_jadwal_seleksi);

-- Ruang tunggal jadwal lama dipindah ke tabel anak. Kolom lama dibiarkan (nullable), drop di rilis berikutnya.
INSERT INTO ruang_jadwal_seleksi (id_jadwal_seleksi_pendaftaran, id_ruang_kuliah, urutan)
SELECT id, id_ruang_kuliah, 1 FROM jadwal_seleksi_pendaftaran WHERE id_ruang_kuliah IS NOT NULL
ON CONFLICT DO NOTHING;

ALTER TABLE jadwal_seleksi_pendaftaran ALTER COLUMN id_ruang_kuliah DROP NOT NULL;

-- Satu jadwal per tahapan per jenis program dalam periode.
DO $$
BEGIN
   IF NOT EXISTS (
      SELECT 1 FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
      WHERE c.conname = 'jadwal_seleksi_pendaftaran_unique'
        AND a.attname = 'id_jenis_program_periode_pendaftaran'
   ) THEN
      ALTER TABLE jadwal_seleksi_pendaftaran DROP CONSTRAINT IF EXISTS jadwal_seleksi_pendaftaran_unique;
      ALTER TABLE jadwal_seleksi_pendaftaran
         ADD CONSTRAINT jadwal_seleksi_pendaftaran_unique
         UNIQUE (id_periode_pendaftaran, id_seleksi_pendaftaran, id_jenis_program_periode_pendaftaran);
   END IF;
END $$;
