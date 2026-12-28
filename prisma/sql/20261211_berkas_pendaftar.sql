-- Berkas syarat pendaftaran yang diunggah pendaftar (mis. syarat jenis Administrasi).
-- Satu baris per syarat per pendaftar. Syarat bertipe `link` hanya mengisi `link_view`.
CREATE TABLE IF NOT EXISTS berkas_pendaftar (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_pendaftar uuid NOT NULL,
   id_syarat_pendaftaran uuid NOT NULL,
   nama_berkas varchar NULL,
   mime_type varchar NULL,
   link_view varchar NOT NULL,
   link_download varchar NULL,
   create_at timestamp(6) NULL DEFAULT now(),
   update_at timestamp(6) NULL,
   user_modified varchar NULL,
   CONSTRAINT berkas_pendaftar_pk PRIMARY KEY (id),
   CONSTRAINT berkas_pendaftar_unique UNIQUE (id_pendaftar, id_syarat_pendaftaran),
   CONSTRAINT berkas_pendaftar_pendaftar_fk FOREIGN KEY (id_pendaftar) REFERENCES pendaftar (id) ON UPDATE RESTRICT,
   CONSTRAINT berkas_pendaftar_syarat_pendaftaran_fk FOREIGN KEY (id_syarat_pendaftaran) REFERENCES syarat_pendaftaran (id) ON UPDATE RESTRICT
);
