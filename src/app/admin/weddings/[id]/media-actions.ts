"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import type { EditState } from "./actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const BUCKET = "wedding-media";

// Browsers and OSes report audio types inconsistently, so fall back to the extension.
const TYPE_ALIASES: Record<string, string> = {
  "audio/mp3": "audio/mpeg",
  "audio/x-mpeg": "audio/mpeg",
  "audio/x-m4a": "audio/mp4",
  "audio/m4a": "audio/mp4",
  "audio/aac": "audio/mp4",
  "application/ogg": "audio/ogg",
  "video/mpeg": "audio/mpeg",
  "image/jpg": "image/jpeg",
};
const EXTENSION_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp3: "audio/mpeg",
  mpeg: "audio/mpeg",
  mpga: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
};

function resolveType(name: string, declared: string) {
  const type = TYPE_ALIASES[declared] ?? declared;
  if (TYPES[type]) return type;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TYPES[ext] ?? null;
}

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
    case "audio/mpeg": {
      // Real-world MP3s may have padding before the first frame; scan for ID3 or a frame sync.
      if (startsWith([0x49, 0x44, 0x33])) return true;
      for (let i = 0; i < bytes.length - 1; i++) {
        if (bytes[i] === 0xff && (bytes[i + 1] & 0xe0) === 0xe0) return true;
      }
      return false;
    }
    case "audio/mp4":
      return startsWith([0x66, 0x74, 0x79, 0x70], 4);
    case "audio/ogg":
      return startsWith([0x4f, 0x67, 0x67, 0x53]);
    default:
      return false;
  }
}

const PATH_PATTERN = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|mp3|m4a|ogg)$/i;

type PrepareResult =
  | { error: string }
  | { path: string; token: string; contentType: string };

// Step 1: validate the request and hand the browser a one-time upload token, so
// large files go straight to storage instead of through the server action.
export async function prepareUpload(
  weddingId: string,
  input: { name: string; type: string; size: number; purpose: string },
): Promise<PrepareResult> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };
  if (!["cover", "gallery", "background_audio"].includes(input.purpose)) {
    return { error: "Choose where the file is used." };
  }
  const type = resolveType(String(input.name), String(input.type));
  const kind = type ? TYPES[type] : undefined;
  if (!type || !kind) {
    return { error: "Use a JPEG, PNG or WebP image, or an MP3, M4A or OGG audio file." };
  }
  if ((input.purpose === "background_audio") !== (kind.mediaType === "audio")) {
    return { error: "Music must be an audio file; photos must be images." };
  }
  const limit = kind.mediaType === "audio" ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;
  if (!(input.size > 0)) return { error: "Choose a file." };
  if (input.size > limit) {
    return { error: `${kind.mediaType === "audio" ? "Music" : "Photos"} must be ${limit / 1024 / 1024} MB or smaller.` };
  }

  const path = `${weddingId}/${crypto.randomUUID()}.${kind.extension}`;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { error: "Could not start the upload. Please try again." };
  return { path, token: data.token, contentType: type };
}

// Step 2: after the browser upload, verify the stored file and record it.
export async function finalizeUpload(
  weddingId: string,
  input: { path: string; purpose: string; altText: string },
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };
  const { path, purpose } = input;
  const altText = input.altText.trim();
  if (
    !PATH_PATTERN.test(path) ||
    !path.startsWith(`${weddingId}/`) ||
    !["cover", "gallery", "background_audio"].includes(purpose)
  ) {
    return { error: "Invalid upload." };
  }
  if (altText.length > 500) return { error: "Description is too long." };

  const discard = async (message: string): Promise<EditState> => {
    await supabase.storage.from(BUCKET).remove([path]);
    return { error: message };
  };

  const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60);
  if (!signed) return { error: "Upload failed. Please try again." };
  const head = await fetch(signed.signedUrl, { headers: { Range: "bytes=0-4095" } });
  if (!head.ok) return { error: "Upload failed. Please try again." };

  const extension = path.split(".").pop()!.toLowerCase();
  const type = EXTENSION_TYPES[extension];
  const kind = TYPES[type];
  const bytes = new Uint8Array(await head.arrayBuffer());
  const total = Number(head.headers.get("content-range")?.split("/")[1] ?? bytes.length);
  const limit = kind.mediaType === "audio" ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES;

  if ((purpose === "background_audio") !== (kind.mediaType === "audio")) {
    return discard("Music must be an audio file; photos must be images.");
  }
  if (total > limit) return discard("That file is too large.");
  if (!matchesSignature(bytes, type)) return discard("That file doesn't match its type.");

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
    content_type: type,
    size_bytes: total,
    alt_text: altText || null,
    sort_order: count ?? 0,
    is_public: true,
  });

  if (insertError) return discard("Could not save the file. Please try again.");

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
