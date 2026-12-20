"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { EditState } from "./actions";
import { updateDesign } from "./design-actions";

const initialState: EditState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

const SECTION_LABELS = [
  ["hero", "Header & invitation message"],
  ["couple", "About the couple"],
  ["family", "Families"],
  ["events", "Events"],
  ["gallery", "Photo gallery"],
  ["countdown", "Countdown"],
  ["venue", "Venues & maps"],
  ["rsvp", "RSVP form"],
] as const;

type Design = {
  primary_color: string;
  accent_color: string;
  heading_font: string;
  body_font: string;
  hidden_sections: string[];
};

export function DesignForm({
  weddingId,
  design,
}: {
  weddingId: string;
  design: Design;
}) {
  const [state, formAction, pending] = useActionState(
    updateDesign.bind(null, weddingId),
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-border p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-medium">
          Primary colour
          <input name="primaryColor" type="color" defaultValue={design.primary_color} className="h-10 w-full" />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          Accent colour
          <input name="accentColor" type="color" defaultValue={design.accent_color} className="h-10 w-full" />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          Heading font
          <select name="headingFont" defaultValue={design.heading_font} className={inputClass}>
            <option value="serif">Serif</option>
            <option value="sans">Sans-serif</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm font-medium">
          Body font
          <select name="bodyFont" defaultValue={design.body_font} className={inputClass}>
            <option value="serif">Serif</option>
            <option value="sans">Sans-serif</option>
          </select>
        </label>
      </div>
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium">Hide sections</legend>
        {SECTION_LABELS.map(([value, label]) => (
          <label key={value} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="hiddenSections"
              value={value}
              defaultChecked={design.hidden_sections.includes(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-sm text-muted-foreground">
          Design saved.
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save design"}
      </Button>
    </form>
  );
}
