import type { LucideIcon } from "lucide-react";

type FeatureCardProps = {
  description: string;
  icon: LucideIcon;
  title: string;
};

export function FeatureCard({
  description,
  icon: Icon,
  title,
}: FeatureCardProps) {
  return (
    <article className="rounded-3xl border border-[#eee4df] bg-[#fcf9f7] p-7 sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl bg-[#f1e4df] text-[#895d61]">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h3 className="mt-6 font-serif text-2xl text-[#47383a]">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-[#716568]">{description}</p>
    </article>
  );
}
