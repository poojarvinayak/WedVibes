import "./invite.css";
import { Suspense } from "react";
import { Countdown } from "./countdown";
import { RsvpForm } from "./rsvp-form";
import { GalleryCarousel } from "./gallery-carousel";
import { InviteShell, Reveal } from "./invite-client";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { formatEventTime } from "@/lib/format";
import { DEFAULT_TEMPLATE, TEMPLATE_STYLES } from "@/lib/templates";
import {
  Divider,
  Ganesha,
  Mandala,
  PeacockFan,
  borderTile,
} from "@/components/invite/ornaments";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Anonymous client: row-level security exposes published weddings only.
async function loadWedding(slug: string) {
  if (!SLUG.test(slug)) return null;

  await connection();
  const { url, publishableKey } = getSupabaseConfig();
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false },
  });

  const { data } = await supabase
    .from("weddings")
    .select(
      "id, slug, template_id, templates(template_key), couple_profiles(bride_name, groom_name, bride_description, groom_description, invitation_message), wedding_events(id, title, description, starts_at, timezone, venue_name, venue_address, map_url, sort_order), family_members(id, name, relationship, side, sort_order), wedding_design_settings(primary_color, accent_color, heading_font, body_font, hidden_sections), media_assets(id, storage_path, purpose, alt_text, sort_order)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;

  const paths = data.media_assets.map((m) => m.storage_path);
  const { data: signed } = paths.length
    ? await supabase.storage.from("wedding-media").createSignedUrls(paths, 3600)
    : { data: [] };
  const urlByPath = new Map(
    (signed ?? []).map((s) => [s.path, s.signedUrl] as const),
  );
  const media = data.media_assets
    .map((m) => ({ ...m, url: urlByPath.get(m.storage_path) }))
    .filter((m): m is typeof m & { url: string } => Boolean(m.url))
    .sort((a, b) => a.sort_order - b.sort_order);

  return { ...data, media };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await loadWedding(slug);
  const couple = Array.isArray(wedding?.couple_profiles)
    ? wedding.couple_profiles[0]
    : wedding?.couple_profiles;

  const message = couple?.invitation_message?.slice(0, 200);
  const hasCover = wedding?.media.some((m) => m.purpose === "cover");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!couple) {
    return { title: "Wedding invitation", robots: { index: false } };
  }

  const title = `${couple.bride_name} & ${couple.groom_name} — Wedding invitation`;
  const description = message || "You are invited to our wedding.";
  // The cover route redirects to a fresh signed URL, so previews never expire.
  const images = hasCover ? [`/${slug}/cover`] : undefined;

  return {
    metadataBase: new URL(site),
    title,
    description,
    openGraph: { title, description, type: "website", images },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images,
    },
  };
}

function one<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

