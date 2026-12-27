ALTER TABLE admin_invitations
  ADD COLUMN invitee_email varchar(320),
  ADD COLUMN temporary_password_hash text;
