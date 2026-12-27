ALTER TABLE admin_users
  ADD COLUMN can_create_permanent_sites boolean NOT NULL DEFAULT false;

ALTER TABLE gift_sites
  ADD COLUMN retention_expires_at timestamptz;

UPDATE gift_sites
SET retention_expires_at = now() + interval '30 days'
WHERE retention_expires_at IS NULL;

CREATE INDEX gift_sites_retention_expires_at_idx
  ON gift_sites(retention_expires_at);
