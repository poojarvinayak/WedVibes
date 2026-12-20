"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Slide = { id: string; url: string; alt: string };

const INTERVAL_MS = 3500;

export function GalleryCarousel({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      goTo((active + 1) % slides.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [active, paused, slides.length, goTo]);

  return (
    <div
      className="inv-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photo gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className="inv-carousel-track" onScroll={onScroll}>
        {slides.map((s, i) => (
          <figure
            key={s.id}
            className="inv-carousel-slide"
            aria-label={`${i + 1} of ${slides.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.url}
              alt={s.alt}
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
            />
          </figure>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="inv-dots" role="tablist" aria-label="Choose photo">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Photo ${i + 1}`}
              className="inv-dot"
              data-active={i === active}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
