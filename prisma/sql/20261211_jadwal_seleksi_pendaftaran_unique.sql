-- Satu tahapan seleksi hanya boleh punya satu jadwal per periode pendaftaran.
-- Menutup celah dua request bersamaan yang lolos validasi aplikasi.
--
-- Constraint gagal dibuat bila masih ada data ganda. Cek dulu dengan:
--   SELECT id_periode_pendaftaran, id_seleksi_pendaftaran, count(*)
--   FROM jadwal_seleksi_pendaftaran
--   GROUP BY 1, 2
--   HAVING count(*) > 1;
DO $$
BEGIN
   IF NOT EXISTS (
      SELECT 1 FROM pg_constraint WHERE conname = 'jadwal_seleksi_pendaftaran_unique'
   ) THEN
      ALTER TABLE jadwal_seleksi_pendaftaran
         ADD CONSTRAINT jadwal_seleksi_pendaftaran_unique UNIQUE (id_periode_pendaftaran, id_seleksi_pendaftaran);
   END IF;
END $$;
