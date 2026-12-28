-- Hubungkan pendaftar ke akun portal PMB. NULL untuk pendaftar yang dibuat admin.
ALTER TABLE pendaftar ADD COLUMN IF NOT EXISTS id_auth_user uuid NULL;

DO $$
BEGIN
   IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'pendaftar_auth_user_fk') THEN
      ALTER TABLE pendaftar
         ADD CONSTRAINT pendaftar_auth_user_fk FOREIGN KEY (id_auth_user) REFERENCES auth_user (id) ON DELETE SET NULL;
   END IF;
END $$;

-- Satu akun hanya boleh punya satu pendaftaran per periode.
CREATE UNIQUE INDEX IF NOT EXISTS pendaftar_auth_user_periode_unique ON pendaftar (id_auth_user, id_periode_pendaftaran);
