-- Status pembayaran formulir pendaftar. Idempoten: aman dijalankan ulang.
-- Default TIDAK: sampai integrasi aplikasi invoice tim ada, admin menandai lunas secara manual.

ALTER TABLE pendaftar ADD COLUMN IF NOT EXISTS status_bayar_formulir iya_tidak NOT NULL DEFAULT 'TIDAK';
