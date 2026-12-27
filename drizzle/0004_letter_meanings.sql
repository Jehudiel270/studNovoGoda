ALTER TABLE admin_users
  ADD COLUMN letter_meanings jsonb NOT NULL DEFAULT '{}'::jsonb;
