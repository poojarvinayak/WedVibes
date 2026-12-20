# WedVibe – project context & handoff

Read this first if you are an AI agent (or developer) picking the project up. It records what exists, how it is deployed, the decisions already made, and what is left. Secrets are **not** stored here (see "Secrets").

## What it is
A multi-wedding invitation platform. An admin creates a wedding, fills in couple/events/family/photos/music, picks a template, publishes, and shares `https://<site>/<slug>`. Guests open the animated invitation, see events (map + calendar links), a gallery, and RSVP.

## Stack
- Next.js **16.5.3** (App Router, Cache Components, `proxy.ts` replaces middleware), React 19, Tailwind 4, shadcn/base-ui.
- Supabase (Postgres, Auth, Storage, RLS). Hosting: Vercel.
- **Next 16 differs from older versions.** Read `node_modules/next/dist/docs/` before writing Next code (see `AGENTS.md`). Dynamic data access must be inside `<Suspense>` after `await connection()`.

## Live environment
| Thing | Value |
|---|---|
| Production URL | https://wedvibes-theta.vercel.app |
| Admin login | `/login` (email `poojarvinayak3@gmail.com`; password is a secret, change it after first login) |
| GitHub | https://github.com/poojarvinayak/WedVibes (`main`) |
| Vercel project | `wedvibes`, team `vinayak-48db` (projectId `prj_1kojNyVr6nhEMsyNkf8IElU6vjdU`) |
| Supabase (prod) | project `wedvibe`, ref `zbgdnlkzqqjlcktbxqwq`, region ap-south-1 |

Vercel is **not** git-connected: pushing to GitHub does not deploy. Deploy manually (below) or connect the repo in Vercel > Project > Settings > Git.

## Features
- **Admin** (`/admin`, role-gated via `lib/auth/admin.ts` + RLS): create wedding, couple profile, events (title/time/venue/address/map link), family members, photo/music upload, template + colours/fonts, hide sections, publish/unpublish, RSVP list and totals.
- **Public invitation** (`src/app/[slug]/page.tsx`): intro overlay with "Open invitation" (starts music), hero with template art, countdown, couple section with framed photos, family, gallery carousel (auto-scroll, dots), Celebrations cards (each has "Open in Google Maps" link and "Add to calendar"), "Moments" criss-cross framed photos, RSVP form (name, attend yes/no, guest stepper, message, honeypot), auto-scroll button, falling petals/sparkles, light-sweep and glow animations. Respects `prefers-reduced-motion`.
- No embedded Google map by design: only a link (user decision).
- OG/Twitter preview uses `/[slug]/cover` (redirects to a fresh signed URL).

## Templates
Defined in two places that must stay in sync:
1. DB table `templates` (`template_key`, name) via migrations.
2. `src/lib/templates.ts`: `THEME_PRESETS` (colours/fonts) and `TEMPLATE_STYLES` (hero art, border motif, dark, mantra, petals kind). Theme-specific CSS lives in `src/app/[slug]/invite.css` (`.invite[data-theme="..."]`).

Keys: `classic-ivory` (default), `midnight-gold`, `garden-sage`, `royal-peacock`, `shree-ganesh`, `mandala-marigold`, `rani-pink`, `emerald-regal`, `sunset-saffron`, `maharaja-maroon`.

To add a template: add a migration inserting into `templates`, add entries in both maps in `templates.ts`, add CSS overrides if it needs a custom background, then push the migration to prod and deploy.

## Key files
- `src/app/[slug]/page.tsx` public page (loads with anon client; RLS exposes published weddings only; media via signed URLs).
- `src/app/[slug]/invite.css`, `invite-client.tsx` (intro, music, auto-scroll, `Reveal`), `gallery-carousel.tsx`, `rsvp-form.tsx`, `rsvp-actions.ts`, `countdown.tsx`.
- `src/components/invite/ornaments.tsx` SVG art (Ganesha, PeacockFan, Mandala, Divider, border tiles).
- `src/app/admin/weddings/[id]/*` admin forms and server actions. `media-actions.ts` + `media-form.tsx` implement uploads.
- `src/lib/templates.ts`, `src/lib/template-theme.ts` theme presets.
- `supabase/migrations/*` schema, RLS, storage bucket, RPCs, template seeds. `supabase/tests/access_policies.sql` is the DB test.

