-- Colourful royal templates (visuals live in application code).
INSERT INTO public.templates (template_key, name, version, supported_sections, is_active)
VALUES
  ('rani-pink', 'Rani Pink Royale', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('emerald-regal', 'Emerald Regal', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('sunset-saffron', 'Sunset Saffron', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('maharaja-maroon', 'Maharaja Maroon', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true)
ON CONFLICT (template_key) DO NOTHING;
