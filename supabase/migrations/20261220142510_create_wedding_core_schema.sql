CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key text NOT NULL UNIQUE
    CHECK (template_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  version text NOT NULL CHECK (char_length(btrim(version)) BETWEEN 1 AND 32),
  preview_image_path text,
  supported_sections text[] NOT NULL DEFAULT ARRAY[]::text[]
    CHECK (
      supported_sections <@ ARRAY[
        'hero',
        'couple',
        'family',
        'events',
        'gallery',
        'venue',
        'countdown'
      ]::text[]
    ),
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.weddings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE
    CHECK (
      slug = lower(slug)
      AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      AND slug NOT IN (
        'admin',
        'api',
        'assets',
        'auth',
        'dashboard',
        'favicon',
        'favicon-ico',
        'fonts',
        'health',
        'images',
        'invite',
        'login',
        'logout',
        'manifest',
        'register',
        'robots',
        'settings',
        'signup',
        'sitemap',
        'status',
        'storage',
        'templates'
      )
    ),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  template_id uuid REFERENCES public.templates(id) ON DELETE RESTRICT,
  locale text NOT NULL DEFAULT 'en'
    CHECK (char_length(btrim(locale)) BETWEEN 2 AND 35),
  timezone text NOT NULL DEFAULT 'UTC'
    CHECK (char_length(btrim(timezone)) BETWEEN 1 AND 64),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT published_wedding_has_timestamp
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE INDEX weddings_status_updated_at_idx
  ON public.weddings (status, updated_at DESC);

CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  storage_path text NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('image', 'audio')),
  purpose text NOT NULL
    CHECK (purpose IN ('cover', 'couple', 'gallery', 'family', 'background_audio')),
  content_type text NOT NULL
    CHECK (char_length(btrim(content_type)) BETWEEN 1 AND 127),
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  alt_text text CHECK (alt_text IS NULL OR char_length(alt_text) <= 500),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_storage_path_is_wedding_scoped
    CHECK (storage_path LIKE wedding_id::text || '/%'),
  CONSTRAINT media_wedding_id_id_unique UNIQUE (wedding_id, id),
  CONSTRAINT media_wedding_storage_path_unique UNIQUE (wedding_id, storage_path)
);

CREATE INDEX media_assets_wedding_sort_idx
  ON public.media_assets (wedding_id, sort_order, id);

CREATE TABLE public.couple_profiles (
  wedding_id uuid PRIMARY KEY
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  bride_name text NOT NULL
    CHECK (char_length(btrim(bride_name)) BETWEEN 1 AND 120),
  groom_name text NOT NULL
    CHECK (char_length(btrim(groom_name)) BETWEEN 1 AND 120),
  bride_description text
    CHECK (bride_description IS NULL OR char_length(bride_description) <= 2000),
  groom_description text
    CHECK (groom_description IS NULL OR char_length(groom_description) <= 2000),
  invitation_message text
    CHECK (invitation_message IS NULL OR char_length(invitation_message) <= 5000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  relationship text NOT NULL
    CHECK (char_length(btrim(relationship)) BETWEEN 1 AND 100),
  side text NOT NULL CHECK (side IN ('bride', 'groom')),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  photo_asset_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT family_photo_belongs_to_wedding
    FOREIGN KEY (wedding_id, photo_asset_id)
    REFERENCES public.media_assets(wedding_id, id)
    ON DELETE SET NULL (photo_asset_id)
);

CREATE INDEX family_members_wedding_order_idx
  ON public.family_members (wedding_id, side, sort_order, id);

CREATE TABLE public.wedding_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  event_type text NOT NULL
    CHECK (char_length(btrim(event_type)) BETWEEN 1 AND 50),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description text CHECK (description IS NULL OR char_length(description) <= 2000),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  timezone text NOT NULL DEFAULT 'UTC'
    CHECK (char_length(btrim(timezone)) BETWEEN 1 AND 64),
  venue_name text CHECK (venue_name IS NULL OR char_length(btrim(venue_name)) <= 200),
  venue_address text CHECK (venue_address IS NULL OR char_length(venue_address) <= 1000),
  map_url text CHECK (
    map_url IS NULL OR (
      char_length(map_url) <= 2048
      AND map_url ~* '^https?://[^[:space:]]+$'
    )
  ),
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT event_end_after_start CHECK (ends_at IS NULL OR ends_at > starts_at)
);

CREATE INDEX wedding_events_wedding_order_idx
  ON public.wedding_events (wedding_id, sort_order, starts_at, id);

CREATE TABLE public.wedding_design_settings (
  wedding_id uuid PRIMARY KEY
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  primary_color text NOT NULL DEFAULT '#68454c'
    CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color text NOT NULL DEFAULT '#9b6266'
    CHECK (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  heading_font text NOT NULL DEFAULT 'serif'
    CHECK (heading_font IN ('serif', 'sans')),
  body_font text NOT NULL DEFAULT 'sans'
    CHECK (body_font IN ('serif', 'sans')),
  hidden_sections text[] NOT NULL DEFAULT ARRAY[]::text[]
    CHECK (
      hidden_sections <@ ARRAY[
        'hero',
        'couple',
        'family',
        'events',
        'gallery',
        'venue',
        'countdown'
      ]::text[]
    ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER templates_touch_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER weddings_touch_updated_at
  BEFORE UPDATE ON public.weddings
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER couple_profiles_touch_updated_at
  BEFORE UPDATE ON public.couple_profiles
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER family_members_touch_updated_at
  BEFORE UPDATE ON public.family_members
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER wedding_events_touch_updated_at
  BEFORE UPDATE ON public.wedding_events
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE TRIGGER wedding_design_settings_touch_updated_at
  BEFORE UPDATE ON public.wedding_design_settings
  FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

-- Access remains denied until admin and published-invitation policies are added.
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates FORCE ROW LEVEL SECURITY;

ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings FORCE ROW LEVEL SECURITY;

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets FORCE ROW LEVEL SECURITY;

ALTER TABLE public.couple_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couple_profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members FORCE ROW LEVEL SECURITY;

ALTER TABLE public.wedding_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_events FORCE ROW LEVEL SECURITY;

ALTER TABLE public.wedding_design_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_design_settings FORCE ROW LEVEL SECURITY;

COMMENT ON SCHEMA private IS
  'Internal functions and objects that must not be exposed through the Supabase Data API.';

COMMENT ON TABLE public.weddings IS
  'One independently managed invitation website. Draft, unpublished, and archived records are not public.';

COMMENT ON TABLE public.media_assets IS
  'Media metadata only; binary objects are stored outside PostgreSQL under a wedding-scoped storage path.';

COMMENT ON TABLE public.templates IS
  'Reviewed application templates; this table stores metadata, never uploaded executable template code.';