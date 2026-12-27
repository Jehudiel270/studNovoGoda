CREATE TYPE admin_role AS ENUM ('super_admin', 'creator');
CREATE TYPE gift_site_status AS ENUM ('draft', 'published', 'suspended');
CREATE TYPE recipient_gender AS ENUM ('female', 'male', 'nonbinary', 'unspecified');
CREATE TYPE media_kind AS ENUM ('image', 'audio');
CREATE TYPE reply_status AS ENUM ('pending', 'approved', 'hidden');

CREATE TABLE admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(320) NOT NULL UNIQUE,
  display_name varchar(120) NOT NULL,
  password_hash text NOT NULL,
  role admin_role NOT NULL DEFAULT 'creator',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gift_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(32) NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9-]{6,32}$'),
  owner_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  recipient_name varchar(120) NOT NULL,
  display_name varchar(160) NOT NULL,
  recipient_gender recipient_gender NOT NULL DEFAULT 'unspecified',
  relationship varchar(40) NOT NULL,
  language varchar(12) NOT NULL DEFAULT 'fr',
  tone varchar(40) NOT NULL DEFAULT 'warm',
  formality varchar(24) NOT NULL DEFAULT 'informal',
  timezone varchar(64) NOT NULL DEFAULT 'Europe/Paris',
  theme varchar(48) NOT NULL DEFAULT 'night-gold',
  typography varchar(64) NOT NULL DEFAULT 'dm-serif-dm-sans',
  password_hash text,
  status gift_site_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX gift_sites_owner_status_idx ON gift_sites(owner_id, status);

CREATE TABLE site_creator_access (
  site_id uuid NOT NULL REFERENCES gift_sites(id) ON DELETE CASCADE,
  creator_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  can_edit boolean NOT NULL DEFAULT false,
  can_publish boolean NOT NULL DEFAULT false,
  can_manage_media boolean NOT NULL DEFAULT false,
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (site_id, creator_id)
);

CREATE TABLE admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash varchar(128) NOT NULL UNIQUE,
  role admin_role NOT NULL DEFAULT 'creator' CHECK (role = 'creator'),
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_by uuid NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gift_site_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES gift_sites(id) ON DELETE CASCADE,
  slug varchar(48) NOT NULL,
  kind varchar(48) NOT NULL,
  title varchar(160) NOT NULL,
  position integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT gift_site_sections_site_slug_unique UNIQUE (site_id, slug)
);

CREATE INDEX gift_site_sections_order_idx ON gift_site_sections(site_id, position);

CREATE TABLE gift_site_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES gift_sites(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  kind media_kind NOT NULL,
  cloudinary_asset_id varchar(128) NOT NULL UNIQUE,
  public_id varchar(512) NOT NULL UNIQUE,
  secure_url text NOT NULL,
  resource_type varchar(16) NOT NULL CHECK (resource_type IN ('image', 'video')),
  format varchar(20) NOT NULL,
  bytes integer NOT NULL CHECK (bytes > 0),
  duration_seconds numeric(9, 3),
  width integer,
  height integer,
  alt_text varchar(300),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gift_site_music (
  site_id uuid PRIMARY KEY REFERENCES gift_sites(id) ON DELETE CASCADE,
  media_id uuid NOT NULL UNIQUE REFERENCES gift_site_media(id) ON DELETE RESTRICT,
  enabled boolean NOT NULL DEFAULT true,
  volume numeric(3, 2) NOT NULL DEFAULT 0.6 CHECK (volume >= 0 AND volume <= 1),
  start_on_open boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gift_site_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES gift_sites(id) ON DELETE CASCADE,
  sender_name varchar(120) NOT NULL,
  message varchar(1200) NOT NULL,
  status reply_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz
);

CREATE INDEX gift_site_replies_site_created_idx ON gift_site_replies(site_id, created_at DESC);

CREATE TABLE gift_site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES gift_sites(id) ON DELETE CASCADE,
  section_slug varchar(48),
  visited_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX gift_site_visits_site_time_idx ON gift_site_visits(site_id, visited_at DESC);
