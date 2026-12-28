-- Ganti PK kurikulum_prodi.id dari serial (int) ke uuid DEFAULT gen_random_uuid().
-- ID lama dipetakan ke UUID baru dan seluruh FK yang merujuknya ikut dikonversi tanpa menghapus baris.
-- Butuh migrasi_uuid.peta_id dan migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql.
-- Idempoten: dilewati bila kurikulum_prodi.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

DO $$
DECLARE
   r record;
   seq text;
   jml_kurikulum_prodi bigint;
   jml_sebelum bigint;
   jml_sesudah bigint;
   kolom_baru bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.kurikulum_prodi'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'kurikulum_prodi.id sudah uuid, dilewati';
      RETURN;
   END IF;

   CREATE TEMP TABLE _kolom (
      rel regclass NOT NULL,
      col name NOT NULL,
      PRIMARY KEY (rel, col)
   ) ON COMMIT DROP;

   INSERT INTO _kolom (rel, col)
   SELECT 'public.kurikulum_prodi'::regclass, 'id'::name
   UNION ALL
   SELECT k.conrelid::regclass, a.attname
   FROM pg_constraint k
   JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
   WHERE k.contype = 'f' AND k.confrelid = 'public.kurikulum_prodi'::regclass;

   IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.kurikulum_prodi'::regclass
              AND array_length(conkey, 1) > 1) THEN
      RAISE EXCEPTION 'migrasi_uuid: ada FK komposit langsung ke kurikulum_prodi, tangani manual';
   END IF;

   LOOP
      INSERT INTO _kolom (rel, col)
      SELECT k.conrelid::regclass, source_col.attname
      FROM pg_constraint k
      CROSS JOIN LATERAL generate_subscripts(k.conkey, 1) AS i(pos)
      JOIN pg_attribute source_col ON source_col.attrelid = k.conrelid AND source_col.attnum = k.conkey[i.pos]
      JOIN pg_attribute target_col ON target_col.attrelid = k.confrelid AND target_col.attnum = k.confkey[i.pos]
      JOIN _kolom changed ON changed.rel = k.confrelid::regclass AND changed.col = target_col.attname
      WHERE k.contype = 'f'
      ON CONFLICT (rel, col) DO NOTHING;

      GET DIAGNOSTICS kolom_baru = ROW_COUNT;
      EXIT WHEN kolom_baru = 0;
   END LOOP;

   CREATE TEMP TABLE _fk ON COMMIT DROP AS
   SELECT k.conrelid::regclass::text AS rel, k.conname, pg_get_constraintdef(k.oid) AS def,
          (SELECT count(*) FROM pg_attribute a WHERE a.attrelid = k.conrelid AND a.attnum = ANY (k.conkey)
             AND EXISTS (SELECT 1 FROM _kolom c WHERE c.rel = k.conrelid::regclass AND c.col = a.attname)) AS n_asal,
          (SELECT count(*) FROM pg_attribute a WHERE a.attrelid = k.confrelid AND a.attnum = ANY (k.confkey)
             AND EXISTS (SELECT 1 FROM _kolom c WHERE c.rel = k.confrelid::regclass AND c.col = a.attname)) AS n_tujuan
   FROM pg_constraint k
   WHERE k.contype = 'f';
   DELETE FROM _fk WHERE n_asal = 0 AND n_tujuan = 0;

   IF EXISTS (SELECT 1 FROM _fk WHERE n_asal <> n_tujuan) THEN
      RAISE EXCEPTION 'migrasi_uuid: FK % hanya sebagian kolomnya terkonversi',
         (SELECT string_agg(conname, ', ') FROM _fk WHERE n_asal <> n_tujuan);
   END IF;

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

   SELECT count(*) INTO jml_kurikulum_prodi FROM kurikulum_prodi;
   SELECT count(*) INTO jml_sebelum FROM _fk;

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'kurikulum_prodi', id FROM kurikulum_prodi
   ON CONFLICT (tbl, old_id) DO NOTHING;

   FOR r IN SELECT rel FROM _view ORDER BY oid DESC LOOP
      EXECUTE format('DROP %s %s', CASE (SELECT relkind FROM _view WHERE rel = r.rel) WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel);
   END LOOP;

   FOR r IN SELECT rel, conname FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.rel, r.conname);
   END LOOP;

   seq := pg_get_serial_sequence('public.kurikulum_prodi', 'id');
   ALTER TABLE kurikulum_prodi ALTER COLUMN id DROP DEFAULT;
   IF seq IS NOT NULL THEN
      EXECUTE format('DROP SEQUENCE %s', seq);
   END IF;

   FOR r IN SELECT rel, col FROM _kolom LOOP
      EXECUTE format('ALTER TABLE %s ALTER COLUMN %I TYPE uuid USING migrasi_uuid.uuid_of(%L, %I)',
         r.rel, r.col, 'kurikulum_prodi', r.col);
   END LOOP;
   ALTER TABLE kurikulum_prodi ALTER COLUMN id SET DEFAULT gen_random_uuid();

   FOR r IN SELECT rel, conname, def FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.rel, r.conname, r.def);
   END LOOP;

   FOR r IN SELECT rel, relkind, def FROM _view ORDER BY oid LOOP
      EXECUTE format('CREATE %s %s AS %s', CASE r.relkind WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel, r.def);
   END LOOP;

   SELECT count(*) INTO jml_sesudah FROM pg_constraint k
   WHERE k.contype = 'f' AND EXISTS (
      SELECT 1 FROM _fk f WHERE f.rel = k.conrelid::regclass::text AND f.conname = k.conname
   );
   IF (SELECT count(*) FROM kurikulum_prodi) <> jml_kurikulum_prodi OR jml_sesudah <> jml_sebelum THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data atau FK kurikulum_prodi berubah setelah konversi';
   END IF;

   RAISE NOTICE 'kurikulum_prodi: % baris, % kolom, % FK, % view dikonversi',
      jml_kurikulum_prodi, (SELECT count(*) FROM _kolom), jml_sebelum, (SELECT count(*) FROM _view);
END
$$;

COMMIT;
