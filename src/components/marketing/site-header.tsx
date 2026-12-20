import { Heart } from "lucide-react";
import Link from "next/link";

const links = [
  { href: "#features", label: "The experience" },
  { href: "#templates", label: "Styles" },
  { href: "#how-it-works", label: "How it works" },
];

export function SiteHeader() {
  return (
    <header
      className="relative z-10 border-b border-[#eee4df] bg-[#fcf8f6]/90 px-6 sm:px-10 lg:px-16"
      id="top"
    >
      <div className="mx-auto flex h-[4.75rem] max-w-7xl items-center justify-between gap-6">
        <Link
          aria-label="WedVibe home"
          className="flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c]"
          href="/"
        >
          <span className="grid size-9 place-items-center rounded-full bg-[#68454c] text-white">
            <Heart aria-hidden="true" className="size-4 fill-white/20" />
          </span>
          <span className="font-serif text-2xl font-semibold tracking-[-0.04em] text-[#47383a]">
            WedVibe
          </span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              className="text-sm text-[#716568] transition-colors hover:text-[#68454c] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c]"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#d9c8c3] bg-white/70 px-4 text-xs font-semibold text-[#573f42] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c] sm:px-5 sm:text-sm"
          href="#how-it-works"
        >
          Get inspired
        </a>
      </div>
    </header>
  );
}
