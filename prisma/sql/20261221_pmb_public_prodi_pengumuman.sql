ALTER TABLE informasi_program_studi
  ADD COLUMN IF NOT EXISTS prospek_karier TEXT;

CREATE TABLE IF NOT EXISTS pmb_pengumuman (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul VARCHAR NOT NULL,
  ringkasan TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal_terbit DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAF',
  create_at TIMESTAMP(6) NOT NULL DEFAULT now(),
  update_at TIMESTAMP(6) NOT NULL DEFAULT now(),
  CONSTRAINT pmb_pengumuman_status_check CHECK (status IN ('DRAF', 'TERBIT'))
);

CREATE INDEX IF NOT EXISTS pmb_pengumuman_status_idx ON pmb_pengumuman(status);
CREATE INDEX IF NOT EXISTS pmb_pengumuman_tanggal_terbit_idx ON pmb_pengumuman(tanggal_terbit);
