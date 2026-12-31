-- Persetujuan KRS oleh operator. Idempoten: aman dijalankan ulang.

-- Alasan operator saat mengembalikan KRS atau membuka kembali KRS yang sudah disetujui.
ALTER TABLE krs ADD COLUMN IF NOT EXISTS catatan varchar;
