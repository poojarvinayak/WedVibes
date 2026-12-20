"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";

export type EditState = { error?: string; saved?: boolean };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string, max: number) {
  const value = String(formData.get(key) ?? "").trim();
  return value.length > max ? null : value;
}

export async function updateCouple(
  weddingId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };

  const brideName = text(formData, "brideName", 120);
  const groomName = text(formData, "groomName", 120);
  const brideDescription = text(formData, "brideDescription", 2000);
  const groomDescription = text(formData, "groomDescription", 2000);
  const invitationMessage = text(formData, "invitationMessage", 5000);

  if (!brideName || !groomName) {
    return { error: "Enter both names (up to 120 characters each)." };
  }
  if (
    brideDescription === null ||
    groomDescription === null ||
    invitationMessage === null
  ) {
    return { error: "One of the text fields is too long." };
  }

  const { error } = await supabase
    .from("couple_profiles")
    .update({
      bride_name: brideName,
      groom_name: groomName,
      bride_description: brideDescription || null,
      groom_description: groomDescription || null,
      invitation_message: invitationMessage || null,
    })
    .eq("wedding_id", weddingId);

  if (error) return { error: "Could not save changes. Please try again." };

  revalidatePath("/admin");
  return { saved: true };
}

export async function setWeddingStatus(
  weddingId: string,
  status: "published" | "unpublished",
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return;

  await supabase
    .from("weddings")
    .update({
      status,
      ...(status === "published" ? { published_at: new Date().toISOString() } : {}),
    })
    .eq("id", weddingId);

  revalidatePath("/admin");
  revalidatePath(`/admin/weddings/${weddingId}`);
}
