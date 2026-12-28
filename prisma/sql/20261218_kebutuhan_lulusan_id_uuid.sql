-- Ganti kebutuhan_lulusan.id dari kode varchar ('R' = Rendah, 'T' = Tinggi) ke uuid DEFAULT gen_random_uuid().
-- Kode lama tidak disimpan; relasi hanya memakai id.
-- Sebelumnya tabel ini tanpa primary key, hanya unique index (id); kini id menjadi primary key kebutuhan_lulusan_pk.
-- FK yang ikut dikonversi lewat pemetaan id lama -> uuid baru:
--   akreditasi_program_studi.id_kebutuhan_lulusan (akreditasi_program_studi_kebutuhan_lulusan_fk)
-- Idempoten: dilewati bila kebutuhan_lulusan.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

-- Nilai FK yang tidak ada di kebutuhan_lulusan menggagalkan migrasi, bukan diam-diam menjadi NULL.
CREATE OR REPLACE FUNCTION pg_temp.kebutuhan_lulusan_uuid(p_id_lama varchar) RETURNS uuid
   LANGUAGE plpgsql STABLE AS $fn$
DECLARE
   hasil uuid;
BEGIN
   IF p_id_lama IS NULL THEN
      RETURN NULL;
   END IF;
   EXECUTE 'SELECT id_baru FROM kebutuhan_lulusan WHERE id = $1' INTO hasil USING p_id_lama;
   IF hasil IS NULL THEN
      RAISE EXCEPTION 'migrasi_uuid: id % tidak ada di kebutuhan_lulusan', p_id_lama;
   END IF;
   RETURN hasil;
END
$fn$;

DO $$
DECLARE
   jml_kebutuhan bigint;
   jml_prodi_isi bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.kebutuhan_lulusan'::regclass AND attname = 'id') = 'uuid' THEN
      -- Versi awal skrip ini menyimpan kode lama di kolom kode; kolom itu tidak dipakai lagi.
      ALTER TABLE kebutuhan_lulusan DROP COLUMN IF EXISTS kode;
      RAISE NOTICE 'kebutuhan_lulusan.id sudah uuid, dilewati';
      RETURN;
   END IF;

   SELECT count(*) INTO jml_kebutuhan FROM kebutuhan_lulusan;
   SELECT count(id_kebutuhan_lulusan) INTO jml_prodi_isi FROM akreditasi_program_studi;

   ALTER TABLE kebutuhan_lulusan ADD COLUMN id_baru uuid NOT NULL DEFAULT gen_random_uuid();

   ALTER TABLE akreditasi_program_studi DROP CONSTRAINT akreditasi_program_studi_kebutuhan_lulusan_fk;
   ALTER TABLE akreditasi_program_studi
      ALTER COLUMN id_kebutuhan_lulusan TYPE uuid USING pg_temp.kebutuhan_lulusan_uuid(id_kebutuhan_lulusan);

   -- Unique index kebutuhan_lulusan_id_unique ikut terhapus bersama kolomnya.
   ALTER TABLE kebutuhan_lulusan DROP COLUMN id;
   ALTER TABLE kebutuhan_lulusan RENAME COLUMN id_baru TO id;
   ALTER TABLE kebutuhan_lulusan ADD CONSTRAINT kebutuhan_lulusan_pk PRIMARY KEY (id);

   ALTER TABLE akreditasi_program_studi ADD CONSTRAINT akreditasi_program_studi_kebutuhan_lulusan_fk
      FOREIGN KEY (id_kebutuhan_lulusan) REFERENCES kebutuhan_lulusan (id) ON DELETE RESTRICT ON UPDATE RESTRICT;

   -- Jumlah baris dan jumlah FK yang terisi harus sama dengan sebelum konversi.
   IF (SELECT count(*) FROM kebutuhan_lulusan) <> jml_kebutuhan
      OR (SELECT count(id_kebutuhan_lulusan) FROM akreditasi_program_studi) <> jml_prodi_isi THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data kebutuhan_lulusan berubah setelah konversi';
   END IF;

   RAISE NOTICE 'kebutuhan_lulusan: % baris, FK prodi % baris dikonversi', jml_kebutuhan, jml_prodi_isi;
END
$$;

COMMIT;
