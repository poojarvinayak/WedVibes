-- Creates a draft wedding with its couple profile and design settings atomically.
-- SECURITY INVOKER: row-level security still restricts this to admins.
CREATE OR REPLACE FUNCTION public.create_wedding_draft(
  p_slug text,
  p_template_id uuid,
  p_bride_name text,
  p_groom_name text
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
  new_id uuid;
BEGIN
  INSERT INTO public.weddings (slug, template_id)
  VALUES (p_slug, p_template_id)
  RETURNING id INTO new_id;

  INSERT INTO public.couple_profiles (wedding_id, bride_name, groom_name)
  VALUES (new_id, p_bride_name, p_groom_name);

  INSERT INTO public.wedding_design_settings (wedding_id)
  VALUES (new_id);

  RETURN new_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_wedding_draft(text, uuid, text, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_wedding_draft(text, uuid, text, text)
  TO authenticated;
