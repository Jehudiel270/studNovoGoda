CREATE TABLE privacy_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(320) NOT NULL,
  request_type varchar(24) NOT NULL CHECK (request_type IN ('account', 'site', 'content')),
  site_code varchar(32),
  details varchar(1200),
  status varchar(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX privacy_requests_created_at_idx ON privacy_requests(created_at DESC);
