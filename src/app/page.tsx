import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Heart,
  Image as ImageIcon,
  LayoutTemplate,
  Sparkles,
} from "lucide-react";
import { FeatureCard } from "@/components/marketing/feature-card";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import {
  TemplatePreviewCard,
  type TemplatePreview,
} from "@/components/marketing/template-preview-card";

const features = [
  {
    icon: Heart,
    title: "Made personal",
    description:
      "Bring your details, words, and favourite moments together in one place that feels like you.",
  },
  {
    icon: LayoutTemplate,
    title: "A style that feels right",
    description:
      "Choose a thoughtfully designed starting point, then make the colours and details your own.",
  },
  {
    icon: CalendarDays,
    title: "Every detail, together",
    description:
      "Share the celebration schedule and venue information in one easy-to-open invitation.",
  },
];

const templates: TemplatePreview[] = [
  {
    name: "The Garden",
    description: "Soft botanicals, a little romance, and room to breathe.",
    mood: "Romantic & botanical",
    style: "garden",
  },
  {
    name: "The Heirloom",
    description: "An editorial keepsake with timeless, considered details.",
    mood: "Classic & considered",
    style: "heirloom",
  },
  {
    name: "The Modern",
    description: "Clean lines and a fresh canvas for your own story.",
    mood: "Minimal & modern",
    style: "modern",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your canvas",
    description:
      "Start with a design direction that feels close to the celebration you have in mind.",
  },
  {
    number: "02",
    title: "Make it yours",
    description:
      "Add your invitation details, schedule, venue, photos, and the words you want to share.",
  },
  {
    number: "03",
    title: "Share the joy",
    description:
      "Preview your invitation and share one simple link with the people you love.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-20 pt-16 sm:px-10 sm:pt-24 lg:px-16 lg:pb-28 lg:pt-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 -top-32 size-[34rem] rounded-full bg-[radial-gradient(circle,_rgba(227,195,181,0.42)_0%,_rgba(227,195,181,0)_68%)]"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <div className="max-w-2xl">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e8d9d3] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#80575b]">
                <Sparkles aria-hidden="true" className="size-4" />
                A little more you, in every detail
              </p>
              <h1 className="font-serif text-5xl leading-[1.06] tracking-[-0.045em] text-[#33292b] sm:text-6xl lg:text-7xl">
                Your day.
                <br />
                <span className="text-[#9b6266]">Your story.</span>
                <br />
                Beautifully invited.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-[#716568]">
                Create a wedding invitation website that feels like you. Bring
                your people, plans, and favourite moments together in one
                thoughtful place.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#68454c] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#52363c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c]"
                  href="#how-it-works"
                >
                  Find your starting point
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
                <a
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#d9c8c3] bg-white/70 px-6 text-sm font-semibold text-[#573f42] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c]"
                  href="#templates"
                >
                  Explore the styles
                </a>
              </div>
              <div className="mt-10 flex items-center gap-3 text-sm text-[#827478]">
                <span
                  aria-hidden="true"
                  className="flex -space-x-2 text-[#97686b]"
                >
                  <Heart className="size-5 fill-[#ead9d4] stroke-[#97686b]" />
                  <Heart className="mt-1 size-4 fill-[#f4e9e3] stroke-[#97686b]" />
                  <Heart className="size-5 fill-[#ead9d4] stroke-[#97686b]" />
                </span>
                Thoughtfully made for your once-in-a-lifetime kind of day
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[34rem]">
              <div
                aria-hidden="true"
                className="absolute inset-8 rounded-[3rem] bg-[#f0dfd7] blur-2xl"
              />
              <div className="relative aspect-[0.94]">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-7 bottom-4 top-12 rotate-[-7deg] rounded-[2rem] border border-white/80 bg-[#f0e2d9] shadow-[0_26px_70px_rgba(87,58,58,0.12)]"
                />
                <div className="absolute inset-x-10 bottom-8 top-8 rotate-[3deg] rounded-[2rem] border border-[#eadbd3] bg-[#fffdfa] p-5 shadow-[0_28px_70px_rgba(87,58,58,0.16)] sm:inset-x-14 sm:p-7">
                  <div className="flex h-full flex-col items-center justify-between overflow-hidden rounded-[1.4rem] border border-[#eee2dc] px-5 py-7 text-center sm:px-8 sm:py-9">
                    <div className="flex w-full items-center justify-between text-[9px] uppercase tracking-[0.2em] text-[#987c76] sm:text-[10px]">
                      <span>A day to remember</span>
                      <Heart
                        aria-hidden="true"
                        className="size-4 text-[#b77d7d]"
                      />
                    </div>
                    <div className="relative flex w-full flex-1 flex-col items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-5 top-1/2 h-36 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(ellipse,_rgba(217,183,165,0.34)_0%,_rgba(217,183,165,0)_72%)] sm:h-48"
                      />
                      <span className="relative font-serif text-3xl leading-tight text-[#63484a] sm:text-5xl">
                        A celebration
                        <br />
                        of love
                      </span>
                      <span className="relative mt-5 text-[9px] uppercase tracking-[0.24em] text-[#9b817b] sm:text-[10px]">
                        A little invitation, made personal
                      </span>
                      <span
                        aria-hidden="true"
                        className="relative mt-7 block h-px w-14 bg-[#d6b9aa]"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#987c76] sm:text-[10px]">
                      <span className="size-1 rounded-full bg-[#bd8a81]" />
                      Made with love, shared with everyone
                      <span className="size-1 rounded-full bg-[#bd8a81]" />
                    </div>
                  </div>
                </div>
                <div className="absolute -left-1 top-16 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-[0_14px_40px_rgba(87,58,58,0.1)] sm:flex">
                  <span className="grid size-10 place-items-center rounded-full bg-[#f5e9e2] text-[#94666a]">
                    <ImageIcon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-xs font-medium text-[#59474a]">
                    Your moments, beautifully kept
                  </span>
                </div>
                <div className="absolute -right-2 bottom-16 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-[0_14px_40px_rgba(87,58,58,0.1)] sm:-right-5">
                  <span className="grid size-10 place-items-center rounded-full bg-[#edf0e7] text-[#718064]">
                    <CalendarDays aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-xs font-medium text-[#59474a]">
                    All the details, in one place
                  </span>
                </div>
              </div>
            </div>
          </div>
          <a
            aria-label="Scroll to explore WedVibe"
            className="relative mx-auto mt-12 flex w-fit items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#9a8380] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#68454c] lg:mt-16"
            href="#features"
          >
            Discover WedVibe
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </section>

        <section
          aria-labelledby="features-heading"
          className="bg-white px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
          id="features"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a6669]">
                The lovely little details
              </p>
              <h2
                className="mt-4 font-serif text-4xl tracking-[-0.03em] text-[#33292b] sm:text-5xl"
                id="features-heading"
              >
                More than an invitation
              </h2>
              <p className="mt-5 text-base leading-7 text-[#716568]">
                A welcoming home for the details your guests need and the
                feeling you want them to remember.
              </p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-16">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="templates-heading"
          className="px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
          id="templates"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a6669]">
                  Find your feeling
                </p>
                <h2
                  className="mt-4 font-serif text-4xl tracking-[-0.03em] text-[#33292b] sm:text-5xl"
                  id="templates-heading"
                >
                  A first look at what&apos;s possible
                </h2>
              </div>
              <p className="max-w-md text-base leading-7 text-[#716568]">
                A few different design directions to make imagining your own
                invitation feel easy.
              </p>
            </div>
            <div className="mt-11 grid gap-5 md:grid-cols-3">
              {templates.map((template) => (
                <TemplatePreviewCard key={template.name} {...template} />
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-[#8d7a7b]">
              Preview concepts only — each invitation is personalized with
              your own details.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="how-heading"
          className="relative overflow-hidden bg-[#eee5df] px-6 py-20 sm:px-10 lg:px-16 lg:py-28"
          id="how-it-works"
        >
          <div
            aria-hidden="true"
            className="absolute -right-28 -top-36 size-96 rounded-full border border-[#ddc9c0]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-24 size-72 rounded-full border border-[#ddc9c0]"
          />
          <div className="relative mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e5e62]">
                Simple from the start
              </p>
              <h2
                className="mt-4 font-serif text-4xl tracking-[-0.03em] text-[#33292b] sm:text-5xl"
                id="how-heading"
              >
                Your invitation, in three lovely steps
              </h2>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3 lg:mt-16 lg:gap-12">
              {steps.map((step) => (
                <article className="border-t border-[#d8c4bb] pt-5" key={step.number}>
                  <span className="font-serif text-2xl text-[#a46f70]">
                    {step.number}
                  </span>
                  <h3 className="mt-5 font-serif text-2xl text-[#47383a]">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-[#716568]">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
