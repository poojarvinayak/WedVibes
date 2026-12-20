-- Access policy tests. Run against the local database; everything rolls back.
--   Get-Content supabase\tests\access_policies.sql | docker exec -i supabase_db_wedvibe psql -U postgres -v ON_ERROR_STOP=1
BEGIN;

INSERT INTO public.weddings (id, slug, status, published_at) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'test-published', 'published', now()),
  ('00000000-0000-0000-0000-0000000000a2', 'test-draft', 'draft', NULL);

INSERT INTO public.couple_profiles (wedding_id, bride_name, groom_name) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'A', 'B'),
  ('00000000-0000-0000-0000-0000000000a2', 'C', 'D');

INSERT INTO public.media_assets
  (wedding_id, storage_path, media_type, purpose, content_type, size_bytes, is_public)
VALUES
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1/pub.png', 'image', 'cover', 'image/png', 1, true),
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1/private.png', 'image', 'gallery', 'image/png', 1, false),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a2/draft.png', 'image', 'cover', 'image/png', 1, true);

INSERT INTO storage.objects (bucket_id, name) VALUES
  ('wedding-media', '00000000-0000-0000-0000-0000000000a1/pub.png'),
  ('wedding-media', '00000000-0000-0000-0000-0000000000a1/private.png'),
  ('wedding-media', '00000000-0000-0000-0000-0000000000a2/draft.png');

SET LOCAL ROLE anon;

DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.weddings WHERE slug LIKE 'test-%') = 1,
    'anon must see only the published wedding';
  ASSERT (SELECT count(*) FROM public.couple_profiles) = 1,
    'anon must not see draft couple profiles';
  ASSERT (SELECT count(*) FROM public.media_assets) = 1,
    'anon must see only public media of published weddings';
  ASSERT (SELECT count(*) FROM storage.objects WHERE bucket_id = 'wedding-media') = 1,
    'anon must read only public objects of published weddings';
END $$;

DO $$
BEGIN
  BEGIN
    INSERT INTO public.weddings (slug) VALUES ('test-hack');
    RAISE EXCEPTION 'anon insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

RESET ROLE;
SET LOCAL ROLE anon;

DO $$
BEGIN
  INSERT INTO public.rsvps (wedding_id, guest_name, attending)
  VALUES ('00000000-0000-0000-0000-0000000000a1', 'Guest', true);

  BEGIN
    INSERT INTO public.rsvps (wedding_id, guest_name, attending)
    VALUES ('00000000-0000-0000-0000-0000000000a2', 'Guest', true);
    RAISE EXCEPTION 'anon rsvp to a draft unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    PERFORM count(*) FROM public.rsvps;
    RAISE EXCEPTION 'anon rsvp read unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"role":"authenticated","app_metadata":{"role":"user"}}', true);

DO $$
BEGIN
  BEGIN
    INSERT INTO public.weddings (slug) VALUES ('test-non-admin');
    RAISE EXCEPTION 'non-admin insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  ASSERT (SELECT count(*) FROM public.weddings WHERE slug LIKE 'test-%') = 1,
    'non-admin must not see drafts';
  ASSERT (SELECT count(*) FROM public.rsvps) = 0,
    'non-admin must not read rsvps';
END $$;

SELECT set_config('request.jwt.claims', '{"role":"authenticated","app_metadata":{"role":"admin"}}', true);

DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.weddings WHERE slug LIKE 'test-%') = 2,
    'admin must see drafts';
  ASSERT (SELECT count(*) FROM storage.objects WHERE bucket_id = 'wedding-media') = 3,
    'admin must read all media objects';
  ASSERT (SELECT count(*) FROM public.rsvps) = 1,
    'admin must read rsvps';
END $$;

SELECT 'access policies: OK' AS result;
ROLLBACK;
