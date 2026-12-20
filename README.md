# WedVibe

> Handoff for developers and AI agents: see [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md).

WedVibe is a multi-customer wedding invitation website platform. The initial
release is designed around one master administrator creating independent
wedding websites from reusable, data-driven templates.

This repository contains the Phase 1 application foundation and public
marketing shell, plus the Phase 2 Supabase client and environment foundation.
Admin authentication, wedding records, and customer-specific invitation
content have not been implemented yet.

## Prerequisites

- Node.js 20.9 or newer
- npm

## Setup

Install dependencies and start the local development server:

```shell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

On Windows PowerShell, use `npm.cmd` in place of `npm` if the execution policy
blocks the `npm.ps1` script.

## Project commands

```shell
npm run dev       # Start the development server
npm run lint      # Run ESLint
npm run typecheck # Run the strict TypeScript check
npm run build     # Create a production build
npm start         # Serve the production build
```

## Project structure

- `src/app/` — Next.js App Router routes, layouts, and global styles.
- `src/components/marketing/` — Shared components for the public marketing pages.
- `src/components/ui/` — Reusable shadcn/ui components.
- `src/config/` — Application configuration.
- `src/lib/` — Shared utilities.
- `src/lib/supabase/` — Browser/server Supabase clients and public configuration.
- `src/services/` — Typed application and data-access services.
- `src/templates/` — Reusable wedding invitation template components.
- `src/types/` — Shared TypeScript contracts.
- `supabase/migrations/` — Version-controlled database migrations.

The public shell uses design-only template previews. Wedding-specific names,
dates, venue details, images, and invitation copy must come from wedding data,
not hardcoded template content.

## Environment and secrets

Copy `.env.example` to `.env.local` and set the URL and publishable key from a
development Supabase project. `.env.local` is ignored by Git. Use separate
Supabase projects and environment variables for development, staging, and
production; configure staging and production values in their deployment secret
stores. The publishable key is intended for public application code. Never add
a service-role or secret key to a `NEXT_PUBLIC_` variable or expose one to the
browser.

Set `NEXT_PUBLIC_SITE_URL` (for example `https://wedvibe.example`) so share
previews (Open Graph/Twitter) use absolute image URLs; it defaults to
`http://localhost:3000`.

Guests submit RSVPs anonymously (insert-only; responses are readable by admins
only). There is no rate limiting beyond a honeypot field, so add edge or
CAPTCHA protection before a public launch.

The Supabase browser client belongs in Client Components. The server client
uses request cookies and should be used in server contexts that are permitted
to write cookies (such as Server Actions or Route Handlers). Session refresh
middleware/proxy and protected admin routes are part of the authentication
phase.

## Database migrations

The project pins Supabase CLI `3.7.0` and runs it through `npx`; it does not
need a global CLI installation. Docker Desktop must be running for the local
database and storage services.

```shell
npm run db:start
npm run db:status
npm run db:migration:new -- create_initial_schema
npm run db:reset
npm run db:stop
```

Create each schema change as a new SQL file under `supabase/migrations/`.
`db:reset` recreates the **local** database and applies all migrations, so it
deletes local database contents. Review and test migrations locally before
linking a development project and applying them remotely. Keep development,
staging, and production projects separate; never run destructive local reset
commands against a hosted project.

The local Supabase URL and publishable key are shown by `npm run db:status`
after the stack starts. Copy only those public values to `.env.local` as
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never
copy the local service-role key into the Next.js environment.

The initial schema migration creates template metadata, wedding records,
couple profiles, family members, events, media metadata, and per-wedding design
settings. Wedding-owned records reference their wedding; storage paths are
wedding-scoped; templates contain metadata rather than executable code. Row
Level Security is enabled on every table. A second migration adds policies:
anonymous users can read only published weddings (and their child records) and
active templates; all writes require an authenticated user whose
`app_metadata.role` is `admin` (set it server-side, never from user metadata).
It also creates the private `wedding-media` storage bucket (admin-only access;
serve files via signed URLs). `supabase/seed.sql` seeds one starter template on
`db:reset`.

Seed data lives in `supabase/seed.sql`; `npm run db:test` runs
`supabase/tests/access_policies.sql` against the running local database (it
rolls back and leaves no data) to verify the access policies.

## Deployment (Vercel + hosted Supabase)

1. **Supabase project:** create a hosted project, then link and push the
   migrations (this never runs `db:reset`):
   `npx supabase@3.7.0 login`, `npx supabase@3.7.0 link --project-ref <ref>`,
   `npx supabase@3.7.0 db push`. The migrations create the templates and the
   `wedding-media` bucket; `seed.sql` is local-only.
2. **First admin:** in Authentication → Users, create the admin user, then set
   `app_metadata` to `{"role":"admin"}` (SQL editor:
   `update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = '<email>'`).
   Disable public sign-ups in Authentication settings.
3. **Vercel environment variables** (Production): `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (the final
   https domain). Never add a service-role key.
4. **Auth URLs:** in Supabase Authentication → URL configuration, set the Site
   URL to the production domain.
5. Import the Git repository in Vercel (framework: Next.js, build
   `npm run build`) and attach the domain.

## UI stack

The application uses Next.js App Router, React, strict TypeScript, Tailwind
CSS, shadcn/ui, and Lucide icons. The `@/*` import alias points to `src/*`.
