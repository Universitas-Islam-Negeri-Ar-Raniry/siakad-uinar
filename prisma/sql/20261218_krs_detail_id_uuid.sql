-- Ganti PK krs_detail.id dari serial (int) ke uuid DEFAULT gen_random_uuid().
-- ID lama dipetakan ke UUID baru dan seluruh FK yang merujuknya ikut dikonversi tanpa menghapus baris.
-- Nilai id_krs_detail di dalam JSON nilai_detail juga dipetakan agar tetap merujuk ke baris yang sama.
-- Butuh migrasi_uuid.peta_id dan migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql.
-- Idempoten: dilewati bila krs_detail.id sudah uuid. Seluruh perubahan dalam satu transaksi.

BEGIN;

DO $$
DECLARE
   r record;
   seq text;
   jml_krs_detail bigint;
   jml_sebelum bigint;
   jml_sesudah bigint;
   jml_referensi_json bigint;
   jml_referensi_json_sesudah bigint;
BEGIN
   IF (SELECT format_type(atttypid, atttypmod) FROM pg_attribute
       WHERE attrelid = 'public.krs_detail'::regclass AND attname = 'id') = 'uuid' THEN
      RAISE NOTICE 'krs_detail.id sudah uuid, dilewati';
      RETURN;
   END IF;

   CREATE TEMP TABLE _kolom ON COMMIT DROP AS
   SELECT 'krs_detail'::regclass AS rel, 'id'::name AS col
   UNION ALL
   SELECT k.conrelid::regclass, a.attname
   FROM pg_constraint k
   JOIN pg_attribute a ON a.attrelid = k.conrelid AND a.attnum = k.conkey[1]
   WHERE k.contype = 'f' AND k.confrelid = 'public.krs_detail'::regclass;

   IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype = 'f' AND confrelid = 'public.krs_detail'::regclass
              AND array_length(conkey, 1) > 1) THEN
      RAISE EXCEPTION 'migrasi_uuid: ada FK komposit langsung ke krs_detail, tangani manual';
   END IF;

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

   LOCK TABLE krs_detail IN ACCESS EXCLUSIVE MODE;
   SELECT count(*) INTO jml_krs_detail FROM krs_detail;
   SELECT count(*) INTO jml_sebelum FROM _fk;
   SELECT count(*) INTO jml_referensi_json
   FROM krs_detail d
   CROSS JOIN LATERAL jsonb_array_elements(
      CASE WHEN jsonb_typeof(d.nilai_detail::jsonb) = 'array' THEN d.nilai_detail::jsonb ELSE '[]'::jsonb END
   ) e(item)
   WHERE e.item ? 'id_krs_detail';

   INSERT INTO migrasi_uuid.peta_id (tbl, old_id)
   SELECT 'krs_detail', id FROM krs_detail
   ON CONFLICT (tbl, old_id) DO NOTHING;

   IF EXISTS (
      SELECT 1
      FROM krs_detail d
      CROSS JOIN LATERAL jsonb_array_elements(
         CASE WHEN jsonb_typeof(d.nilai_detail::jsonb) = 'array' THEN d.nilai_detail::jsonb ELSE '[]'::jsonb END
      ) e(item)
      WHERE e.item ? 'id_krs_detail'
        AND (
           jsonb_typeof(e.item->'id_krs_detail') <> 'number'
           OR (e.item->>'id_krs_detail') !~ '^[0-9]+$'
           OR NOT EXISTS (
              SELECT 1 FROM migrasi_uuid.peta_id m
              WHERE m.tbl = 'krs_detail'
                AND m.old_id = CASE
                   WHEN (e.item->>'id_krs_detail') ~ '^[0-9]+$' THEN (e.item->>'id_krs_detail')::bigint
                   ELSE NULL
                END
           )
        )
   ) THEN
      RAISE EXCEPTION 'migrasi_uuid: nilai id_krs_detail dalam nilai_detail tidak seluruhnya memiliki pemetaan';
   END IF;

   UPDATE krs_detail AS source
   SET nilai_detail = (
      SELECT jsonb_agg(
         CASE
            WHEN e.item ? 'id_krs_detail'
               THEN jsonb_set(e.item, '{id_krs_detail}', to_jsonb(m.new_id::text), false)
            ELSE e.item
         END
         ORDER BY e.ord
      )::json
      FROM jsonb_array_elements(source.nilai_detail::jsonb) WITH ORDINALITY AS e(item, ord)
      LEFT JOIN migrasi_uuid.peta_id m
         ON m.tbl = 'krs_detail'
        AND m.old_id = CASE
           WHEN (e.item->>'id_krs_detail') ~ '^[0-9]+$' THEN (e.item->>'id_krs_detail')::bigint
           ELSE NULL
        END
   )
   WHERE jsonb_typeof(source.nilai_detail::jsonb) = 'array'
     AND jsonb_path_exists(source.nilai_detail::jsonb, '$[*].id_krs_detail');

   FOR r IN SELECT rel FROM _view ORDER BY oid DESC LOOP
      EXECUTE format('DROP %s %s', CASE (SELECT relkind FROM _view WHERE rel = r.rel) WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel);
   END LOOP;

   FOR r IN SELECT rel, conname FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.rel, r.conname);
   END LOOP;

   seq := pg_get_serial_sequence('public.krs_detail', 'id');
   ALTER TABLE krs_detail ALTER COLUMN id DROP DEFAULT;
   IF seq IS NOT NULL THEN
      EXECUTE format('DROP SEQUENCE %s', seq);
   END IF;

   FOR r IN SELECT rel, col FROM _kolom LOOP
      EXECUTE format('ALTER TABLE %s ALTER COLUMN %I TYPE uuid USING migrasi_uuid.uuid_of(%L, %I)',
         r.rel, r.col, 'krs_detail', r.col);
   END LOOP;
   ALTER TABLE krs_detail ALTER COLUMN id SET DEFAULT gen_random_uuid();

   FOR r IN SELECT rel, conname, def FROM _fk LOOP
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I %s', r.rel, r.conname, r.def);
   END LOOP;

   FOR r IN SELECT rel, relkind, def FROM _view ORDER BY oid LOOP
      EXECUTE format('CREATE %s %s AS %s', CASE r.relkind WHEN 'm' THEN 'MATERIALIZED VIEW' ELSE 'VIEW' END, r.rel, r.def);
   END LOOP;

   SELECT count(*) INTO jml_referensi_json_sesudah
   FROM krs_detail d
   CROSS JOIN LATERAL jsonb_array_elements(
      CASE WHEN jsonb_typeof(d.nilai_detail::jsonb) = 'array' THEN d.nilai_detail::jsonb ELSE '[]'::jsonb END
   ) e(item)
   WHERE e.item ? 'id_krs_detail';
   IF EXISTS (
      SELECT 1
      FROM krs_detail d
      CROSS JOIN LATERAL jsonb_array_elements(
         CASE WHEN jsonb_typeof(d.nilai_detail::jsonb) = 'array' THEN d.nilai_detail::jsonb ELSE '[]'::jsonb END
      ) e(item)
      WHERE e.item ? 'id_krs_detail'
        AND (
           jsonb_typeof(e.item->'id_krs_detail') <> 'string'
           OR NOT EXISTS (
              SELECT 1 FROM migrasi_uuid.peta_id m
              WHERE m.tbl = 'krs_detail' AND m.new_id::text = e.item->>'id_krs_detail'
           )
        )
   ) THEN
      RAISE EXCEPTION 'migrasi_uuid: nilai id_krs_detail dalam nilai_detail belum seluruhnya dikonversi';
   END IF;

   SELECT count(*) INTO jml_sesudah FROM pg_constraint k
   WHERE k.contype = 'f' AND k.conname IN (SELECT conname FROM _fk);
   IF (SELECT count(*) FROM krs_detail) <> jml_krs_detail
      OR jml_sesudah <> jml_sebelum
      OR jml_referensi_json_sesudah <> jml_referensi_json THEN
      RAISE EXCEPTION 'migrasi_uuid: jumlah data, FK, atau referensi JSON krs_detail berubah setelah konversi';
   END IF;

   RAISE NOTICE 'krs_detail: % baris, % kolom, % FK, % view, % referensi JSON dikonversi',
      jml_krs_detail, (SELECT count(*) FROM _kolom), jml_sebelum, (SELECT count(*) FROM _view), jml_referensi_json;
END
$$;

COMMIT;
