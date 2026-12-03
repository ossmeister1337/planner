import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.legal.termsTitle, alternates: { canonical: "/tingimused" } };

export default function TermsPage() {
  return <LegalPage title={t.legal.termsTitle} paragraphs={t.legal.terms} />;
}
