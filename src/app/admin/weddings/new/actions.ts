"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import type { FormState } from "@/app/login/actions";
import { applyTemplateTheme } from "@/lib/template-theme";

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function createWedding(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase } = await requireAdmin();

  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const brideName = String(formData.get("brideName") ?? "").trim();
  const groomName = String(formData.get("groomName") ?? "").trim();
  const templateId = String(formData.get("templateId") ?? "");

  if (!SLUG_PATTERN.test(slug) || slug.length > 63) {
    return {
      error: "Slug may contain only lowercase letters, numbers and hyphens.",
    };
  }
  if (!brideName || !groomName || brideName.length > 120 || groomName.length > 120) {
    return { error: "Enter both names (up to 120 characters each)." };
  }
  if (!templateId) {
    return { error: "Choose a template." };
  }

  const { data: newId, error } = await supabase.rpc("create_wedding_draft", {
    p_slug: slug,
    p_template_id: templateId,
    p_bride_name: brideName,
    p_groom_name: groomName,
  });

  if (error) {
    if (error.code === "23505") return { error: "That slug is already taken." };
    if (error.code === "23514") return { error: "That slug is reserved or invalid." };
    return { error: "Could not create the wedding. Please try again." };
  }

  if (newId) await applyTemplateTheme(supabase, newId, templateId);

  redirect("/admin");
}
