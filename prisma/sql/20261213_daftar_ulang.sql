-- Daftar ulang pendaftar (konfirmasi, lunas manual, NIM) dan jawaban kuesioner daftar ulang.
-- Idempoten: aman dijalankan ulang. Butuh PostgreSQL >= 15 (UNIQUE NULLS NOT DISTINCT).

CREATE TABLE IF NOT EXISTS daftar_ulang_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_pendaftar uuid NOT NULL,
   id_program_studi_pendaftaran uuid NOT NULL,
   dikonfirmasi_pada timestamp(6) NOT NULL DEFAULT now(),
   lunas_pada timestamp(6) NULL,
   lunas_oleh varchar NULL,
   catatan_pembayaran text NULL,
   nim varchar NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT daftar_ulang_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT daftar_ulang_pendaftar_unique UNIQUE (id_pendaftar),
   CONSTRAINT daftar_ulang_pendaftar_nim_unique UNIQUE (nim),
   -- NIM hanya terbit bersamaan dengan lunas.
   CONSTRAINT daftar_ulang_pendaftar_nim_check CHECK ((lunas_pada IS NULL) = (nim IS NULL)),
   CONSTRAINT daftar_ulang_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT daftar_ulang_pendaftar_program_studi_pendaftaran_fk FOREIGN KEY (id_program_studi_pendaftaran)
      REFERENCES program_studi_pendaftaran (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);
CREATE INDEX IF NOT EXISTS daftar_ulang_pendaftar_prodi_idx ON daftar_ulang_pendaftar (id_program_studi_pendaftaran);

CREATE TABLE IF NOT EXISTS jawaban_kuesioner_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_pendaftar uuid NOT NULL,
   id_kuesioner_pmb uuid NOT NULL,
   id_pilihan_jawaban_kuesioner_pmb uuid NULL,
   jawaban_teks text NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   CONSTRAINT jawaban_kuesioner_pendaftar_pk PRIMARY KEY (id),
   -- Satu baris per pilihan; pertanyaan terbuka (pilihan NULL) hanya satu baris.
   CONSTRAINT jawaban_kuesioner_pendaftar_unique UNIQUE NULLS NOT DISTINCT (id_pendaftar, id_kuesioner_pmb, id_pilihan_jawaban_kuesioner_pmb),
   CONSTRAINT jawaban_kuesioner_pendaftar_isi_check CHECK ((id_pilihan_jawaban_kuesioner_pmb IS NOT NULL) <> (jawaban_teks IS NOT NULL)),
   CONSTRAINT jawaban_kuesioner_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE CASCADE ON UPDATE RESTRICT,
   CONSTRAINT jawaban_kuesioner_pendaftar_kuesioner_pmb_fk FOREIGN KEY (id_kuesioner_pmb)
      REFERENCES kuesioner_pmb (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   CONSTRAINT jawaban_kuesioner_pendaftar_pilihan_fk FOREIGN KEY (id_pilihan_jawaban_kuesioner_pmb)
      REFERENCES pilihan_jawaban_kuesioner_pmb (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);
CREATE INDEX IF NOT EXISTS jawaban_kuesioner_pendaftar_kuesioner_idx ON jawaban_kuesioner_pendaftar (id_kuesioner_pmb);
