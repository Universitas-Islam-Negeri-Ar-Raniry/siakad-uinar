-- Ubah id_rencana_evaluasi di dalam JSON krs_detail.nilai_detail dari angka (id serial lama) ke uuid,
-- mengikuti 20261218_rencana_evaluasi_id_uuid.sql. Kolom JSON tidak punya FK, jadi tidak ikut dikonversi di sana.
-- Elemen lain (bobot, nilai, id_krs_detail, id_unsur_nilai) dan urutannya dipertahankan.
-- Butuh migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql; id yang tidak ada di pemetaan membatalkan transaksi.
-- Idempoten: hanya elemen yang id_rencana_evaluasi-nya masih angka yang diubah.

BEGIN;

UPDATE krs_detail kd
SET nilai_detail = (
   SELECT json_agg(
             CASE
                WHEN json_typeof(e.v -> 'id_rencana_evaluasi') = 'number' THEN
                   (e.v::jsonb || jsonb_build_object(
                      'id_rencana_evaluasi',
                      migrasi_uuid.uuid_of('rencana_evaluasi', (e.v ->> 'id_rencana_evaluasi')::bigint)
                   ))::json
                ELSE e.v
             END
             ORDER BY e.ord
          )
   FROM json_array_elements(kd.nilai_detail) WITH ORDINALITY AS e(v, ord)
)
WHERE json_typeof(kd.nilai_detail) = 'array'
  AND EXISTS (
     SELECT 1
     FROM json_array_elements(kd.nilai_detail) x
     WHERE json_typeof(x -> 'id_rencana_evaluasi') = 'number'
  );

COMMIT;
