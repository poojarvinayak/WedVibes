-- RSVPs, an 'rsvp' page section, and two additional reviewed templates.

ALTER TABLE public.wedding_design_settings
  DROP CONSTRAINT wedding_design_settings_hidden_sections_check,
  ADD CONSTRAINT wedding_design_settings_hidden_sections_check
    CHECK (
      hidden_sections <@ ARRAY[
        'hero', 'couple', 'family', 'events', 'gallery', 'venue',
        'countdown', 'rsvp'
      ]::text[]
    );

ALTER TABLE public.templates
  DROP CONSTRAINT templates_supported_sections_check,
  ADD CONSTRAINT templates_supported_sections_check
    CHECK (
      supported_sections <@ ARRAY[
        'hero', 'couple', 'family', 'events', 'gallery', 'venue',
        'countdown', 'rsvp'
      ]::text[]
    );

UPDATE public.templates
SET supported_sections = ARRAY[
  'hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'
]
WHERE template_key = 'classic-ivory';

INSERT INTO public.templates (template_key, name, version, supported_sections, is_active)
VALUES
  ('midnight-gold', 'Midnight Gold', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('garden-sage', 'Garden Sage', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true)
ON CONFLICT (template_key) DO NOTHING;

CREATE TABLE public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id uuid NOT NULL
    REFERENCES public.weddings(id) ON DELETE RESTRICT,
  guest_name text NOT NULL
    CHECK (char_length(btrim(guest_name)) BETWEEN 1 AND 120),
  attending boolean NOT NULL,
  guest_count integer NOT NULL DEFAULT 1
    CHECK (guest_count BETWEEN 1 AND 10),
  message text
    CHECK (message IS NULL OR char_length(message) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX rsvps_wedding_id_created_at_idx
  ON public.rsvps (wedding_id, created_at DESC);

ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps FORCE ROW LEVEL SECURITY;

-- Guests (anon) may only submit a response to a published wedding; they can
-- never read responses back.
REVOKE ALL ON public.rsvps FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.rsvps TO anon;
GRANT SELECT, INSERT, DELETE ON public.rsvps TO authenticated;

CREATE POLICY rsvps_public_insert ON public.rsvps
  FOR INSERT TO anon, authenticated
  WITH CHECK (private.is_published_wedding(wedding_id));

CREATE POLICY rsvps_admin_read ON public.rsvps
  FOR SELECT TO authenticated
  USING (private.is_admin());

CREATE POLICY rsvps_admin_delete ON public.rsvps
  FOR DELETE TO authenticated
  USING (private.is_admin());
