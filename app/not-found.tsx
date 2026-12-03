import { LinkButton } from "@/components/ui/PrimaryButton";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">{t.common.notFound}</h1>
      <LinkButton href="/trips" className="mt-6">
        {t.common.backToTrips}
      </LinkButton>
    </div>
  );
}
