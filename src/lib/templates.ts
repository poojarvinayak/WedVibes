export type Motif = "peacock" | "paisley" | "marigold" | "lotus";
export type HeroArt = "ganesha" | "peacock" | "mandala";

export const THEME_PRESETS: Record<
  string,
  { primary: string; accent: string; headingFont: "serif" | "sans"; bodyFont: "serif" | "sans" }
> = {
  "classic-ivory": { primary: "#68454c", accent: "#9b6266", headingFont: "serif", bodyFont: "sans" },
  "midnight-gold": { primary: "#2b3a63", accent: "#d4a63a", headingFont: "serif", bodyFont: "sans" },
  "garden-sage": { primary: "#3f5b45", accent: "#7a9a7e", headingFont: "serif", bodyFont: "sans" },
  "royal-peacock": { primary: "#0e5a6b", accent: "#c8962b", headingFont: "serif", bodyFont: "sans" },
  "shree-ganesh": { primary: "#8a1226", accent: "#c8962b", headingFont: "serif", bodyFont: "sans" },
  "mandala-marigold": { primary: "#b45309", accent: "#d97706", headingFont: "serif", bodyFont: "sans" },
};

export const TEMPLATE_STYLES: Record<
  string,
  { hero: HeroArt; border: Motif; dark?: boolean; mantra?: string }
> = {
  "classic-ivory": { hero: "mandala", border: "paisley" },
  "midnight-gold": { hero: "mandala", border: "lotus", dark: true },
  "garden-sage": { hero: "mandala", border: "lotus" },
  "royal-peacock": {
    hero: "peacock",
    border: "peacock",
    mantra: "\u0965 \u0936\u094d\u0930\u0940 \u0917\u0923\u0947\u0936\u093e\u092f \u0928\u092e\u0903 \u0965",
  },
  "shree-ganesh": {
    hero: "ganesha",
    border: "paisley",
    mantra: "\u0965 \u0936\u094d\u0930\u0940 \u0917\u0923\u0947\u0936\u093e\u092f \u0928\u092e\u0903 \u0965",
  },
  "mandala-marigold": {
    hero: "mandala",
    border: "marigold",
    mantra: "\u0965 \u0936\u0941\u092d \u0935\u093f\u0935\u093e\u0939 \u0965",
  },
};

export const DEFAULT_TEMPLATE = "classic-ivory";
