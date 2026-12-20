import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata = { title: "Admin sign in" };

async function ForbiddenNotice({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (error !== "forbidden") return null;

  return (
    <p role="alert" className="text-sm text-destructive">
      This account does not have admin access.
    </p>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-serif text-3xl">Admin sign in</h1>
      <Suspense>
        <ForbiddenNotice searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </main>
  );
}
