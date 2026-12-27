ALTER TABLE admin_users
  ADD COLUMN can_create_sites boolean NOT NULL DEFAULT true;

CREATE TABLE studio_settings (
  key varchar(64) PRIMARY KEY,
  value jsonb NOT NULL,
  updated_by uuid NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  updated_at timestamptz NOT NULL DEFAULT now()
);
