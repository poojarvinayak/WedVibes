import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <Suspense
      fallback={<p className="p-12 text-sm text-muted-foreground">Loading…</p>}
    >
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const { supabase } = await requireAdmin();
  const { data: weddings, error } = await supabase
    .from("weddings")
    .select("id, slug, status, created_at, couple_profiles(bride_name, groom_name)")
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <header className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Weddings</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/weddings/new"
            className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            New wedding
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Could not load weddings.
        </p>
      )}
      <ul className="divide-y divide-border rounded-lg border border-border">
        {weddings?.length === 0 && (
          <li className="p-4 text-sm text-muted-foreground">
            No weddings yet.
          </li>
        )}
        {weddings?.map((w) => {
          const couple = Array.isArray(w.couple_profiles)
            ? w.couple_profiles[0]
            : w.couple_profiles;
          return (
            <li key={w.id}>
              <Link
                href={`/admin/weddings/${w.id}`}
                className="flex items-center justify-between p-4 hover:bg-muted/50"
              >
                <div>
                  <p className="font-medium">
                    {couple
                      ? `${couple.bride_name} & ${couple.groom_name}`
                      : w.slug}
                  </p>
                  <p className="text-sm text-muted-foreground">/{w.slug}</p>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize">
                  {w.status}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
