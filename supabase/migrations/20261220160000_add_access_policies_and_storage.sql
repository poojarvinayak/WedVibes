-- Admin is identified by the server-controlled app_metadata.role claim.
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = pg_catalog
AS $$
  SELECT coalesce((SELECT auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin';
$$;

CREATE OR REPLACE FUNCTION private.is_published_wedding(target_wedding_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.weddings w
    WHERE w.id = target_wedding_id AND w.status = 'published'
  );
$$;

GRANT USAGE ON SCHEMA private TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_published_wedding(uuid) TO anon, authenticated;

GRANT SELECT ON
  public.templates, public.weddings, public.media_assets, public.couple_profiles,
  public.family_members, public.wedding_events, public.wedding_design_settings
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.templates, public.weddings, public.media_assets, public.couple_profiles,
  public.family_members, public.wedding_events, public.wedding_design_settings
TO authenticated;

-- Templates: public may see active templates.
CREATE POLICY templates_public_read ON public.templates
  FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY templates_admin_all ON public.templates
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- Weddings: public may see published ones only.
CREATE POLICY weddings_public_read ON public.weddings
  FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY weddings_admin_all ON public.weddings
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- Child tables: public read follows the parent wedding's published state.
CREATE POLICY couple_profiles_public_read ON public.couple_profiles
  FOR SELECT TO anon, authenticated
  USING (private.is_published_wedding(wedding_id));
CREATE POLICY couple_profiles_admin_all ON public.couple_profiles
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY family_members_public_read ON public.family_members
  FOR SELECT TO anon, authenticated
  USING (private.is_published_wedding(wedding_id));
CREATE POLICY family_members_admin_all ON public.family_members
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY wedding_events_public_read ON public.wedding_events
  FOR SELECT TO anon, authenticated
  USING (private.is_published_wedding(wedding_id));
CREATE POLICY wedding_events_admin_all ON public.wedding_events
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY wedding_design_settings_public_read ON public.wedding_design_settings
  FOR SELECT TO anon, authenticated
  USING (private.is_published_wedding(wedding_id));
CREATE POLICY wedding_design_settings_admin_all ON public.wedding_design_settings
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY media_assets_public_read ON public.media_assets
  FOR SELECT TO anon, authenticated
  USING (is_public AND private.is_published_wedding(wedding_id));
CREATE POLICY media_assets_admin_all ON public.media_assets
  FOR ALL TO authenticated
  USING (private.is_admin()) WITH CHECK (private.is_admin());

-- Private bucket; objects live under <wedding_id>/... and are served via signed URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-media',
  'wedding-media',
  false,
  20971520,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/ogg']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY wedding_media_admin_all ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'wedding-media' AND private.is_admin())
  WITH CHECK (bucket_id = 'wedding-media' AND private.is_admin());
