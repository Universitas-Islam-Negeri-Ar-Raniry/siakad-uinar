-- Antrean email lifecycle PMB. Jalankan sebelum menjalankan service PMB versi ini.
CREATE TABLE IF NOT EXISTS pmb_email_outbox (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   event_key VARCHAR NOT NULL UNIQUE,
   event_type VARCHAR NOT NULL,
   payload JSONB NOT NULL,
   available_at TIMESTAMPTZ NOT NULL DEFAULT now(),
   attempts INTEGER NOT NULL DEFAULT 0,
   locked_until TIMESTAMPTZ,
   sent_at TIMESTAMPTZ,
   failed_at TIMESTAMPTZ,
   last_error TEXT,
   created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pmb_email_outbox_pending_idx
   ON pmb_email_outbox (available_at, created_at)
   WHERE sent_at IS NULL AND failed_at IS NULL;
