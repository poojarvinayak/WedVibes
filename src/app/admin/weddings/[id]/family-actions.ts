"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import type { EditState } from "./actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function addFamilyMember(
  weddingId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };

  const name = String(formData.get("name") ?? "").trim();
  const relationship = String(formData.get("relationship") ?? "").trim();
  const side = String(formData.get("side") ?? "");

  if (!name || name.length > 120 || !relationship || relationship.length > 100) {
    return { error: "Enter a name and relationship." };
  }
  if (side !== "bride" && side !== "groom") {
    return { error: "Choose a side." };
  }

  const { count } = await supabase
    .from("family_members")
    .select("id", { count: "exact", head: true })
    .eq("wedding_id", weddingId)
    .eq("side", side);

  const { error } = await supabase.from("family_members").insert({
    wedding_id: weddingId,
    name,
    relationship,
    side,
    sort_order: count ?? 0,
  });

  if (error) return { error: "Could not add the family member." };

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}

export async function updateFamilyMember(
  weddingId: string,
  memberId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(memberId)) {
    return { error: "Invalid family member." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const relationship = String(formData.get("relationship") ?? "").trim();

  if (!name || name.length > 120 || !relationship || relationship.length > 100) {
    return { error: "Enter a name and relationship." };
  }

  const { data, error } = await supabase
    .from("family_members")
    .update({ name, relationship })
    .eq("id", memberId)
    .eq("wedding_id", weddingId)
    .select("id");

  if (error || !data?.length) return { error: "Could not save the family member." };

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}

export async function moveFamilyMember(
  weddingId: string,
  memberId: string,
  direction: "up" | "down",
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(memberId)) return;

  const { data: member } = await supabase
    .from("family_members")
    .select("side")
    .eq("id", memberId)
    .eq("wedding_id", weddingId)
    .maybeSingle();
  if (!member) return;

  const { data: siblings } = await supabase
    .from("family_members")
    .select("id")
    .eq("wedding_id", weddingId)
    .eq("side", member.side)
    .order("sort_order")
    .order("id");
  if (!siblings) return;

  const from = siblings.findIndex((s) => s.id === memberId);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= siblings.length) return;

  const ids = siblings.map((s) => s.id);
  [ids[from], ids[to]] = [ids[to], ids[from]];

  await Promise.all(
    ids.map((id, index) =>
      supabase
        .from("family_members")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("wedding_id", weddingId),
    ),
  );

  revalidatePath(`/admin/weddings/${weddingId}`);
}

export async function deleteFamilyMember(
  weddingId: string,
  memberId: string,
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(memberId)) return;

  await supabase
    .from("family_members")
    .delete()
    .eq("id", memberId)
    .eq("wedding_id", weddingId);

  revalidatePath(`/admin/weddings/${weddingId}`);
}
