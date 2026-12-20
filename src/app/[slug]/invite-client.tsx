"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const MusicContext = createContext<{ playing: boolean; toggle: () => void }>({
  playing: false,
  toggle: () => {},
});

// Wraps the invitation: opening overlay, music and the floating controls.
export function InviteShell({
  musicUrl,
  heading,
  children,
}: {
  musicUrl?: string;
  heading: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, open]);

  const toggle = useCallback(() => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => {});
    else el.pause();
  }, []);

  function openInvite() {
    setOpen(true);
    const el = audio.current;
    if (el) void el.play().catch(() => {});
  }

  return (
    <MusicContext.Provider value={{ playing, toggle }}>
      {musicUrl && (
        <audio
          ref={audio}
          src={musicUrl}
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {mounted && (
        <div className="inv-intro" data-open={open} aria-hidden={open}>
          {heading}
          <button type="button" className="inv-btn" onClick={openInvite} tabIndex={open ? -1 : 0}>
            Open invitation
          </button>
        </div>
      )}
      {children}
      <AutoScroll bottom={musicUrl ? "5.2rem" : "1.2rem"} />
      {musicUrl && <MusicButton />}
    </MusicContext.Provider>
  );
}

function MusicButton() {
  const { playing, toggle } = useContext(MusicContext);
  return (
    <button
      type="button"
      className="inv-fab"
      style={{ bottom: "1.2rem" }}
      data-on={playing}
      onClick={toggle}
      aria-label={playing ? "Pause music" : "Play music"}
      aria-pressed={playing}
    >
      {playing ? "❚❚" : "♪"}
    </button>
  );
}

const SPEEDS = [30, 60, 100];

function AutoScroll({ bottom }: { bottom: string }) {
  const [level, setLevel] = useState(0);
  const speed = level === 0 ? 0 : SPEEDS[level - 1];

  useEffect(() => {
    if (!speed) return;
    let raf = 0;
    let last = performance.now();
    let pos = window.scrollY;
    const stop = () => setLevel(0);
    const tick = (now: number) => {
      pos += ((now - last) / 1000) * speed;
      last = now;
      window.scrollTo(0, pos);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (pos >= max - 1) return stop();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      cancelAnimationFrame(raf);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [speed]);

  return (
    <button
      type="button"
      className="inv-fab"
      style={{ bottom }}
      data-on={level > 0}
      onClick={() => setLevel((l) => (l + 1) % (SPEEDS.length + 1))}
      aria-label={level === 0 ? "Start auto-scroll" : `Auto-scroll speed ${level}, tap to change`}
    >
      {level === 0 ? "▼ Auto" : "▼".repeat(level)}
    </button>
  );
}

// Fades content in as it enters the viewport; content stays visible without JS.
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls =
    state === "idle" ? "" : state === "hidden" ? "reveal" : "reveal in";
  return (
    <div ref={ref} className={`${cls} ${className}`}>
      {children}
    </div>
  );
}
