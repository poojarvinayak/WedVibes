import { ArrowUpRight, Flower2, Heart, Sparkles } from "lucide-react";

export type TemplatePreview = {
  description: string;
  mood: string;
  name: string;
  style: "garden" | "heirloom" | "modern";
};

const styleClasses = {
  garden: {
    frame: "bg-[#f3eee7]",
    paper: "bg-[#fffdf8]",
    accent: "text-[#748064]",
    line: "bg-[#c6cfb7]",
    decoration: "bg-[#e1e8d8]",
  },
  heirloom: {
    frame: "bg-[#e9ded7]",
    paper: "bg-[#fbf6ee]",
    accent: "text-[#a16a66]",
    line: "bg-[#d5b6a7]",
    decoration: "bg-[#ead8ce]",
  },
  modern: {
    frame: "bg-[#e8e8e3]",
    paper: "bg-[#fafaf7]",
    accent: "text-[#596d69]",
    line: "bg-[#bac9c4]",
    decoration: "bg-[#dce4df]",
  },
};

const icons = {
  garden: Flower2,
  heirloom: Heart,
  modern: Sparkles,
};

export function TemplatePreviewCard({
  description,
  mood,
  name,
  style,
}: TemplatePreview) {
  const classes = styleClasses[style];
  const Icon = icons[style];

  return (
    <article className="group">
      <div
        aria-hidden="true"
        className={`relative aspect-[1.28] overflow-hidden rounded-[1.75rem] p-5 sm:p-7 ${classes.frame}`}
      >
        <div
          className={`relative mx-auto flex h-full max-w-[17rem] flex-col items-center justify-between overflow-hidden rounded-xl border border-black/5 px-5 py-5 text-center shadow-[0_12px_30px_rgba(62,48,42,0.08)] ${classes.paper}`}
        >
          <div className={`absolute -right-8 -top-10 size-28 rounded-full opacity-60 ${classes.decoration}`} />
          <div className="relative flex w-full justify-between text-[8px] uppercase tracking-[0.18em] text-[#8d7a78]">
            <span>With joy</span>
            <Icon className={`size-4 ${classes.accent}`} />
          </div>
          <div className="relative">
            <p className={`font-serif text-2xl leading-tight text-[#554448] ${style === "modern" ? "font-sans text-xl font-light tracking-wide" : ""}`}>
              A day
              <br />
              to celebrate
            </p>
            <span className={`mx-auto mt-4 block h-px w-10 ${classes.line}`} />
          </div>
          <p className="text-[8px] uppercase tracking-[0.17em] text-[#8d7a78]">
            Your story, your way
          </p>
        </div>
      </div>
      <div className="flex items-start justify-between gap-4 px-1 pt-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9b7270]">
            {mood}
          </p>
          <h3 className="mt-2 font-serif text-2xl text-[#47383a]">{name}</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[#716568]">
            {description}
          </p>
        </div>
        <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-[#e4d6d0] text-[#775459] transition-colors group-hover:bg-white">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </div>
    </article>
  );
}
