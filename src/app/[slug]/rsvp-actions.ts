"use server";

import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type RsvpState = { error?: string; done?: boolean };

// Anonymous insert: RLS only accepts responses for published weddings.
export async function submitRsvp(
  weddingId: string,
  _prev: RsvpState,
  formData: FormData,
): Promise<RsvpState> {
  // Honeypot: real guests never fill this hidden field.
  if (String(formData.get("website") ?? "") !== "") return { done: true };
  if (!UUID.test(weddingId)) return { error: "Invalid invitation." };

  const guestName = String(formData.get("guestName") ?? "").trim();
  const attending = formData.get("attending");
  const message = String(formData.get("message") ?? "").trim();
  const guestCount = Number(formData.get("guestCount") ?? 1);

  if (!guestName || guestName.length > 120) {
    return { error: "Please enter your name." };
  }
  if (attending !== "yes" && attending !== "no") {
    return { error: "Please tell us if you can attend." };
  }
  if (message.length > 1000) return { error: "Your message is too long." };
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 10) {
    return { error: "Guests must be between 1 and 10." };
  }

  const { url, publishableKey } = getSupabaseConfig();
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false },
  });

  const { error } = await supabase.from("rsvps").insert({
    wedding_id: weddingId,
    guest_name: guestName,
    attending: attending === "yes",
    guest_count: attending === "yes" ? guestCount : 1,
    message: message || null,
  });

  if (error) return { error: "Could not send your response. Please try again." };
  return { done: true };
}