// Google Calendar template link; events default to a 3 hour slot.
function calendarUrl(e: {
  title: string;
  starts_at: string;
  venue_name: string | null;
  venue_address: string | null;
  description: string | null;
}) {
  const fmt = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = Date.parse(e.starts_at);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${fmt(start)}/${fmt(start + 3 * 3600_000)}`,
    details: e.description ?? "",
    location: [e.venue_name, e.venue_address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function PhotoFrame({ url, alt, tilt }: { url: string; alt: string; tilt: number }) {
  return (
    <figure className="inv-photo" style={{ "--tilt": `${tilt}deg` } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} loading="lazy" />
      <i />
      <i />
      <i />
      <i />
    </figure>
  );
}

async function Invitation({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wedding = await loadWedding(slug);
  const couple = one(wedding?.couple_profiles);
  if (!wedding || !couple) notFound();

  const events = [...wedding.wedding_events].sort(
    (a, b) =>
      a.sort_order - b.sort_order || a.starts_at.localeCompare(b.starts_at),
  );

  const familyBySide = (["bride", "groom"] as const).map((side) => ({
    side,
    members: wedding.family_members
      .filter((m) => m.side === side)
      .sort(
        (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
      ),
  }));
  const hasFamily = wedding.family_members.length > 0;

  const design = one(wedding.wedding_design_settings);
  const hidden = design?.hidden_sections ?? [];
  const show = (section: string) => !hidden.includes(section);
  const primary = design?.primary_color ?? "#68454c";
  const accent = design?.accent_color ?? "#9b6266";
  const templateKey = one(wedding.templates)?.template_key ?? DEFAULT_TEMPLATE;
  const style = TEMPLATE_STYLES[templateKey] ?? TEMPLATE_STYLES[DEFAULT_TEMPLATE];
  const headingFont = design?.heading_font === "sans" ? "font-sans-body" : "font-display";

  const cover = wedding.media.find((m) => m.purpose === "cover");
  const gallery = wedding.media.filter((m) => m.purpose === "gallery");
  const music = wedding.media.find((m) => m.purpose === "background_audio");
  // First photos are framed beside the couple; the next pair criss-crosses before the RSVP.
  const framed = show("gallery") ? gallery.slice(0, 2) : [];
  const moments = gallery.slice(2, 4);
  const firstEvent = events[0];

  const art = { primary, accent };
  const Art =
    style.hero === "ganesha" ? Ganesha : style.hero === "peacock" ? PeacockFan : Mandala;

  const names = (
    <h1 className={`inv-names inv-script inv-shimmer`}>
      {couple.bride_name} <span className="inv-amp">&amp;</span> {couple.groom_name}
    </h1>
  );

  const section = "inv-section space-y-6";
  const h2 = `text-3xl text-(--inv-head) ${headingFont}`;
  const muted = "text-(--inv-muted)";

  return (
    <div
      className="invite"
      data-theme={templateKey}
      data-dark={Boolean(style.dark)}
      style={
        {
          "--inv-primary": primary,
          "--inv-accent": accent,
          "--inv-tile": borderTile(style.border, primary, accent),
        } as React.CSSProperties
      }
    >
      <div className="inv-frame" aria-hidden>
        <i />
        <i />
      </div>
      {style.petals && (
        <div className="inv-petals" data-kind={style.petals} aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
      )}

      <InviteShell
        musicUrl={music?.url}
        heading={
          <>
            {style.mantra && <p className="inv-deva text-xl text-(--inv-accent)">{style.mantra}</p>}
            <Art {...art} className="inv-hero-art" />
            {names}
          </>
        }
      >
        {show("hero") && (
          <header className="inv-hero">
            {style.mantra && (
              <p className="inv-deva text-xl text-(--inv-accent)">{style.mantra}</p>
            )}
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.url} alt={cover.alt_text ?? ""} className="inv-cover" />
            ) : (
              <Art {...art} className="inv-hero-art" />
            )}
            <p className="inv-kicker">Together with their families</p>
            {names}
            {firstEvent && (
              <p className="font-display text-xl text-(--inv-head)">
                {formatEventTime(firstEvent.starts_at, firstEvent.timezone)}
              </p>
            )}
            <span className="inv-cue" aria-hidden>
              ⌄
            </span>
          </header>
        )}

        <main className="inv-main font-sans-body">
          {show("hero") && couple.invitation_message && (
            <Reveal className="inv-section space-y-4">
              <Divider accent={accent} className="mx-auto w-40" />
              <p className="font-display whitespace-pre-line text-xl leading-relaxed">
                {couple.invitation_message}
              </p>
            </Reveal>
          )}

          {show("countdown") && events.length > 0 && (
            <Reveal className="inv-section">
              <Countdown
                headingClass={headingFont}
                events={events.map((e) => ({
                  id: e.id,
                  title: e.title,
                  startsAt: e.starts_at,
                }))}
              />
            </Reveal>
          )}

          {show("couple") &&
            (couple.bride_description || couple.groom_description || framed.length > 0) && (
              <section className="inv-section space-y-10">
                {[
                  [couple.bride_name, couple.bride_description, framed[0]],
                  [couple.groom_name, couple.groom_description, framed[1]],
                ].map(([name, description, photo], i) => {
                  const p = photo as (typeof framed)[number] | undefined;
                  if (!description && !p) return null;
                  return (
                    <Reveal key={name as string}>
                      <div className="inv-person" data-flip={i === 1} data-solo={!p}>
                        <div className="space-y-2">
                          <h2 className="inv-script text-4xl text-(--inv-head)">{name as string}</h2>
                          {description && (
                            <p className={`whitespace-pre-line ${muted}`}>{description as string}</p>
                          )}
                        </div>
                        {p && (
                          <PhotoFrame
                            url={p.url}
                            alt={p.alt_text ?? ""}
                            tilt={i === 0 ? 3 : -3}
                          />
                        )}
                      </div>
                    </Reveal>
                  );
                })}
              </section>
            )}

          {show("family") && hasFamily && (
            <Reveal className={section}>
              <Divider accent={accent} className="mx-auto w-40" />
              <h2 className={h2}>Our families</h2>
              <div className="grid gap-8 sm:grid-cols-2">
                {familyBySide.map(
                  ({ side, members }) =>
                    members.length > 0 && (
                      <ul key={side} className="space-y-3">
                        {members.map((m) => (
                          <li key={m.id}>
                            <p className="font-display text-lg">{m.name}</p>
                            <p className={`text-sm ${muted}`}>{m.relationship}</p>
                          </li>
                        ))}
                      </ul>
                    ),
                )}
              </div>
            </Reveal>
          )}

          {show("gallery") && gallery.length > 0 && (
            <Reveal className={section}>
              <h2 className={h2}>Gallery</h2>
              <GalleryCarousel
                slides={gallery.map((m) => ({
                  id: m.id,
                  url: m.url,
                  alt: m.alt_text ?? "",
                }))}
              />
            </Reveal>
          )}

          {show("events") && events.length > 0 && (
            <section className={section}>
              <Divider accent={accent} className="mx-auto w-40" />
              <h2 className={h2}>Celebrations</h2>
              {events.map((e) => {
                const when = formatEventTime(e.starts_at, e.timezone);
                const d = new Date(e.starts_at);
                const tz = { timeZone: e.timezone };
                const mapQuery = [e.venue_name, e.venue_address]
                  .filter(Boolean)
                  .join(", ");
                const href =
                  e.map_url && /^https?:\/\//i.test(e.map_url)
                    ? e.map_url
                    : mapQuery
                      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
                      : null;
                return (
                  <Reveal key={e.id}>
                    <article className="inv-card inv-event">
                      <div className="inv-date">
                        <span className="text-2xl font-semibold">
                          {d.toLocaleString("en-US", { ...tz, day: "numeric" })}
                        </span>
                        <span className="text-xs uppercase tracking-widest">
                          {d.toLocaleString("en-US", { ...tz, month: "short" })}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-display text-xl text-(--inv-head)">{e.title}</h3>
                        <p className="text-sm">{when}</p>
                        {show("venue") && (e.venue_name || e.venue_address) && (
                          <p className="text-sm">
                            {[e.venue_name, e.venue_address].filter(Boolean).join(", ")}
                          </p>
                        )}
                        {e.description && (
                          <p className={`text-sm ${muted}`}>{e.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
                          {href && (
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inv-btn inv-btn-icon text-sm"
                            >
                              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
                                <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                              </svg>
                              Open in Google Maps
                            </a>
                          )}
                          <a
                            href={calendarUrl(e)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-(--inv-head) underline underline-offset-4"
                          >
                            Add to calendar
                          </a>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </section>
          )}

          {show("gallery") && moments.length > 0 && (
            <Reveal className={section}>
              <Divider accent={accent} className="mx-auto w-40" />
              <h2 className={h2}>Moments</h2>
              <div className="inv-cross" data-count={moments.length}>
                {moments.map((m, i) => (
                  <PhotoFrame
                    key={m.id}
                    url={m.url}
                    alt={m.alt_text ?? ""}
                    tilt={i % 2 === 0 ? -4 : 4}
                  />
                ))}
              </div>
            </Reveal>
          )}

          {show("rsvp") && (
            <Reveal className="inv-section">
              <RsvpForm weddingId={wedding.id} headingClass={headingFont} />
            </Reveal>
          )}

          <Divider accent={accent} className="mx-auto mt-8 w-40" />
          {style.mantra && (
            <p className="inv-deva mt-4 text-lg text-(--inv-accent)">{style.mantra}</p>
          )}
        </main>
      </InviteShell>
    </div>
  );
}

export default function WeddingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense>
      <Invitation params={params} />
    </Suspense>
  );
}
