-- Tagihan formulir pendaftar dan peserta lulus seleksi nasional (impor Excel).
-- Idempoten: aman dijalankan ulang.

-- Penanda periode yang hanya bisa diisi lewat klaim data impor.
ALTER TABLE periode_pendaftaran ADD COLUMN IF NOT EXISTS khusus_klaim iya_tidak NOT NULL DEFAULT 'TIDAK';

-- DAFTAR_ULANG belum dipakai.
DO $$ BEGIN
   CREATE TYPE jenis_tagihan AS ENUM ('FORMULIR', 'DAFTAR_ULANG');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS tagihan_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_pendaftar uuid NOT NULL,
   jenis jenis_tagihan NOT NULL,
   nominal numeric NOT NULL,
   batas_bayar date NOT NULL,
   nomor_tagihan varchar NULL,
   lunas_pada timestamp(6) NULL,
   ditandai_oleh varchar NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT tagihan_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT tagihan_pendaftar_unique UNIQUE (id_pendaftar, jenis),
   CONSTRAINT tagihan_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);
CREATE INDEX IF NOT EXISTS tagihan_pendaftar_pendaftar_idx ON tagihan_pendaftar (id_pendaftar);

CREATE TABLE IF NOT EXISTS peserta_lulus_nasional (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_periode_pendaftaran uuid NOT NULL,
   id_jenis_program_periode_pendaftaran uuid NOT NULL,
   nomor_ujian varchar NOT NULL,
   nama varchar(100) NOT NULL,
   tanggal_lahir date NOT NULL,
   nama_ibu varchar(100) NOT NULL,
   nama_ibu_normal varchar(100) NOT NULL,
   id_program_studi int4 NOT NULL,
   nisn varchar(10) NULL,
   id_pendaftar uuid NULL,
   diklaim_pada timestamp(6) NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT peserta_lulus_nasional_pk PRIMARY KEY (id),
   CONSTRAINT peserta_lulus_nasional_unique UNIQUE (id_periode_pendaftaran, nomor_ujian),
   CONSTRAINT peserta_lulus_nasional_pendaftar_unique UNIQUE (id_pendaftar),
   CONSTRAINT peserta_lulus_nasional_periode_pendaftaran_fk FOREIGN KEY (id_periode_pendaftaran)
      REFERENCES periode_pendaftaran (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT peserta_lulus_nasional_jenis_program_periode_pendaftaran_fk FOREIGN KEY (id_jenis_program_periode_pendaftaran)
      REFERENCES jenis_program_periode_pendaftaran (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT peserta_lulus_nasional_program_studi_fk FOREIGN KEY (id_program_studi)
      REFERENCES program_studi (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT peserta_lulus_nasional_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);
CREATE INDEX IF NOT EXISTS peserta_lulus_nasional_jenis_program_idx ON peserta_lulus_nasional (id_jenis_program_periode_pendaftaran);

-- Backfill 1: pendaftar non-berbayar (periode tidak berbayar atau tanpa tarif nominal > 0) dianggap lunas.
UPDATE pendaftar p
SET status_bayar_formulir = 'IYA'
WHERE p.status_bayar_formulir <> 'IYA'
  AND NOT EXISTS (
     SELECT 1
     FROM periode_pendaftaran pp
     JOIN tarif_formulir tf
       ON tf.id_periode_pendaftaran = pp.id
      AND tf.id_jenis_program_periode_pendaftaran = p.id_jenis_program_periode_pendaftaran
      AND tf.nominal > 0
     WHERE pp.id = p.id_periode_pendaftaran
       AND pp.berbayar = 'IYA'
  );

-- Backfill 2: tagihan FORMULIR untuk pendaftar berbayar yang belum punya.
INSERT INTO tagihan_pendaftar (id_pendaftar, jenis, nominal, batas_bayar, lunas_pada, ditandai_oleh, user_modified)
SELECT
   p.id,
   'FORMULIR'::jenis_tagihan,
   tf.nominal,
   tf.tanggal_akhir,
   CASE WHEN p.status_bayar_formulir = 'IYA' THEN now() END,
   CASE WHEN p.status_bayar_formulir = 'IYA' THEN 'migrasi' END,
   'migrasi'
FROM pendaftar p
JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran AND pp.berbayar = 'IYA'
JOIN tarif_formulir tf
  ON tf.id_periode_pendaftaran = pp.id
 AND tf.id_jenis_program_periode_pendaftaran = p.id_jenis_program_periode_pendaftaran
 AND tf.nominal > 0
ON CONFLICT (id_pendaftar, jenis) DO NOTHING;
