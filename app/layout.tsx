import type { Metadata, Viewport } from "next";
import { NavBar } from "@/components/ui/NavBar";
import { t } from "@/lib/i18n";
import { getUser } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${t.app.name} – ${t.app.tagline}`, template: `%s · ${t.app.name}` },
  description: t.landing.pitch,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#088577",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  const navUser = user
    ? {
        username: (user.user_metadata?.username as string | undefined) ?? "",
        displayName: (user.user_metadata?.display_name as string | undefined) ?? null,
      }
    : null;

  return (
    <html lang="et">
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow"
        >
          Liigu sisu juurde
        </a>
        <NavBar user={navUser} />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
