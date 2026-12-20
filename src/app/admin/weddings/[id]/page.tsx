import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { Button } from "@/components/ui/button";
import { CoupleForm } from "./couple-form";
import { EventForm } from "./event-form";
import { FamilyForm } from "./family-form";
import { DesignForm } from "./design-form";
import { MediaForm } from "./media-form";
import { deleteMedia, moveMedia } from "./media-actions";
import { CopyLinkButton } from "./copy-link-button";
import { deleteFamilyMember, moveFamilyMember } from "./family-actions";
import { deleteEvent } from "./event-actions";
import { formatEventTime } from "@/lib/format";
import { setWeddingStatus } from "./actions";
import { changeTemplate } from "./design-actions";
import { deleteRsvp } from "./rsvp-actions";

export const metadata = { title: "Edit wedding" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { supabase } = await requireAdmin();
  const { data: wedding } = await supabase
    .from("weddings")
    .select(
      "id, slug, status, template_id, couple_profiles(bride_name, groom_name, bride_description, groom_description, invitation_message), wedding_design_settings(primary_color, accent_color, heading_font, body_font, hidden_sections)",
    )
    .eq("id", id)
    .maybeSingle();

  const couple = Array.isArray(wedding?.couple_profiles)
    ? wedding.couple_profiles[0]
    : wedding?.couple_profiles;
  if (!wedding || !couple) notFound();

  const design = Array.isArray(wedding.wedding_design_settings)
    ? wedding.wedding_design_settings[0]
    : wedding.wedding_design_settings;

  const isPublished = wedding.status === "published";

  const { data: templates } = await supabase
    .from("templates")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  const { data: rsvps } = await supabase
    .from("rsvps")
    .select("id, guest_name, attending, guest_count, message, created_at")
    .eq("wedding_id", id)
    .order("created_at", { ascending: false });
  const attendingGuests = (rsvps ?? [])
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + r.guest_count, 0);
  const declined = (rsvps ?? []).filter((r) => !r.attending).length;

  const { data: events } = await supabase
    .from("wedding_events")
    .select(
      "id, title, event_type, starts_at, timezone, venue_name, venue_address, map_url",
    )
    .eq("wedding_id", id)
    .order("starts_at");

  const { data: family } = await supabase
    .from("family_members")
    .select("id, name, relationship, side")
    .eq("wedding_id", id)
    .order("side")
    .order("sort_order")
    .order("id");

  const { data: media } = await supabase
    .from("media_assets")
    .select("id, storage_path, purpose, alt_text")
    .eq("wedding_id", id)
    .order("purpose")
    .order("sort_order")
    .order("id");
  const { data: signed } = media?.length
    ? await supabase.storage
        .from("wedding-media")
        .createSignedUrls(media.map((m) => m.storage_path), 3600)
    : { data: [] };
  const urlByPath = new Map(
    (signed ?? []).map((s) => [s.path, s.signedUrl] as const),
  );

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl">
            {couple.bride_name} &amp; {couple.groom_name}
          </h1>
          <p className="text-sm text-muted-foreground">
            /{wedding.slug} · <span className="capitalize">{wedding.status}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isPublished && <CopyLinkButton path={`/${wedding.slug}`} />}
          <form
            action={setWeddingStatus.bind(
              null,
              wedding.id,
              isPublished ? "unpublished" : "published",
            )}
          >
            <Button type="submit" variant={isPublished ? "outline" : "default"}>
              {isPublished ? "Unpublish" : "Publish"}
            </Button>
          </form>
        </div>
      </div>
      <CoupleForm weddingId={wedding.id} couple={couple} />
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Events</h2>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {events?.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">No events yet.</li>
          )}
          {events?.map((e) => (
            <li key={e.id}>
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="font-medium">{e.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatEventTime(e.starts_at, e.timezone)}
                    {e.venue_name ? ` · ${e.venue_name}` : ""}
                  </p>
                </div>
                <form action={deleteEvent.bind(null, wedding.id, e.id)}>
                  <Button type="submit" variant="outline">
                    Delete
                  </Button>
                </form>
              </div>
              <details className="border-t border-border">
                <summary className="cursor-pointer px-4 py-2 text-sm">Edit</summary>
                <EventForm weddingId={wedding.id} event={e} />
              </details>
            </li>
          ))}
        </ul>
        <EventForm weddingId={wedding.id} />
      </section>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Family</h2>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {family?.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">
              No family members yet.
            </li>
          )}
          {family?.map((m) => {
            const sameSide = family.filter((f) => f.side === m.side);
            const pos = sameSide.findIndex((f) => f.id === m.id);
            return (
              <li key={m.id}>
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {m.relationship} · {m.side === "bride" ? "Bride's" : "Groom's"} side
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={moveFamilyMember.bind(null, wedding.id, m.id, "up")}>
                      <Button type="submit" variant="outline" disabled={pos === 0} aria-label={`Move ${m.name} up`}>
                        ↑
                      </Button>
                    </form>
                    <form action={moveFamilyMember.bind(null, wedding.id, m.id, "down")}>
                      <Button type="submit" variant="outline" disabled={pos === sameSide.length - 1} aria-label={`Move ${m.name} down`}>
                        ↓
                      </Button>
                    </form>
                    <form action={deleteFamilyMember.bind(null, wedding.id, m.id)}>
                      <Button type="submit" variant="outline">
                        Delete
                      </Button>
                    </form>
                  </div>
                </div>
                <details className="border-t border-border">
                  <summary className="cursor-pointer px-4 py-2 text-sm">Edit</summary>
                  <FamilyForm weddingId={wedding.id} member={m} />
                </details>
              </li>
            );
          })}
        </ul>
        <FamilyForm weddingId={wedding.id} />
      </section>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Photos</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {media?.length === 0 && (
            <li className="col-span-full text-sm text-muted-foreground">
              No images yet.
            </li>
          )}
          {media?.map((m) => {
            const gallery = media.filter((g) => g.purpose === "gallery");
            const pos = gallery.findIndex((g) => g.id === m.id);
            return (
            <li key={m.id} className="space-y-1 rounded-lg border border-border p-2">
              {urlByPath.get(m.storage_path) &&
                (m.purpose === "background_audio" ? (
                  <audio
                    controls
                    src={urlByPath.get(m.storage_path) ?? undefined}
                    className="w-full"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urlByPath.get(m.storage_path) ?? undefined}
                    alt={m.alt_text ?? ""}
                    className="aspect-square w-full rounded object-cover"
                  />
                ))}
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="capitalize">{m.purpose.replace("_", " ")}</span>
                <div className="flex gap-1">
                  {m.purpose === "gallery" && (
                    <>
                      <form action={moveMedia.bind(null, wedding.id, m.id, "up")}>
                        <Button type="submit" variant="outline" size="sm" disabled={pos === 0} aria-label="Move photo earlier">
                          ←
                        </Button>
                      </form>
                      <form action={moveMedia.bind(null, wedding.id, m.id, "down")}>
                        <Button type="submit" variant="outline" size="sm" disabled={pos === gallery.length - 1} aria-label="Move photo later">
                          →
                        </Button>
                      </form>
                    </>
                  )}
                  <form action={deleteMedia.bind(null, wedding.id, m.id)}>
                    <Button type="submit" variant="outline" size="sm">
                      Delete
                    </Button>
                  </form>
                </div>
              </div>
            </li>
            );
          })}
        </ul>
        <MediaForm weddingId={wedding.id} />
      </section>
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">RSVPs</h2>
        <p className="text-sm text-muted-foreground">
          {attendingGuests} guest{attendingGuests === 1 ? "" : "s"} attending ·{" "}
          {declined} declined · {rsvps?.length ?? 0} response
          {rsvps?.length === 1 ? "" : "s"}
        </p>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {rsvps?.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">No responses yet.</li>
          )}
          {rsvps?.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 p-4">
              <div>
                <p className="font-medium">{r.guest_name}</p>
                <p className="text-sm text-muted-foreground">
                  {r.attending ? `Attending · ${r.guest_count}` : "Not attending"}
                </p>
                {r.message && <p className="mt-1 text-sm">{r.message}</p>}
              </div>
              <form action={deleteRsvp.bind(null, wedding.id, r.id)}>
                <Button type="submit" variant="outline" size="sm">
                  Delete
                </Button>
              </form>
            </li>
          ))}
        </ul>
      </section>
      {design && (
        <section className="space-y-3">
          <h2 className="font-serif text-2xl">Design</h2>
          <form
            action={changeTemplate.bind(null, wedding.id)}
            className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4"
          >
            <label className="flex items-center gap-2 text-sm">
              Template
              <select
                name="templateId"
                defaultValue={wedding.template_id ?? undefined}
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                {templates?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="applyTheme" defaultChecked />
              Apply its colours &amp; fonts
            </label>
            <Button type="submit" variant="outline">
              Change template
            </Button>
          </form>
          <DesignForm weddingId={wedding.id} design={design} />
        </section>
      )}
    </>
  );
}

export default function EditWeddingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto max-w-xl space-y-6 px-6 py-12">
      <Link href="/admin" className="text-sm text-muted-foreground">
        ← Back to weddings
      </Link>
      <Suspense
        fallback={<p className="text-sm text-muted-foreground">Loading…</p>}
      >
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}
