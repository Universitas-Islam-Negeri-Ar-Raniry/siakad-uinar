-- API key bisa dilihat lagi di halaman Administrasi: key disimpan terenkripsi (AES-256-GCM).
-- Kunci enkripsinya ada di KUNCI_ENKRIPSI_API pada layanan administrasi, bukan di database.
-- Key yang dibuat sebelum ini hanya punya hash, jadi tetap tidak bisa dilihat.
-- Jalankan sebagai admin database setelah 20261225_api_integrasi.sql dan sebelum layanan versi ini dipasang.
-- Idempoten: aman dijalankan ulang.

BEGIN;

ALTER TABLE api_kunci ADD COLUMN IF NOT EXISTS kunci_terenkripsi text NULL;

COMMIT;
