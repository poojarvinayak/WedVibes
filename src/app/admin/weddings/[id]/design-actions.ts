"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import type { EditState } from "./actions";
import { applyTemplateTheme } from "@/lib/template-theme";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLOR = /^#[0-9A-Fa-f]{6}$/;
const FONTS = ["serif", "sans"];
const SECTIONS = ["hero", "couple", "family", "events", "gallery", "venue", "countdown", "rsvp"];

export async function changeTemplate(
  weddingId: string,
  formData: FormData,
): Promise<void> {
  const { supabase } = await requireAdmin();
  const templateId = String(formData.get("templateId") ?? "");
  if (!UUID.test(weddingId) || !UUID.test(templateId)) return;

  const { error } = await supabase
    .from("weddings")
    .update({ template_id: templateId })
    .eq("id", weddingId);
  if (error) return;

  if (formData.get("applyTheme") === "on") {
    await applyTemplateTheme(supabase, weddingId, templateId);
  }

  revalidatePath(`/admin/weddings/${weddingId}`);
}

export async function updateDesign(
  weddingId: string,
  _prev: EditState,
  formData: FormData,
): Promise<EditState> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(weddingId)) return { error: "Invalid wedding." };

  const primary = String(formData.get("primaryColor") ?? "");
  const accent = String(formData.get("accentColor") ?? "");
  const headingFont = String(formData.get("headingFont") ?? "");
  const bodyFont = String(formData.get("bodyFont") ?? "");
  const hidden = formData
    .getAll("hiddenSections")
    .map(String)
    .filter((s) => SECTIONS.includes(s));

  if (!COLOR.test(primary) || !COLOR.test(accent)) {
    return { error: "Choose valid colours." };
  }
  if (!FONTS.includes(headingFont) || !FONTS.includes(bodyFont)) {
    return { error: "Choose valid fonts." };
  }

  const { error } = await supabase
    .from("wedding_design_settings")
    .update({
      primary_color: primary,
      accent_color: accent,
      heading_font: headingFont,
      body_font: bodyFont,
      hidden_sections: hidden,
    })
    .eq("wedding_id", weddingId);

  if (error) return { error: "Could not save the design. Please try again." };

  revalidatePath(`/admin/weddings/${weddingId}`);
  return { saved: true };
}
