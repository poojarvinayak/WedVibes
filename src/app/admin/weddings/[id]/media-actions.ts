"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import type { EditState } from "./actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BYTES = 5 * 1024 * 1024;
const BUCKET = "wedding-media";

const TYPES: Record<string, { extension: string; mediaType: "image" | "audio" }> = {
  "image/jpeg": { extension: "jpg", mediaType: "image" },
  "image/png": { extension: "png", mediaType: "image" },
  "image/webp": { extension: "webp", mediaType: "image" },
  "audio/mpeg": { extension: "mp3", mediaType: "audio" },
  "audio/mp4": { extension: "m4a", mediaType: "audio" },
  "audio/ogg": { extension: "ogg", mediaType: "audio" },
};

// Purposes that hold a single file; a new upload replaces the old one.
const SINGLE_PURPOSES = ["cover", "background_audio"];

// Confirms the file's leading bytes match its declared type.
function matchesSignature(bytes: Uint8Array, type: string) {
  const startsWith = (sig: number[], offset = 0) =>
    sig.every((b, i) => bytes[offset + i] === b);
  switch (type) {
    case "image/jpeg":
      return startsWith([0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith([0x89, 0x50, 0x4e, 0x47]);
    case "image/webp":
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8);
    case "audio/mpeg":
      return startsWith([0x49, 0x44, 0x33]) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    case "audio/mp4":
      return startsWith([0x66, 0x74, 0x79, 0x70], 4);
    case "audio/ogg":
      return startsWith([0x4f, 0x67, 0x67, 0x53]);
    default:
      return false;
  }
}

export async function uploadMedia(
  weddingId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };

  const file = formData.get("file");
  const purpose = String(formData.get("purpose") ?? "");
  const altText = String(formData.get("altText") ?? "").trim();

  if (!["cover", "gallery", "background_audio"].includes(purpose)) {
    return { error: "Choose where the file is used." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a file." };
  }
  const kind = TYPES[file.type];
  if (!kind) return { error: "Use a JPEG, PNG or WebP image, or an MP3, M4A or OGG audio file." };
  if ((purpose === "background_audio") !== (kind.mediaType === "audio")) {
    return { error: "Music must be an audio file; photos must be images." };
  }
  if (file.size > MAX_BYTES) return { error: "Files must be 5 MB or smaller." };
  if (altText.length > 500) return { error: "Description is too long." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesSignature(bytes, file.type)) {
    return { error: "That file doesn't match its type." };
  }

  const path = `${weddingId}/${crypto.randomUUID()}.${kind.extension}`;
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: file.type, upsert: false });
  if (uploadError) return { error: "Upload failed. Please try again." };

  const { count } = await supabase
    .from("media_assets")
    .select("id", { count: "exact", head: true })
    .eq("wedding_id", weddingId)
    .eq("purpose", purpose);

  const { error: insertError } = await supabase.from("media_assets").insert({
    wedding_id: weddingId,
    storage_path: path,
    media_type: kind.mediaType,
    purpose,
    content_type: file.type,
    size_bytes: file.size,
    alt_text: altText || null,
    sort_order: count ?? 0,
    is_public: true,
  });

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { error: "Could not save the file. Please try again." };
  }

  if (SINGLE_PURPOSES.includes(purpose)) {
    const { data: older } = await supabase
      .from("media_assets")
      .select("id, storage_path")
      .eq("wedding_id", weddingId)
      .eq("purpose", purpose)
      .neq("storage_path", path);
    if (older?.length) {
      await supabase.storage.from(BUCKET).remove(older.map((m) => m.storage_path));
      await supabase.from("media_assets").delete().in("id", older.map((m) => m.id));
    }
  }

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}

export async function moveMedia(
  weddingId: string,
  assetId: string,
  direction: "up" | "down",
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(assetId)) return;

  const { data: siblings } = await supabase
    .from("media_assets")
    .select("id")
    .eq("wedding_id", weddingId)
    .eq("purpose", "gallery")
    .order("sort_order")
    .order("id");
  if (!siblings) return;

  const from = siblings.findIndex((s) => s.id === assetId);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= siblings.length) return;

  const ids = siblings.map((s) => s.id);
  [ids[from], ids[to]] = [ids[to], ids[from]];

  await Promise.all(
    ids.map((id, index) =>
      supabase
        .from("media_assets")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("wedding_id", weddingId),
    ),
  );

  revalidatePath(`/admin/weddings/${weddingId}`);
}

export async function deleteMedia(
  weddingId: string,
  assetId: string,
): Promise<void> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId) || !UUID.test(assetId)) return;

  const { data: asset } = await supabase
    .from("media_assets")
    .select("storage_path")
    .eq("id", assetId)
    .eq("wedding_id", weddingId)
    .maybeSingle();
  if (!asset) return;

  await supabase.storage.from(BUCKET).remove([asset.storage_path]);
  await supabase
    .from("media_assets")
    .delete()
    .eq("id", assetId)
    .eq("wedding_id", weddingId);

  revalidatePath(`/admin/weddings/${weddingId}`);
}
