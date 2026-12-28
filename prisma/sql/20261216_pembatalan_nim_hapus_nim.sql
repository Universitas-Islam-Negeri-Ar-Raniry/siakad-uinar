-- Pembatalan NIM kini mengosongkan daftar_ulang_pendaftar.nim. NIM yang dibatalkan hanya tersimpan di
-- pembatalan_nim_pendaftar.nim (unik), dan penomoran ikut membaca tabel itu agar nomornya tetap hangus.
-- Idempoten: aman dijalankan ulang.

ALTER TABLE pembatalan_nim_pendaftar DROP CONSTRAINT IF EXISTS pembatalan_nim_pendaftar_nim_fk;

-- Sebelumnya lunas ⇔ NIM. Pendaftar yang NIM-nya dibatalkan tetap lunas (catatan pembayarannya disimpan) tetapi tanpa
-- NIM, jadi aturannya dilonggarkan menjadi: NIM hanya boleh ada bila sudah lunas.
ALTER TABLE daftar_ulang_pendaftar DROP CONSTRAINT IF EXISTS daftar_ulang_pendaftar_nim_check;
ALTER TABLE daftar_ulang_pendaftar ADD CONSTRAINT daftar_ulang_pendaftar_nim_check CHECK (nim IS NULL OR lunas_pada IS NOT NULL);

-- Pembatalan yang tercatat sebelum perubahan ini masih menyimpan NIM di daftar ulang.
UPDATE daftar_ulang_pendaftar d
   SET nim = NULL, update_at = now()
  FROM pembatalan_nim_pendaftar b
 WHERE b.id_pendaftar = d.id_pendaftar
   AND d.nim IS NOT NULL;
