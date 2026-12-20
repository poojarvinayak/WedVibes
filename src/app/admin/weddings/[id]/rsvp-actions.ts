"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function deleteRsvp(
  weddingId: string,
  rsvpId: string,
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(rsvpId)) return;

  await supabase
    .from("rsvps")
    .delete()
    .eq("id", rsvpId)
    .eq("wedding_id", weddingId);

  revalidatePath(`/admin/weddings/${weddingId}`);
}
