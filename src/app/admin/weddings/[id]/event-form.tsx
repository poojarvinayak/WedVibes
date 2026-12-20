"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { EditState } from "./actions";
import { addEvent, updateEvent } from "./event-actions";
import { toLocalInput } from "@/lib/format";

const initialState: EditState = {};
const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 font-normal";

export type EditableEvent = {
  id: string;
  title: string;
  event_type: string;
  starts_at: string;
  timezone: string;
  venue_name: string | null;
  venue_address: string | null;
  map_url: string | null;
};

export function EventForm({
  weddingId,
  event,
}: {
  weddingId: string;
  event?: EditableEvent;
}) {
  const [state, formAction, pending] = useActionState(
    event
      ? updateEvent.bind(null, weddingId, event.id)
      : addEvent.bind(null, weddingId),
    initialState,
  );

  return (
    <form
      action={formAction}
      className={
        event ? "space-y-3 p-4" : "space-y-3 rounded-lg border border-border p-4"
      }
    >
      <h3 className="font-medium">{event ? "Edit event" : "Add an event"}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="title" required maxLength={160} placeholder="Title (e.g. Wedding ceremony)" defaultValue={event?.title} className={inputClass} />
        <input name="eventType" required maxLength={50} placeholder="Type (e.g. ceremony)" defaultValue={event?.event_type} className={inputClass} />
        <input name="startsAt" type="datetime-local" required defaultValue={event ? toLocalInput(event.starts_at, event.timezone) : undefined} className={inputClass} />
        <input name="timezone" required defaultValue={event?.timezone ?? "Asia/Kolkata"} className={inputClass} />
        <input name="venueName" maxLength={200} placeholder="Venue name" defaultValue={event?.venue_name ?? ""} className={inputClass} />
        <input name="mapUrl" maxLength={2048} placeholder="Map link (https://…)" defaultValue={event?.map_url ?? ""} className={inputClass} />
      </div>
      <input name="venueAddress" maxLength={1000} placeholder="Venue address" defaultValue={event?.venue_address ?? ""} className={inputClass} />
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && (
        <p role="status" className="text-sm text-muted-foreground">
          {event ? "Event saved." : "Event added."}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : event ? "Save event" : "Add event"}
      </Button>
    </form>
  );
}
