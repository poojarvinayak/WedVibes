"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { EditState } from "./actions";
import { uploadMedia } from "./media-actions";

const initialState: EditState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

export function MediaForm({ weddingId }: { weddingId: string }) {
  const [state, formAction, pending] = useActionState(
    uploadMedia.bind(null, weddingId),
    initialState,
  );

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-border p-4">
      <h3 className="font-medium">Upload a photo or music</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="file" type="file" required accept="image/jpeg,image/png,image/webp,audio/mpeg,audio/mp4,audio/ogg" className={inputClass} />
        <select name="purpose" required className={inputClass}>
          <option value="gallery">Gallery photo</option>
          <option value="cover">Cover image (replaces current)</option>
          <option value="background_audio">Background music (replaces current)</option>
        </select>
      </div>
      <input name="altText" maxLength={500} placeholder="Description (for accessibility)" className={inputClass} />
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && (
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
