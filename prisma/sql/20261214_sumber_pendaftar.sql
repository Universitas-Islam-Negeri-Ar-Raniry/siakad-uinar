-- Asal pembuatan pendaftar (portal, admin, impor). Idempoten: aman dijalankan ulang.

DO $$
BEGIN
   CREATE TYPE sumber_pendaftar AS ENUM ('PORTAL', 'ADMIN', 'IMPORT', 'LAINNYA');
EXCEPTION
   WHEN duplicate_object THEN NULL;
END
$$;

ALTER TABLE pendaftar ADD COLUMN IF NOT EXISTS sumber sumber_pendaftar NOT NULL DEFAULT 'LAINNYA';

UPDATE pendaftar
SET sumber = CASE WHEN id_auth_user IS NOT NULL THEN 'PORTAL'::sumber_pendaftar ELSE 'ADMIN'::sumber_pendaftar END
WHERE sumber = 'LAINNYA';
