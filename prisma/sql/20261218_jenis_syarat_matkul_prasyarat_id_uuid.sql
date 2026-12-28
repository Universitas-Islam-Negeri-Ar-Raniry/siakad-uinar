-- Ganti PK jenis_syarat_matkul_prasyarat.id dari serial (int) ke uuid DEFAULT gen_random_uuid(). Data dan relasi dipertahankan:
-- setiap id lama dipetakan ke uuid baru (migrasi_uuid.peta_id), lalu setiap kolom FK yang merujuknya dikonversi
-- lewat pemetaan yang sama.
-- Ketiga baris mendapat uuid tetap karena dipakai worker sinkron prasyarat Sevima
-- (konstanta ID_JENIS_SYARAT_MATKUL_PRASYARAT):
--   Sudah Lulus (id lama 1) = dd0c2fa5-fca9-42ea-9f32-aed52fe03200
--   Sudah Ditempuh (id lama 2) = d1b3827c-5a87-4921-9cea-6b5345c3193a
--   Sedang Ditempuh (id lama 3) = bd939cd2-f1ee-4bd0-9fd0-edd06af48ab0
-- Kolom FK dibaca dari katalog (pg_constraint), bukan ditulis tangan: saat dibuat ada 1 FK, yaitu
-- matakuliah_prasyarat.id_jenis_syarat_matkul_prasyarat. Saat dibuat tidak ada view yang bergantung.
-- Butuh migrasi_uuid.peta_id dan migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql.
-- Idempoten: dilewati bila jenis_syarat_matkul_prasyarat.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

