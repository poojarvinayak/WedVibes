import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Streaming under Suspense would send HTTP 200 for unknown invitations, so the
// slug is checked here (before streaming starts) and a real 404 is returned.
async function missingInvitation(request: NextRequest) {
  const slug = request.nextUrl.pathname.slice(1);
  if (!SLUG.test(slug) || slug === "login") return false;

  const { url, publishableKey } = getSupabaseConfig();
  try {
    const res = await fetch(
      `${url}/rest/v1/weddings?select=id&slug=eq.${slug}&status=eq.published&limit=1`,
      {
        headers: { apikey: publishableKey, Authorization: `Bearer ${publishableKey}` },
        cache: "no-store",
      },
    );
    if (!res.ok) return false;
    const rows = (await res.json()) as unknown[];
    return rows.length === 0;
  } catch {
    return false;
  }
}

// Refreshes the Supabase session cookie and gates /admin behind sign-in.
// Authorization (admin role) is re-checked in server code and by RLS.
export async function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    if (await missingInvitation(request)) {
      return NextResponse.rewrite(new URL("/_missing/invitation", request.url));
    }
    return NextResponse.next();
  }

  const { url, publishableKey } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/:slug([a-z0-9-]+)"],
};
