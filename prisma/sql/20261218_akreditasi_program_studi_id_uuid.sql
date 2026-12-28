-- akreditasi_program_studi belum punya kolom id maupun primary key; kuncinya hanya UNIQUE (id_program_studi).
-- Tambah id uuid DEFAULT gen_random_uuid() sebagai primary key. Baris yang sudah ada mendapat uuid dari default.
-- UNIQUE (id_program_studi) tetap dipertahankan: satu prodi tetap hanya punya satu data akreditasi.
-- Idempoten: aman dijalankan ulang.

BEGIN;

ALTER TABLE akreditasi_program_studi ADD COLUMN IF NOT EXISTS id uuid NOT NULL DEFAULT gen_random_uuid();

DO $$
BEGIN
   IF NOT EXISTS (
      SELECT 1 FROM pg_constraint
      WHERE conrelid = 'public.akreditasi_program_studi'::regclass AND contype = 'p'
   ) THEN
      ALTER TABLE akreditasi_program_studi ADD CONSTRAINT akreditasi_program_studi_pk PRIMARY KEY (id);
   END IF;
END
$$;

COMMIT;
