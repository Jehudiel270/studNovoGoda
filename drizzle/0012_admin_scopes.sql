ALTER TYPE admin_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS admin_scopes jsonb NOT NULL DEFAULT '[]'::jsonb;
