"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import type { EditState } from "./actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// Converts a wall-clock time in an IANA timezone to a UTC Date.
function zonedToUtc(local: string, timeZone: string) {
  const asUtc = Date.parse(`${local}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(asUtc));
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const shown = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return new Date(asUtc - (shown - asUtc));
}

function optional(formData: FormData, key: string, max: number) {
  const value = String(formData.get(key) ?? "").trim();
  return value.length > max ? null : value;
}

function parseEvent(formData: FormData) {
  const title = optional(formData, "title", 160);
  const eventType = optional(formData, "eventType", 50);
  const venueName = optional(formData, "venueName", 200);
  const venueAddress = optional(formData, "venueAddress", 1000);
  const mapUrl = optional(formData, "mapUrl", 2048);
  const timezone = String(formData.get("timezone") ?? "").trim();
  const startsLocal = String(formData.get("startsAt") ?? "");

  if (!title || !eventType) return { error: "Enter a title and event type." };
  if (venueName === null || venueAddress === null || mapUrl === null) {
    return { error: "A venue field is too long." };
  }
  if (mapUrl && !/^https?:\/\/\S+$/i.test(mapUrl)) {
    return { error: "Map link must start with http:// or https://." };
  }
  if (!LOCAL_DATETIME.test(startsLocal)) {
    return { error: "Choose a start date and time." };
  }

  let startsAt: Date;
  try {
    startsAt = zonedToUtc(startsLocal, timezone);
  } catch {
    return { error: "Enter a valid timezone, e.g. Asia/Kolkata." };
  }
  if (Number.isNaN(startsAt.getTime())) return { error: "Invalid date." };

  return {
    values: {
      title,
      event_type: eventType,
      starts_at: startsAt.toISOString(),
      timezone,
      venue_name: venueName || null,
      venue_address: venueAddress || null,
      map_url: mapUrl || null,
    },
  };
}

export async function addEvent(
  weddingId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };

  const parsed = parseEvent(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await supabase
    .from("wedding_events")
    .insert({ wedding_id: weddingId, ...parsed.values });

  if (error) return { error: "Could not add the event. Please try again." };

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}

export async function updateEvent(
  weddingId: string,
  eventId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(eventId)) {
    return { error: "Invalid event." };
  }

  const parsed = parseEvent(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { data, error } = await supabase
    .from("wedding_events")
    .update(parsed.values)
    .eq("id", eventId)
    .eq("wedding_id", weddingId)
    .select("id");

  if (error || !data?.length) return { error: "Could not save the event." };

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}

export async function deleteEvent(
  weddingId: string,
  eventId: string,
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(eventId)) return;

  await supabase
    .from("wedding_events")
    .delete()
    .eq("id", eventId)
    .eq("wedding_id", weddingId);

  revalidatePath(`/admin/weddings/${weddingId}`);
}
