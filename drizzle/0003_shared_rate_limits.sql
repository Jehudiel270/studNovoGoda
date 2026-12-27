CREATE TABLE studio_rate_limits (
  key varchar(64) PRIMARY KEY,
  count integer NOT NULL CHECK (count > 0),
  reset_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX studio_rate_limits_reset_at_idx ON studio_rate_limits(reset_at);
