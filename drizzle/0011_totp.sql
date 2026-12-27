ALTER TABLE admin_users
  ADD COLUMN IF NOT EXISTS totp_secret text,
  ADD COLUMN IF NOT EXISTS totp_pending text,
  ADD COLUMN IF NOT EXISTS totp_pending_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS totp_step integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS totp_recovery jsonb NOT NULL DEFAULT '[]'::jsonb;
