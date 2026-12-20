-- Lets the public (anon) role read storage objects only when they belong to a
-- public media asset of a published wedding, so signed URLs work for visitors.
CREATE OR REPLACE FUNCTION private.is_public_media(object_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.media_assets m
    JOIN public.weddings w ON w.id = m.wedding_id
    WHERE m.storage_path = object_path
      AND m.is_public
      AND w.status = 'published'
  );
$$;

GRANT EXECUTE ON FUNCTION private.is_public_media(text) TO anon, authenticated;

CREATE POLICY wedding_media_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'wedding-media' AND private.is_public_media(name));
