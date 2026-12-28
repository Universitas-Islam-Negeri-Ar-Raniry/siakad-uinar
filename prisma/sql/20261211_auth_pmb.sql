-- Akun calon mahasiswa PMB (Better Auth). Terpisah dari Keycloak yang dipakai staf.
-- Nama kolom snake_case dipetakan ke field Better Auth di service/pmb/auth/better-auth.ts.

CREATE TABLE IF NOT EXISTS auth_user (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   name varchar NOT NULL,
   email varchar NOT NULL,
   email_verified boolean NOT NULL DEFAULT false,
   image varchar NULL,
   create_at timestamp(6) NOT NULL DEFAULT now(),
   update_at timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT auth_user_pk PRIMARY KEY (id),
   CONSTRAINT auth_user_email_unique UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS auth_session (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_auth_user uuid NOT NULL,
   token varchar NOT NULL,
   expires_at timestamp(6) NOT NULL,
   ip_address varchar NULL,
   user_agent varchar NULL,
   create_at timestamp(6) NOT NULL DEFAULT now(),
   update_at timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT auth_session_pk PRIMARY KEY (id),
   CONSTRAINT auth_session_token_unique UNIQUE (token),
   CONSTRAINT auth_session_auth_user_fk FOREIGN KEY (id_auth_user) REFERENCES auth_user (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS auth_session_id_auth_user_idx ON auth_session (id_auth_user);

CREATE TABLE IF NOT EXISTS auth_account (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   id_auth_user uuid NOT NULL,
   account_id varchar NOT NULL,
   provider_id varchar NOT NULL,
   access_token text NULL,
   refresh_token text NULL,
   id_token text NULL,
   access_token_expires_at timestamp(6) NULL,
   refresh_token_expires_at timestamp(6) NULL,
   scope varchar NULL,
   password varchar NULL,
   create_at timestamp(6) NOT NULL DEFAULT now(),
   update_at timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT auth_account_pk PRIMARY KEY (id),
   CONSTRAINT auth_account_auth_user_fk FOREIGN KEY (id_auth_user) REFERENCES auth_user (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS auth_account_id_auth_user_idx ON auth_account (id_auth_user);

CREATE TABLE IF NOT EXISTS auth_verification (
   id uuid NOT NULL DEFAULT gen_random_uuid(),
   identifier varchar NOT NULL,
   value text NOT NULL,
   expires_at timestamp(6) NOT NULL,
   create_at timestamp(6) NOT NULL DEFAULT now(),
   update_at timestamp(6) NOT NULL DEFAULT now(),
   CONSTRAINT auth_verification_pk PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS auth_verification_identifier_idx ON auth_verification (identifier);
