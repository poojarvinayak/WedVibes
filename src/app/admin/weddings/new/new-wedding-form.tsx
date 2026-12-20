"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/app/login/actions";
import { createWedding } from "./actions";

const initialState: FormState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

export function NewWeddingForm({
  templates,
}: {
  templates: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    createWedding,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        Bride&apos;s name
        <input name="brideName" required maxLength={120} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Groom&apos;s name
        <input name="groomName" required maxLength={120} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        URL slug
        <input
          name="slug"
          required
          maxLength={63}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          placeholder="asha-and-ravi"
          className={inputClass}
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        Template
        <select name="templateId" required className={inputClass}>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create draft"}
      </Button>
    </form>
  );
}
