-- Pembatalan NIM pendaftar (pengunduran diri). FK nim di bawah dilepas oleh 20261216_pembatalan_nim_hapus_nim.sql:
-- NIM yang dibatalkan dikosongkan dari daftar_ulang_pendaftar dan hanya tersimpan di tabel ini (nomor tetap hangus).
-- Idempoten: aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS pembatalan_nim_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_pendaftar uuid NOT NULL,
   nim varchar NOT NULL,
   alasan text NOT NULL,
   dibatalkan_pada timestamp(6) NOT NULL DEFAULT now(),
   dibatalkan_oleh varchar NULL,
   riwayat_dihapus iya_tidak NOT NULL DEFAULT 'TIDAK',
   biodata_dihapus iya_tidak NOT NULL DEFAULT 'TIDAK',
   create_at timestamp(6) NULL DEFAULT now(),
   user_modified varchar NULL,
   CONSTRAINT pembatalan_nim_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT pembatalan_nim_pendaftar_unique UNIQUE (id_pendaftar),
   CONSTRAINT pembatalan_nim_pendaftar_nim_unique UNIQUE (nim),
   CONSTRAINT pembatalan_nim_pendaftar_alasan_check CHECK (length(btrim(alasan)) > 0),
   CONSTRAINT pembatalan_nim_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar)
      REFERENCES pendaftar (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
   -- Menahan baris daftar ulang pemilik NIM agar nomornya tidak bisa terbit lagi.
   CONSTRAINT pembatalan_nim_pendaftar_nim_fk FOREIGN KEY (nim)
      REFERENCES daftar_ulang_pendaftar (nim) ON DELETE RESTRICT ON UPDATE RESTRICT
);
