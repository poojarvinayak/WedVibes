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
  "rani-pink": { primary: "#a3125b", accent: "#d4a017", headingFont: "serif", bodyFont: "sans" },
  "emerald-regal": { primary: "#0b3d2e", accent: "#e0b84c", headingFont: "serif", bodyFont: "sans" },
  "sunset-saffron": { primary: "#c2410c", accent: "#d61f69", headingFont: "serif", bodyFont: "sans" },
  "maharaja-maroon": { primary: "#5a0f1f", accent: "#e3b04b", headingFont: "serif", bodyFont: "sans" },
};

export type Petals = "marigold" | "rose" | "sparkle";

export const TEMPLATE_STYLES: Record<
  string,
  { hero: HeroArt; border: Motif; dark?: boolean; mantra?: string; petals?: Petals }
> = {
  "classic-ivory": { hero: "mandala", border: "paisley", petals: "sparkle" },
  "midnight-gold": { hero: "mandala", border: "lotus", dark: true, petals: "sparkle" },
  "garden-sage": { hero: "mandala", border: "lotus", petals: "rose" },
  "rani-pink": { hero: "mandala", border: "lotus", petals: "rose" },
  "emerald-regal": { hero: "peacock", border: "peacock", dark: true, petals: "sparkle" },
  "sunset-saffron": { hero: "mandala", border: "marigold", petals: "marigold" },
  "maharaja-maroon": {
    hero: "ganesha",
    border: "paisley",
    dark: true,
    petals: "marigold",
    mantra: "\u0965 \u0936\u094d\u0930\u0940 \u0917\u0923\u0947\u0936\u093e\u092f \u0928\u092e\u0903 \u0965",
  },
  "royal-peacock": {
    hero: "peacock",
    petals: "sparkle",
    border: "peacock",
    mantra: "\u0965 \u0936\u094d\u0930\u0940 \u0917\u0923\u0947\u0936\u093e\u092f \u0928\u092e\u0903 \u0965",
  },
  "shree-ganesh": {
    hero: "ganesha",
    border: "paisley",
    petals: "marigold",
    mantra: "\u0965 \u0936\u094d\u0930\u0940 \u0917\u0923\u0947\u0936\u093e\u092f \u0928\u092e\u0903 \u0965",
  },
  "mandala-marigold": {
    hero: "mandala",
    border: "marigold",
    petals: "marigold",
    mantra: "\u0965 \u0936\u0941\u092d \u0935\u093f\u0935\u093e\u0939 \u0965",
  },
};

export const DEFAULT_TEMPLATE = "classic-ivory";
