-- Pengajuan proposal tugas akhir oleh mahasiswa. Idempoten: aman dijalankan ulang.

ALTER TYPE status_proposal_tugas_akhir ADD VALUE IF NOT EXISTS 'DIAJUKAN';

-- Kosong berarti pengajuan untuk prodi dan periode itu belum dibuka.
ALTER TABLE aturan_proposal ADD COLUMN IF NOT EXISTS minimal_sks_lulus numeric(3, 0);

-- Alasan operator saat meminta revisi atau menolak.
ALTER TABLE proposal_tugas_akhir ADD COLUMN IF NOT EXISTS catatan varchar;
