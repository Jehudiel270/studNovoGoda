ALTER TABLE gift_sites
  ADD COLUMN intro_animation varchar(32) NOT NULL DEFAULT 'cinematic-seal'
  CHECK (intro_animation IN ('cinematic-seal', 'fireworks', 'stardust', 'soft-focus', 'snowfall', 'none'));
