"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { finalizeUpload, prepareUpload } from "./media-actions";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

export function MediaForm({ weddingId }: { weddingId: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    const purpose = String(data.get("purpose") ?? "");
    const altText = String(data.get("altText") ?? "");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a file.");
      return;
    }

    setPending(true);
    setError(undefined);
    setSaved(false);
    try {
      const prepared = await prepareUpload(weddingId, {
        name: file.name,
        type: file.type,
        size: file.size,
        purpose,
      });
      if ("error" in prepared) {
        setError(prepared.error);
        return;
      }

      // Storage reads the type from the File itself, so re-wrap it with the validated type.
      const body = new File([file], file.name, { type: prepared.contentType });
      const { error: uploadError } = await createClient()
        .storage.from("wedding-media")
        .uploadToSignedUrl(prepared.path, prepared.token, body, {
          contentType: prepared.contentType,
        });
      if (uploadError) {
        setError(`Upload failed (${uploadError.message}). Please check your connection and try again.`);
        return;
      }

      const result = await finalizeUpload(weddingId, {
        path: prepared.path,
        purpose,
        altText,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setSaved(true);
      formRef.current?.reset();
      router.refresh();
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-3 rounded-lg border border-border p-4">
      <h3 className="font-medium">Upload a photo or music</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="file"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,audio/mpeg,audio/mp4,audio/ogg,.mp3,.mpeg,.mpga,.m4a,.ogg,.jpg,.jpeg,.png,.webp"
          className={inputClass}
        />
        <select name="purpose" required className={inputClass}>
          <option value="gallery">Gallery photo</option>
          <option value="cover">Cover image (replaces current)</option>
          <option value="background_audio">Background music (replaces current)</option>
        </select>
      </div>
      <input name="altText" maxLength={500} placeholder="Description (for accessibility)" className={inputClass} />
      <p className="text-xs text-muted-foreground">Photos up to 25 MB; music (MP3, M4A, OGG) up to 15 MB.</p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-muted-foreground">
          Uploaded.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Uploading…" : "Upload"}
      </Button>
    </form>
  );
}
