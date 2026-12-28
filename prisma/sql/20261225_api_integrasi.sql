-- API untuk aplikasi internal: aplikasi pemakai, API key, dan catatan akses.
-- Idempoten: aman dijalankan ulang.

BEGIN;

CREATE TABLE IF NOT EXISTS api_klien (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   nama varchar(100) NOT NULL,
   penanggung_jawab varchar(150) NOT NULL,
   izin varchar[] NOT NULL,
   batas_per_menit integer NOT NULL DEFAULT 120,
   aktif iya_tidak NOT NULL DEFAULT 'IYA',
   create_at timestamptz(6) NOT NULL DEFAULT now(),
   update_at timestamptz(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT api_klien_pk PRIMARY KEY (id),
   CONSTRAINT api_klien_nama_unique UNIQUE (nama),
   CONSTRAINT api_klien_izin_check CHECK (
      cardinality(izin) > 0 AND izin <@ ARRAY['mahasiswa', 'rekap', 'referensi']::varchar[]
   ),
   CONSTRAINT api_klien_batas_check CHECK (batas_per_menit BETWEEN 1 AND 6000)
);

-- Key asli tidak pernah disimpan sebagai teks biasa; hash adalah SHA-256 heksadesimal dari key lengkap.
CREATE TABLE IF NOT EXISTS api_kunci (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_klien uuid NOT NULL,
   awalan varchar(8) NOT NULL,
   hash char(64) NOT NULL,
   kedaluwarsa_pada timestamptz(6) NOT NULL,
   dicabut_pada timestamptz(6) NULL,
   terakhir_dipakai timestamptz(6) NULL,
   create_at timestamptz(6) NOT NULL DEFAULT now(),
   user_modified varchar NULL,
   CONSTRAINT api_kunci_pk PRIMARY KEY (id),
   CONSTRAINT api_kunci_awalan_unique UNIQUE (awalan),
   CONSTRAINT api_kunci_api_klien_fk FOREIGN KEY (id_klien)
      REFERENCES api_klien (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE INDEX IF NOT EXISTS api_kunci_id_klien_idx ON api_kunci (id_klien);

CREATE TABLE IF NOT EXISTS api_log_akses (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   waktu timestamptz(6) NOT NULL DEFAULT now(),
   id_klien uuid NULL,
   awalan varchar(8) NULL,
   endpoint varchar(200) NOT NULL,
   kode_respons integer NOT NULL,
   durasi_ms integer NOT NULL,
   ip varchar(45) NOT NULL,
   CONSTRAINT api_log_akses_pk PRIMARY KEY (id),
   CONSTRAINT api_log_akses_api_klien_fk FOREIGN KEY (id_klien)
      REFERENCES api_klien (id) ON DELETE RESTRICT ON UPDATE RESTRICT
);

CREATE INDEX IF NOT EXISTS api_log_akses_waktu_idx ON api_log_akses (waktu);
CREATE INDEX IF NOT EXISTS api_log_akses_id_klien_waktu_idx ON api_log_akses (id_klien, waktu);

COMMIT;
