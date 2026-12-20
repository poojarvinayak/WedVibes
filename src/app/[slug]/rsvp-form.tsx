"use client";

import { useActionState, useState } from "react";
import { submitRsvp, type RsvpState } from "./rsvp-actions";

const initialState: RsvpState = {};
const inputClass =
  "inv-input";

export function RsvpForm({
  weddingId,
  headingClass,
}: {
  weddingId: string;
  headingClass: string;
}) {
  const [guests, setGuests] = useState(1);
  const [state, formAction, pending] = useActionState(
    submitRsvp.bind(null, weddingId),
    initialState,
  );

  return (
    <section className="space-y-4">
      <h2 className={`text-3xl text-(--inv-head) ${headingClass}`}>RSVP</h2>
      {state.done ? (
        <p role="status" className="text-lg">
          Thank you! Your response has been sent.
        </p>
      ) : (
        <form action={formAction} className="space-y-4 text-left">
          <p className="text-center text-sm opacity-80">
            Kindly let us know if you can join us.
          </p>
          <div>
            <label htmlFor="rsvp-name" className="inv-label">Your name</label>
            <input id="rsvp-name" name="guestName" required maxLength={120} autoComplete="name" placeholder="Full name" className={inputClass} />
          </div>
          <fieldset className="inv-rsvp-choices">
            <legend className="inv-label">Will you attend?</legend>
            <label className="inv-choice">
              <input type="radio" name="attending" value="yes" required />
              <span>Joyfully attending</span>
            </label>
            <label className="inv-choice">
              <input type="radio" name="attending" value="no" />
              <span>Regretfully declining</span>
            </label>
          </fieldset>
          <div>
            <span className="inv-label" id="rsvp-guests-label">Number of guests</span>
            <div className="inv-stepper" role="group" aria-labelledby="rsvp-guests-label">
              <button type="button" aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))}>−</button>
              <output aria-live="polite">{guests}</output>
              <button type="button" aria-label="More guests" onClick={() => setGuests((g) => Math.min(10, g + 1))}>+</button>
              <input type="hidden" name="guestCount" value={guests} />
            </div>
          </div>
          <div>
            <label htmlFor="rsvp-message" className="inv-label">Message (optional)</label>
            <textarea id="rsvp-message" name="message" maxLength={1000} rows={3} placeholder="Share your wishes with the couple" className={inputClass} />
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          {state.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <button type="submit" disabled={pending} className="inv-btn inv-btn-block">
            {pending ? "Sending…" : "Send RSVP"}
          </button>
        </form>
      )}
    </section>
  );
}
