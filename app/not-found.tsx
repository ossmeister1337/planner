import { LinkButton } from "@/components/ui/PrimaryButton";
import { Logo } from "@/components/ui/Logo";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-md px-4 py-20 text-center">
      <Logo className="justify-center" />
      <h1 className="mt-8 text-2xl font-semibold">{t.common.notFound}</h1>
      <LinkButton href="/" className="mt-6">
        {t.common.backHome}
      </LinkButton>
    </main>
  );
}
