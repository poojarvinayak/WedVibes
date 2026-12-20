"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { EditState } from "./actions";
import { addFamilyMember, updateFamilyMember } from "./family-actions";

const initialState: EditState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

export type EditableFamilyMember = {
  id: string;
  name: string;
  relationship: string;
  side: string;
};

export function FamilyForm({
  weddingId,
  member,
}: {
  weddingId: string;
  member?: EditableFamilyMember;
}) {
  const [state, formAction, pending] = useActionState(
    member
      ? updateFamilyMember.bind(null, weddingId, member.id)
      : addFamilyMember.bind(null, weddingId),
    initialState,
  );

  return (
    <form
      action={formAction}
      className={
        member ? "space-y-3 p-4" : "space-y-3 rounded-lg border border-border p-4"
      }
    >
      <h3 className="font-medium">
        {member ? "Edit family member" : "Add a family member"}
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="name" required maxLength={120} placeholder="Name" defaultValue={member?.name} className={inputClass} />
        <input name="relationship" required maxLength={100} placeholder="Relationship (e.g. Mother)" defaultValue={member?.relationship} className={inputClass} />
        {member ? (
          <p className="self-center text-sm text-muted-foreground">
            {member.side === "bride" ? "Bride's" : "Groom's"} side
          </p>
        ) : (
          <select name="side" required className={inputClass}>
            <option value="bride">Bride&apos;s side</option>
            <option value="groom">Groom&apos;s side</option>
          </select>
        )}
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-sm text-muted-foreground">
          {member ? "Family member saved." : "Family member added."}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : member ? "Save family member" : "Add family member"}
      </Button>
    </form>
  );
}
