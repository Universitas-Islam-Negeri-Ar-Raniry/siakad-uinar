-- API key tanpa batas waktu: kedaluwarsa_pada kosong berarti key berlaku sampai dicabut.
-- Jalankan sebagai admin database setelah 20261225_api_integrasi.sql dan sebelum layanan versi ini dipasang.
-- Idempoten: aman dijalankan ulang.

ALTER TABLE api_kunci ALTER COLUMN kedaluwarsa_pada DROP NOT NULL;
