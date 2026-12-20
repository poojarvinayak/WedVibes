INSERT INTO public.templates (template_key, name, version, supported_sections, is_active)
VALUES
  ('classic-ivory', 'Classic Ivory', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('midnight-gold', 'Midnight Gold', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('garden-sage', 'Garden Sage', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('royal-peacock', 'Royal Peacock', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('shree-ganesh', 'Shree Ganesh', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true),
  ('mandala-marigold', 'Mandala Marigold', '1.0.0',
   ARRAY['hero', 'couple', 'family', 'events', 'gallery', 'venue', 'countdown', 'rsvp'], true)
ON CONFLICT (template_key) DO NOTHING;
