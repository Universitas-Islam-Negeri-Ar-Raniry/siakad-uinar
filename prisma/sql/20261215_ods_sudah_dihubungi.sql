-- Penanda peminat ODS sudah dihubungi admin. Idempoten: aman dijalankan ulang.
ALTER TABLE pendaftar ADD COLUMN IF NOT EXISTS sudah_dihubungi iya_tidak NOT NULL DEFAULT 'TIDAK';
