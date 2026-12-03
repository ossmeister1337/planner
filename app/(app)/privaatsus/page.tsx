import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.legal.privacyTitle, alternates: { canonical: "/privaatsus" } };

export default function PrivacyPage() {
  return <LegalPage title={t.legal.privacyTitle} paragraphs={t.legal.privacy} />;
}
