-- Prodi yang boleh ditangani seorang operator akademik. Idempoten: aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS pengguna_program_studi (
   username text NOT NULL,
   id_program_studi uuid NOT NULL,
   create_at timestamp(6),
   user_modified varchar,
   CONSTRAINT pengguna_program_studi_pk PRIMARY KEY (username, id_program_studi),
   CONSTRAINT pengguna_program_studi_pengguna_fk FOREIGN KEY (username) REFERENCES pengguna (username) ON UPDATE RESTRICT ON DELETE RESTRICT,
   CONSTRAINT pengguna_program_studi_program_studi_fk FOREIGN KEY (id_program_studi) REFERENCES program_studi (id) ON UPDATE RESTRICT ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS pengguna_program_studi_id_program_studi_idx ON pengguna_program_studi (id_program_studi);
