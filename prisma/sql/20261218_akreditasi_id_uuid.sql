-- Ganti PK akreditasi.id dari serial (int) ke uuid DEFAULT gen_random_uuid(). Data dan relasi dipertahankan:
-- setiap id lama dipetakan ke uuid baru, lalu kolom FK yang merujuknya dikonversi lewat pemetaan yang sama.
-- FK yang ikut dikonversi:
--   akreditasi_program_studi.id_akreditasi (akreditasi_program_studi_akreditasi_fk)
--   perguruan_tinggi.id_akreditasi         (perguruan_tinggi_akreditasi_fk)
-- ALTER COLUMN ... TYPE ... USING mempertahankan nama kolom, posisi, NOT NULL, dan index yang ada.
-- Idempoten: dilewati bila akreditasi.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

-- Pemetaan id lama -> uuid baru disimpan di schema terpisah (di luar public, jadi tidak ikut prisma db pull)
-- sebagai jejak id lama, dan dipakai ulang oleh migrasi tabel berikutnya.
CREATE SCHEMA IF NOT EXISTS migrasi_uuid;

CREATE TABLE IF NOT EXISTS migrasi_uuid.peta_id (
   tbl text NOT NULL,
   old_id bigint NOT NULL,
   new_id uuid NOT NULL DEFAULT gen_random_uuid(),
   dipetakan_pada timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT peta_id_pk PRIMARY KEY (tbl, old_id),
   CONSTRAINT peta_id_new_id_unique UNIQUE (new_id)
);

-- Nilai yang tidak ada di pemetaan menggagalkan migrasi, bukan diam-diam menjadi NULL.
CREATE OR REPLACE FUNCTION migrasi_uuid.uuid_of(p_tbl text, p_old bigint) RETURNS uuid
   LANGUAGE plpgsql STABLE AS $fn$
DECLARE
   hasil uuid;
BEGIN
   IF p_old IS NULL THEN
      RETURN NULL;
   END IF;
   SELECT new_id INTO hasil FROM migrasi_uuid.peta_id WHERE tbl = p_tbl AND old_id = p_old;
   IF hasil IS NULL THEN
      RAISE EXCEPTION 'migrasi_uuid: id % di tabel % tidak ada di pemetaan', p_old, p_tbl;
   END IF;
   RETURN hasil;
END
$fn$;

DO $$
DECLARE
   seq text;
   jml_akreditasi bigint;
   jml_prodi_isi bigint;
   jml_pt_isi bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.akreditasi'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'akreditasi.id sudah uuid, dilewati';
      RETURN;
   END IF;

   SELECT count(*) INTO jml_akreditasi FROM akreditasi;
   SELECT count(id_akreditasi) INTO jml_prodi_isi FROM akreditasi_program_studi;
   SELECT count(id_akreditasi) INTO jml_pt_isi FROM perguruan_tinggi;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'akreditasi', id FROM akreditasi
   ON CONFLICT (tbl, old_id) DO NOTHING;

   ALTER TABLE akreditasi_program_studi DROP CONSTRAINT akreditasi_program_studi_akreditasi_fk;
   ALTER TABLE perguruan_tinggi DROP CONSTRAINT perguruan_tinggi_akreditasi_fk;

   -- Sumber nilai default lama: sequence (serial) atau identity.
   seq := pg_get_serial_sequence('public.akreditasi', 'id');
   IF (SELECT attidentity FROM pg_attribute
       WHERE attrelid = 'public.akreditasi'::regclass AND attname = 'id') <> '' THEN
      ALTER TABLE akreditasi ALTER COLUMN id DROP IDENTITY;
   ELSE
      ALTER TABLE akreditasi ALTER COLUMN id DROP DEFAULT;
      IF seq IS NOT NULL THEN
         EXECUTE format('DROP SEQUENCE %s', seq);
      END IF;
   END IF;

   ALTER TABLE akreditasi ALTER COLUMN id TYPE uuid USING migrasi_uuid.uuid_of('akreditasi', id);
   ALTER TABLE akreditasi ALTER COLUMN id SET DEFAULT gen_random_uuid();

   ALTER TABLE akreditasi_program_studi
      ALTER COLUMN id_akreditasi TYPE uuid USING migrasi_uuid.uuid_of('akreditasi', id_akreditasi);
   ALTER TABLE perguruan_tinggi
      ALTER COLUMN id_akreditasi TYPE uuid USING migrasi_uuid.uuid_of('akreditasi', id_akreditasi);

   ALTER TABLE akreditasi_program_studi ADD CONSTRAINT akreditasi_program_studi_akreditasi_fk
      FOREIGN KEY (id_akreditasi) REFERENCES akreditasi (id) ON DELETE RESTRICT ON UPDATE RESTRICT;
   ALTER TABLE perguruan_tinggi ADD CONSTRAINT perguruan_tinggi_akreditasi_fk
      FOREIGN KEY (id_akreditasi) REFERENCES akreditasi (id) ON DELETE RESTRICT ON UPDATE RESTRICT;

   -- Jumlah baris dan jumlah FK yang terisi harus sama dengan sebelum konversi.
   IF (SELECT count(*) FROM akreditasi) <> jml_akreditasi
      OR (SELECT count(id_akreditasi) FROM akreditasi_program_studi) <> jml_prodi_isi
      OR (SELECT count(id_akreditasi) FROM perguruan_tinggi) <> jml_pt_isi THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data akreditasi berubah setelah konversi';
   END IF;

   RAISE NOTICE 'akreditasi: % baris, FK prodi % baris, FK perguruan tinggi % baris dikonversi',
      jml_akreditasi, jml_prodi_isi, jml_pt_isi;
END
$$;

COMMIT;