DO $$
DECLARE
   r record;
   seq text;
   jml_jenis_syarat_matkul_prasyarat bigint;
   jml_sebelum bigint;
   jml_sesudah bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.jenis_syarat_matkul_prasyarat'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'jenis_syarat_matkul_prasyarat.id sudah uuid, dilewati';
      RETURN;
   END IF;

   -- Kolom yang dikonversi: jenis_syarat_matkul_prasyarat.id dan setiap kolom FK satu-kolom yang merujuknya.
   CREATE TEMP TABLE _kolom ON COMMIT DROP AS
   SELECT 'jenis_syarat_matkul_prasyarat'::regclass AS rel, 'id'::name AS col
   UNION ALL
   SELECT k.conrelid::regclass, a.attname
   FROM pg_constraint k
   JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
   WHERE k.contype = 'f' AND k.confrelid = 'public.jenis_syarat_matkul_prasyarat'::regclass;

   IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.jenis_syarat_matkul_prasyarat'::regclass
              AND array_length(conkey, 1) > 1) THEN
      RAISE EXCEPTION 'migrasi_uuid: ada FK komposit langsung ke jenis_syarat_matkul_prasyarat, tangani manual';
   END IF;

   -- Semua FK yang kolom asal atau kolom tujuannya ikut dikonversi.
   CREATE TEMP TABLE _fk ON COMMIT DROP AS
   SELECT k.conrelid::regclass::text AS rel, k.conname, pg_get_constraintdef(k.oid) AS def,
          (SELECT count(*) FROM pg_attribute a WHERE a.attrelid = k.conrelid AND a.attnum = ANY (k.conkey)
             AND EXISTS (SELECT 1 FROM _kolom c WHERE c.rel = k.conrelid::regclass AND c.col = a.attname)) AS n_asal,
          (SELECT count(*) FROM pg_attribute a WHERE a.attrelid = k.confrelid AND a.attnum = ANY (k.confkey)
             AND EXISTS (SELECT 1 FROM _kolom c WHERE c.rel = k.confrelid::regclass AND c.col = a.attname)) AS n_tujuan
   FROM pg_constraint k
   WHERE k.contype = 'f';
   DELETE FROM _fk WHERE n_asal = 0 AND n_tujuan = 0;

   -- Pasangan kolom FK harus ikut dikonversi bersama; bila hanya satu sisi, tipenya tidak akan cocok lagi.
   IF EXISTS (SELECT 1 FROM _fk WHERE n_asal <> n_tujuan) THEN
      RAISE EXCEPTION 'migrasi_uuid: FK % hanya sebagian kolomnya terkonversi',
         (SELECT string_agg(conname, ', ') FROM _fk WHERE n_asal <> n_tujuan);
   END IF;

   -- View yang bergantung (langsung atau lewat view lain), urut sesuai urutan pembuatan.
   CREATE TEMP TABLE _view ON COMMIT DROP AS
   WITH RECURSIVE dep AS (
      SELECT DISTINCT v.oid
      FROM pg_depend d
      JOIN pg_rewrite rw ON rw.oid = d.objid
      JOIN pg_class v ON v.oid = rw.ev_class
      WHERE d.refobjid IN (SELECT rel FROM _kolom) AND v.relkind IN ('v', 'm') AND v.oid <> d.refobjid
      UNION
      SELECT v.oid
      FROM dep
      JOIN pg_depend d ON d.refobjid = dep.oid
      JOIN pg_rewrite rw ON rw.oid = d.objid
      JOIN pg_class v ON v.oid = rw.ev_class
      WHERE v.relkind IN ('v', 'm') AND v.oid <> dep.oid
   )
   SELECT c.oid, c.oid::regclass::text AS rel, c.relkind, pg_get_viewdef(c.oid) AS def
   FROM dep JOIN pg_class c ON c.oid = dep.oid;

   SELECT count(*) INTO jml_jenis_syarat_matkul_prasyarat FROM jenis_syarat_matkul_prasyarat;
   SELECT count(*) INTO jml_sebelum FROM _fk;

   -- Ketiga jenis syarat dipakai worker sinkron prasyarat Sevima (kode P/K/S), jadi uuid-nya tetap.
   IF NOT EXISTS (SELECT 1 FROM jenis_syarat_matkul_prasyarat WHERE id = 1 AND nama = 'Sudah Lulus') THEN
      RAISE EXCEPTION 'migrasi_uuid: jenis_syarat_matkul_prasyarat id 1 bukan Sudah Lulus, periksa data';
   END IF;
   IF NOT EXISTS (SELECT 1 FROM jenis_syarat_matkul_prasyarat WHERE id = 2 AND nama = 'Sudah Ditempuh') THEN
      RAISE EXCEPTION 'migrasi_uuid: jenis_syarat_matkul_prasyarat id 2 bukan Sudah Ditempuh, periksa data';
   END IF;
   IF NOT EXISTS (SELECT 1 FROM jenis_syarat_matkul_prasyarat WHERE id = 3 AND nama = 'Sedang Ditempuh') THEN
      RAISE EXCEPTION 'migrasi_uuid: jenis_syarat_matkul_prasyarat id 3 bukan Sedang Ditempuh, periksa data';
   END IF;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id, new_id)
   VALUES
      ('jenis_syarat_matkul_prasyarat', 1, 'dd0c2fa5-fca9-42ea-9f32-aed52fe03200'),
      ('jenis_syarat_matkul_prasyarat', 2, 'd1b3827c-5a87-4921-9cea-6b5345c3193a'),
      ('jenis_syarat_matkul_prasyarat', 3, 'bd939cd2-f1ee-4bd0-9fd0-edd06af48ab0')
   ON CONFLICT (tbl, old_id) DO NOTHING;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'jenis_syarat_matkul_prasyarat', id FROM jenis_syarat_matkul_prasyarat
   ON CONFLICT (tbl, old_id) DO NOTHING;

   FOR r IN SELECT rel FROM _view ORDER BY oid DESC LOOP
      EXECUTE format('DROP %s %s', CASE (SELECT relkind FROM _view WHERE rel = r.rel) WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel);
   END LOOP;

   FOR r IN SELECT rel, conname FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.rel, r.conname);
   END LOOP;

   seq := pg_get_serial_sequence('public.jenis_syarat_matkul_prasyarat', 'id');
   ALTER TABLE jenis_syarat_matkul_prasyarat ALTER COLUMN id DROP DEFAULT;
   IF seq IS NOT NULL THEN
      EXECUTE format('DROP SEQUENCE %s', seq);
   END IF;

   FOR r IN SELECT rel, col FROM _kolom LOOP
      EXECUTE format('ALTER TABLE %s ALTER COLUMN %I TYPE uuid USING migrasi_uuid.uuid_of(%L, %I)',
         r.rel, r.col, 'jenis_syarat_matkul_prasyarat', r.col);
   END LOOP;
   ALTER TABLE jenis_syarat_matkul_prasyarat ALTER COLUMN id SET DEFAULT gen_random_uuid();

   FOR r IN SELECT rel, conname, def FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.rel, r.conname, r.def);
   END LOOP;

   FOR r IN SELECT rel, relkind, def FROM _view ORDER BY oid LOOP
      EXECUTE format('CREATE %s %s AS %s', CASE r.relkind WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel, r.def);
   END LOOP;

   -- Jumlah jenis_syarat_matkul_prasyarat dan jumlah FK harus sama dengan sebelum konversi.
   SELECT count(*) INTO jml_sesudah FROM pg_constraint k
   WHERE k.contype = 'f' AND k.conname IN (SELECT conname FROM _fk);
   IF (SELECT count(*) FROM jenis_syarat_matkul_prasyarat) <> jml_jenis_syarat_matkul_prasyarat OR jml_sesudah <> jml_sebelum THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data atau FK jenis_syarat_matkul_prasyarat berubah setelah konversi';
   END IF;

   RAISE NOTICE 'jenis_syarat_matkul_prasyarat: % baris, % kolom, % FK, % view dikonversi',
      jml_jenis_syarat_matkul_prasyarat, (SELECT count(*) FROM _kolom), jml_sebelum, (SELECT count(*) FROM _view);
END
$$;

COMMIT;
