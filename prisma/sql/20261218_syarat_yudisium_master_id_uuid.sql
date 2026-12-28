-- Ganti PK syarat_yudisium_master.id dari serial ke uuid DEFAULT gen_random_uuid(). Data dipertahankan: setiap id lama
-- dipetakan ke uuid baru (migrasi_uuid.peta_id). FK yang merujuk (syarat_yudisium_fakultas, syarat_yudisium_per_prodi, syarat_yudisium_prodi .id_syarat_yudisium_master) ikut dikonversi;
-- FK dan view dibaca dari katalog.
-- Butuh migrasi_uuid.peta_id dan migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql.
-- Idempoten: dilewati bila syarat_yudisium_master.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

DO $$
DECLARE
   r record;
   seq text;
   jml_syarat_yudisium_master bigint;
   jml_sebelum bigint;
   jml_sesudah bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.syarat_yudisium_master'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'syarat_yudisium_master.id sudah uuid, dilewati';
      RETURN;
   END IF;

   -- Kolom yang dikonversi: syarat_yudisium_master.id dan setiap kolom FK satu-kolom yang merujuknya.
   CREATE TEMP TABLE _kolom ON COMMIT DROP AS
   SELECT 'syarat_yudisium_master'::regclass AS rel, 'id'::name AS col
   UNION ALL
   SELECT k.conrelid::regclass, a.attname
   FROM pg_constraint k
   JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
   WHERE k.contype = 'f' AND k.confrelid = 'public.syarat_yudisium_master'::regclass;

   IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.syarat_yudisium_master'::regclass
              AND array_length(conkey, 1) > 1) THEN
      RAISE EXCEPTION 'migrasi_uuid: ada FK komposit langsung ke syarat_yudisium_master, tangani manual';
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

   SELECT count(*) INTO jml_syarat_yudisium_master FROM syarat_yudisium_master;
   SELECT count(*) INTO jml_sebelum FROM _fk;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'syarat_yudisium_master', id FROM syarat_yudisium_master
   ON CONFLICT (tbl, old_id) DO NOTHING;

   FOR r IN SELECT rel FROM _view ORDER BY oid DESC LOOP
      EXECUTE format('DROP %s %s', CASE (SELECT relkind FROM _view WHERE rel = r.rel) WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel);
   END LOOP;

   FOR r IN SELECT rel, conname FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.rel, r.conname);
   END LOOP;

   seq := pg_get_serial_sequence('public.syarat_yudisium_master', 'id');
   ALTER TABLE syarat_yudisium_master ALTER COLUMN id DROP DEFAULT;
   IF seq IS NOT NULL THEN
      EXECUTE format('DROP SEQUENCE %s', seq);
   END IF;

   FOR r IN SELECT rel, col FROM _kolom LOOP
      EXECUTE format('ALTER TABLE %s ALTER COLUMN %I TYPE uuid USING migrasi_uuid.uuid_of(%L, %I)',
         r.rel, r.col, 'syarat_yudisium_master', r.col);
   END LOOP;
   ALTER TABLE syarat_yudisium_master ALTER COLUMN id SET DEFAULT gen_random_uuid();

   FOR r IN SELECT rel, conname, def FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.rel, r.conname, r.def);
   END LOOP;

   FOR r IN SELECT rel, relkind, def FROM _view ORDER BY oid LOOP
      EXECUTE format('CREATE %s %s AS %s', CASE r.relkind WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel, r.def);
   END LOOP;

   -- Jumlah syarat_yudisium_master dan jumlah FK harus sama dengan sebelum konversi.
   SELECT count(*) INTO jml_sesudah FROM pg_constraint k
   WHERE k.contype = 'f' AND k.conname IN (SELECT conname FROM _fk);
   IF (SELECT count(*) FROM syarat_yudisium_master) <> jml_syarat_yudisium_master OR jml_sesudah <> jml_sebelum THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data atau FK syarat_yudisium_master berubah setelah konversi';
   END IF;

   RAISE NOTICE 'syarat_yudisium_master: % baris, % kolom, % FK, % view dikonversi',
      jml_syarat_yudisium_master, (SELECT count(*) FROM _kolom), jml_sebelum, (SELECT count(*) FROM _view);
END
$$;

COMMIT;
