import { Heart } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[#33292b] px-6 py-10 text-white sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Link
          aria-label="WedVibe home"
          className="flex w-fit items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          href="/"
        >
          <Heart aria-hidden="true" className="size-4 fill-[#d9a8a2] text-[#d9a8a2]" />
          <span className="font-serif text-xl tracking-[-0.03em]">WedVibe</span>
        </Link>
        <p className="text-sm text-white/65">
          A thoughtful little space for your once-in-a-lifetime kind of day.
        </p>
        <a
          className="w-fit rounded-sm text-sm text-white/75 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          href="#top"
        >
          Back to the top
        </a>
      </div>
    </footer>
  );
}
