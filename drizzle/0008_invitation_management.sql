ALTER TABLE admin_invitations
  ADD COLUMN invitee_name varchar(120),
  ADD COLUMN accepted_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  ADD COLUMN revoked_at timestamptz;

CREATE INDEX admin_invitations_created_at_idx ON admin_invitations(created_at DESC);
