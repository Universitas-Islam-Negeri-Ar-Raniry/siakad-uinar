-- Izin mahasiswa_rinci untuk POST /api/v1/mahasiswa/cari (services/integrasi), dipakai aplikasi persuratan.
-- Jalankan sebagai admin database setelah 20261225_api_integrasi.sql dan sebelum layanan versi ini dipasang.
-- Idempoten: aman dijalankan ulang.

BEGIN;

ALTER TABLE api_klien DROP CONSTRAINT IF EXISTS api_klien_izin_check;
ALTER TABLE api_klien ADD CONSTRAINT api_klien_izin_check CHECK (
   cardinality(izin) > 0 AND izin <@ ARRAY['mahasiswa', 'mahasiswa_rinci', 'rekap', 'referensi']::varchar[]
);

COMMIT;
