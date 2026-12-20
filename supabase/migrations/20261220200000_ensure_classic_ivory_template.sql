-- The default template was only seeded locally; make sure hosted projects have it.
INSERT INTO public.templates (template_key, name, version, supported_sections, is_active)
VALUES (
  'classic-ivory', 'Classic Ivory', '1.0.0',
  ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true
)
ON CONFLICT (template_key) DO NOTHING;
