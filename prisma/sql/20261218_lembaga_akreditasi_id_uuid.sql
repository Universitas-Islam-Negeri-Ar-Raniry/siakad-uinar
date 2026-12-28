-- Ganti PK lembaga_akreditasi.id dari serial (int) ke uuid DEFAULT gen_random_uuid(). Data dan relasi dipertahankan:
-- setiap id lama dipetakan ke uuid baru (migrasi_uuid.peta_id), lalu FK yang merujuknya dikonversi lewat pemetaan yang sama.
-- BAN-PT (id lama 1) mendapat uuid tetap 562d58ea-ca83-4273-85ae-12cb650561e1 karena kode memakainya untuk mewajibkan
-- Kelompok Prodi dan Kebutuhan Lulusan (konstanta ID_LEMBAGA_AKREDITASI_BAN_PT di service dan frontend akademik).
-- FK yang ikut dikonversi:
--   akreditasi_program_studi.id_lembaga_akreditasi (akreditasi_program_studi_lembaga_akreditasi_fk)
-- Butuh migrasi_uuid.peta_id dan migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql.
-- Idempoten: dilewati bila lembaga_akreditasi.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

DO $$
DECLARE
   seq text;
   jml_lembaga bigint;
   jml_prodi_isi bigint;
   jml_prodi_ban_pt bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.lembaga_akreditasi'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'lembaga_akreditasi.id sudah uuid, dilewati';
      RETURN;
   END IF;

   IF NOT EXISTS (SELECT 1 FROM lembaga_akreditasi WHERE id = 1 AND nama = 'BAN-PT') THEN
      RAISE EXCEPTION 'migrasi_uuid: lembaga_akreditasi id 1 bukan BAN-PT, uuid tetap BAN-PT tidak bisa dipasang';
   END IF;

   SELECT count(*) INTO jml_lembaga FROM lembaga_akreditasi;
   SELECT count(id_lembaga_akreditasi) INTO jml_prodi_isi FROM akreditasi_program_studi;
   SELECT count(*) INTO jml_prodi_ban_pt FROM akreditasi_program_studi WHERE id_lembaga_akreditasi = 1;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id, new_id)
   VALUES ('lembaga_akreditasi', 1, '562d58ea-ca83-4273-85ae-12cb650561e1')
   ON CONFLICT (tbl, old_id) DO NOTHING;
   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'lembaga_akreditasi', id FROM lembaga_akreditasi
   ON CONFLICT (tbl, old_id) DO NOTHING;

   ALTER TABLE akreditasi_program_studi DROP CONSTRAINT akreditasi_program_studi_lembaga_akreditasi_fk;

   seq := pg_get_serial_sequence('public.lembaga_akreditasi', 'id');
   ALTER TABLE lembaga_akreditasi ALTER COLUMN id DROP DEFAULT;
   IF seq IS NOT NULL THEN
      EXECUTE format('DROP SEQUENCE %s', seq);
   END IF;

   ALTER TABLE lembaga_akreditasi ALTER COLUMN id TYPE uuid USING migrasi_uuid.uuid_of('lembaga_akreditasi', id);
   ALTER TABLE lembaga_akreditasi ALTER COLUMN id SET DEFAULT gen_random_uuid();

   ALTER TABLE akreditasi_program_studi
      ALTER COLUMN id_lembaga_akreditasi TYPE uuid USING migrasi_uuid.uuid_of('lembaga_akreditasi', id_lembaga_akreditasi);

   ALTER TABLE akreditasi_program_studi ADD CONSTRAINT akreditasi_program_studi_lembaga_akreditasi_fk
      FOREIGN KEY (id_lembaga_akreditasi) REFERENCES lembaga_akreditasi (id) ON DELETE RESTRICT ON UPDATE RESTRICT;

   -- Jumlah baris, jumlah FK terisi, dan jumlah prodi BAN-PT harus sama dengan sebelum konversi.
   IF (SELECT count(*) FROM lembaga_akreditasi) <> jml_lembaga
      OR (SELECT count(id_lembaga_akreditasi) FROM akreditasi_program_studi) <> jml_prodi_isi
      OR (SELECT count(*) FROM akreditasi_program_studi
          WHERE id_lembaga_akreditasi = '562d58ea-ca83-4273-85ae-12cb650561e1') <> jml_prodi_ban_pt THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data lembaga_akreditasi berubah setelah konversi';
   END IF;

   RAISE NOTICE 'lembaga_akreditasi: % baris, FK prodi % baris (BAN-PT %) dikonversi',
      jml_lembaga, jml_prodi_isi, jml_prodi_ban_pt;
END
$$;

COMMIT;
