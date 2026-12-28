-- Ubah id_unsur_nilai di dalam JSON krs_detail.nilai_detail dari angka (id serial lama) ke uuid,
-- mengikuti 20261218_unsur_nilai_id_uuid.sql. Kolom JSON tidak punya FK, jadi tidak ikut dikonversi di sana.
-- Elemen lain (bobot, nilai, id_krs_detail, id_rencana_evaluasi) dan urutannya dipertahankan.
-- Butuh migrasi_uuid.uuid_of dari 20261218_akreditasi_id_uuid.sql; id yang tidak ada di pemetaan membatalkan transaksi.
-- Idempoten: hanya elemen yang id_unsur_nilai-nya masih angka yang diubah.

BEGIN;

UPDATE krs_detail kd
SET nilai_detail = (
   SELECT json_agg(
             CASE
                WHEN json_typeof(e.v -> 'id_unsur_nilai') = 'number' THEN
                   (e.v::jsonb || jsonb_build_object(
                      'id_unsur_nilai',
                      migrasi_uuid.uuid_of('unsur_nilai', (e.v ->> 'id_unsur_nilai')::bigint)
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
     WHERE json_typeof(x -> 'id_unsur_nilai') = 'number'
  );

COMMIT;
