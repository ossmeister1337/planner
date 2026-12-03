import type { Metadata, Viewport } from "next";
import { t } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${t.app.name} – ${t.app.tagline}`, template: `%s · ${t.app.name}` },
  description: t.landing.meta.description,
  openGraph: { siteName: t.app.name, locale: "et_EE", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#088577",
};

/** Root shell. The nav bar lives in app/(app)/layout.tsx; the landing page has its own header. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et">
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow"
        >
          {t.common.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
