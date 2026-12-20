"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { updateCouple, type EditState } from "./actions";

const initialState: EditState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

type Couple = {
  bride_name: string;
  groom_name: string;
  bride_description: string | null;
  groom_description: string | null;
  invitation_message: string | null;
};

export function CoupleForm({
  weddingId,
  couple,
}: {
  weddingId: string;
  couple: Couple;
}) {
  const [state, formAction, pending] = useActionState(
    updateCouple.bind(null, weddingId),
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        Bride&apos;s name
        <input
          name="brideName"
          required
          maxLength={120}
          defaultValue={couple.bride_name}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        About the bride
        <textarea
          name="brideDescription"
          rows={3}
          maxLength={2000}
          defaultValue={couple.bride_description ?? ""}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Groom&apos;s name
        <input
          name="groomName"
          required
          maxLength={120}
          defaultValue={couple.groom_name}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        About the groom
        <textarea
          name="groomDescription"
          rows={3}
          maxLength={2000}
          defaultValue={couple.groom_description ?? ""}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Invitation message
        <textarea
          name="invitationMessage"
          rows={5}
          maxLength={5000}
          defaultValue={couple.invitation_message ?? ""}
          className={inputClass}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-sm text-muted-foreground">
          Changes saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
