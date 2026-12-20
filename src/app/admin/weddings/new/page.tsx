import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { NewWeddingForm } from "./new-wedding-form";

export const metadata = { title: "New wedding" };

async function TemplateForm() {
  const { supabase } = await requireAdmin();
  const { data: templates } = await supabase
    .from("templates")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  return <NewWeddingForm templates={templates ?? []} />;
}

export default function NewWeddingPage() {
  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-12">
      <Link href="/admin" className="text-sm text-muted-foreground">
        ← Back to weddings
      </Link>
      <h1 className="font-serif text-3xl">New wedding</h1>
      <Suspense
        fallback={<p className="text-sm text-muted-foreground">Loading…</p>}
      >
        <TemplateForm />
      </Suspense>
    </main>
  );
}
