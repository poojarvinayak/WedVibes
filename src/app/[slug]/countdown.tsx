"use client";

import { useSyncExternalStore } from "react";

type CountdownEvent = { id: string; title: string; startsAt: string };

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

const getNow = () => Math.floor(Date.now() / 1000) * 1000;
const getServerNow = () => null;

export function Countdown({
  events,
  headingClass,
}: {
  events: CountdownEvent[];
  headingClass: string;
}) {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  if (now === null) return null;

  const next = events
    .map((e) => ({ ...e, time: Date.parse(e.startsAt) }))
    .filter((e) => e.time > now)
    .sort((a, b) => a.time - b.time)[0];
  if (!next) return null;

  const total = Math.floor((next.time - now) / 1000);
  const units = [
    ["Days", Math.floor(total / 86400)],
    ["Hours", Math.floor((total % 86400) / 3600)],
    ["Minutes", Math.floor((total % 3600) / 60)],
    ["Seconds", total % 60],
  ] as const;

  return (
    <section className="space-y-4" aria-label={`Countdown to ${next.title}`}>
      <h2 className={`text-3xl text-(--inv-head) ${headingClass}`}>
        Counting down to {next.title}
      </h2>
      <div className="grid grid-cols-4 gap-2">
        {units.map(([label, value]) => (
          <div key={label} className="inv-card py-3">
            <p className="text-3xl font-medium text-(--inv-head)">{value}</p>
            <p className="text-xs uppercase tracking-widest text-(--inv-muted)">
              {label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
