import type { Metadata } from "next";
import { t } from "@/lib/i18n";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: t.auth.title };

function safeNext(next: string | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/trips";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string; error?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <LoginForm next={safeNext(sp.next)} initialMode={sp.mode === "signup" ? "signup" : "signin"} callbackError={Boolean(sp.error)} />
    </div>
  );
}