## Uploads (important)
Direct-to-storage, because Vercel limits request bodies to about 4.5 MB:
1. `prepareUpload` (server action) validates and returns a signed upload token.
2. Browser uploads with `uploadToSignedUrl` using a `File` re-wrapped with the validated MIME type (Windows labels `.mpeg` as `video/mpeg`, which storage rejects).
3. `finalizeUpload` verifies the object and inserts the `media_assets` row (`is_public = true`).

Limits: photos **25 MB**, audio **15 MB**. Bucket `wedding-media` (private) allows 30 MiB and jpeg/png/webp/mpeg/mp4/ogg audio. MIME/extension aliases and the MP3 signature scan are in `media-actions.ts`. `cover` and `background_audio` replace the previous file.

## Local development
Windows PowerShell 5.1; use `npm.cmd` / `npx.cmd`. Docker Desktop is required for the local DB.
- `npm run db:start` (local API `http://127.0.0.1:54331`, DB container `supabase_db_wedvibe`), `npm run db:reset`, `npm run db:test`.
- `npm run dev -- -p 3100`, `npm run build`, `npm run lint`, `npx tsc --noEmit`.
- Local admin: `admin@wedvibe.local` / `Admin-Local-123!` (local only).
- `db:test` expects exactly 3 objects in the `wedding-media` bucket, so clean test uploads (use the storage API, not SQL).

## Deploy
```
# DB migrations to prod (password in secrets file)
npx.cmd supabase@3.7.0 db push --remote zbgdnlkzqqjlcktbxqwq -p <DB_PASSWORD> --yes
# App to prod
npx.cmd vercel@latest deploy --prod --yes
```
Supabase and Vercel CLIs are already logged in on the author's machine. `vercel env rm` needs human approval; use `vercel env update NAME --environment production --value X --yes`. Required env vars: `NEXT_PUBLIC_SUPABASE_URL`, publishable key, `NEXT_PUBLIC_SITE_URL` (= production URL).
Get service keys: `npx.cmd supabase@3.7.0 projects api-keys --remote=<ref> -o json` (output has a leading text line; parse from the first `[`).

## Cleaning prod test data
Using the service-role REST API: delete storage objects first (`DELETE /storage/v1/object/wedding-media` with `{"prefixes":[...]}` from a JSON file), then delete rows in order: rsvps, media_assets, family_members, wedding_events, wedding_design_settings (`wedding_id`), couple_profiles (`wedding_id`), weddings (use `?col=not.is.null`).

## Secrets (never commit)
Kept outside the repo: `C:\Users\User\.copilot\session-state\677d3797-290e-4355-af1d-e7e6b9830a09\files\` (`prod-db-pass.txt`, `prod-admin-pass.txt`, `prod-env.txt`) and in Vercel env vars. If the machine is unavailable, reset the DB password in the Supabase dashboard and the admin password via Supabase Auth.

## Decisions & user preferences
- User style: "carry on / do it all"; deliver whole phases and verify (typecheck, lint, build, browser test).
- Keep the original simple Ganesha (swing animation was rejected). The peacock fan was accepted.
- Map = link only, shown inside each Celebrations card.
- The reference site was inspiration only; royalty-free realistic video/imagery was explored but dropped (Pexels 403, Pixabay needs API key). Could be revisited with manual downloads or a Pixabay key.
- Avoid writing non-ASCII source through PowerShell; mantras use `\u` escapes. Paths containing `[id]`/`[slug]` need `-LiteralPath`.

## Not done / ideas
- Connect GitHub to Vercel for auto-deploy.
- Supabase Auth: set Site URL to the prod URL, disable public sign-ups, change admin password.
- RSVP rate limiting or CAPTCHA (only a honeypot today).
- Admin account management, archive/delete weddings, per-guest links, saved automated e2e tests.
- Visual review of all 10 templates with real photos; other templates were not re-checked after the latest animation additions.
- Supabase free projects pause after inactivity; upgrade or keep active.
