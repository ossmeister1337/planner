import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { t } from "@/lib/i18n";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: t.auth.title };

function safeNext(next: string | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/trips";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  if (await getCurrentUser()) redirect(safeNext(sp.next));
  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <LoginForm next={safeNext(sp.next)} initialMode={sp.mode === "signup" ? "signup" : "signin"} />
    </div>
  );
}
