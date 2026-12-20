import type { createClient } from "@/lib/supabase/server";
import { THEME_PRESETS } from "@/lib/templates";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Copies the template's colours and fonts into the wedding's design settings.
export async function applyTemplateTheme(
  supabase: Supabase,
  weddingId: string,
  templateId: string,
) {
  const { data: template } = await supabase
    .from("templates")
    .select("template_key")
    .eq("id", templateId)
    .maybeSingle();
  const preset = template ? THEME_PRESETS[template.template_key] : undefined;
  if (!preset) return;

  await supabase
    .from("wedding_design_settings")
    .update({
      primary_color: preset.primary,
      accent_color: preset.accent,
      heading_font: preset.headingFont,
      body_font: preset.bodyFont,
    })
    .eq("wedding_id", weddingId);
}
