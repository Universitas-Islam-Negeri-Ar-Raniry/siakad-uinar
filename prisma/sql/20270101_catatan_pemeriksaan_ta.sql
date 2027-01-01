-- Alasan pemeriksa saat menolak syarat ujian atau konsultasi bimbingan tugas akhir. Idempoten: aman dijalankan ulang.

ALTER TABLE lampiran_syarat_ujian_ta ADD COLUMN IF NOT EXISTS catatan varchar;
ALTER TABLE konsultasi_bimbingan_ta ADD COLUMN IF NOT EXISTS catatan varchar;
