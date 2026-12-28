-- Nilai seleksi per jadwal, tanggal pengumuman periode, penanda penetapan kelulusan per jenis program.
-- Idempoten: aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS nilai_seleksi_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_jadwal_seleksi_pendaftaran uuid NOT NULL,
   id_pendaftar uuid NOT NULL,
   hadir iya_tidak NOT NULL DEFAULT 'IYA',
   nilai numeric(5, 2) NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT nilai_seleksi_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT nilai_seleksi_pendaftar_unique UNIQUE (id_jadwal_seleksi_pendaftaran, id_pendaftar),
   CONSTRAINT nilai_seleksi_pendaftar_nilai_check CHECK (nilai IS NULL OR (nilai >= 0 AND nilai <= 100)),
   CONSTRAINT nilai_seleksi_pendaftar_jadwal_fk FOREIGN KEY (id_jadwal_seleksi_pendaftaran)
      REFERENCES jadwal_seleksi_pendaftaran (id) ON DELETE CASCADE ON UPDATE RESTRICT,
   CONSTRAINT nilai_seleksi_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE CASCADE ON UPDATE RESTRICT
);
CREATE INDEX IF NOT EXISTS nilai_seleksi_pendaftar_pendaftar_idx ON nilai_seleksi_pendaftar (id_pendaftar);

ALTER TABLE periode_pendaftaran ADD COLUMN IF NOT EXISTS tanggal_pengumuman date NULL;

ALTER TABLE jenis_program_periode_pendaftaran
   ADD COLUMN IF NOT EXISTS kelulusan_ditetapkan_pada timestamp(6) NULL,
   ADD COLUMN IF NOT EXISTS kelulusan_ditetapkan_oleh varchar NULL;
