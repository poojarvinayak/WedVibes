import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Redirects to a freshly signed URL for the cover image so share previews don't expire.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!SLUG.test(slug)) return new NextResponse(null, { status: 404 });

  const { url, publishableKey } = getSupabaseConfig();
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false },
  });

  const { data: wedding } = await supabase
    .from("weddings")
    .select("media_assets(storage_path, purpose)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  const cover = wedding?.media_assets.find((m) => m.purpose === "cover");
  if (!cover) return new NextResponse(null, { status: 404 });

  const { data } = await supabase.storage
    .from("wedding-media")
    .createSignedUrl(cover.storage_path, 3600);
  if (!data?.signedUrl) return new NextResponse(null, { status: 404 });

  return NextResponse.redirect(data.signedUrl, 302);
}
