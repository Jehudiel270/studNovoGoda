ALTER TABLE gift_sites
  DROP CONSTRAINT gift_sites_intro_animation_check;

ALTER TABLE gift_sites
  ADD CONSTRAINT gift_sites_intro_animation_check
  CHECK (intro_animation IN (
    'cinematic-seal',
    'fireworks',
    'stardust',
    'soft-focus',
    'snowfall',
    'crt-reveal',
    'paper-unfold',
    'aurora-wave',
    'petal-bloom',
    'heart-orbit',
    'none'
  ));
