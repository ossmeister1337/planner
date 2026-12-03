import type { Metadata } from "next";
import Link from "next/link";
import { joinSharedTrip } from "@/app/actions/share";
import { TripWorkspace } from "@/components/trip/TripWorkspace";
import { Card } from "@/components/ui/Card";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { findShareLink } from "@/lib/access";
import { loadBundle } from "@/lib/data";
import { t } from "@/lib/i18n";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

type Params = { params: Promise<{ token: string }> };

export const metadata: Metadata = { title: t.share.title, robots: { index: false, follow: false } };

export default async function SharedTripPage({ params }: Params) {
  const { token } = await params;
  const link = await findShareLink(token);
  const bundle = link ? await loadBundle(createAdminClient(), link.trip_id) : null;

  if (!link || !bundle) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Card className="text-center">
          <h1 className="text-xl font-semibold">{t.share.invalidTitle}</h1>
          <p className="mt-2 text-slate-600">{t.share.invalidText}</p>
        </Card>
      </div>
    );
  }

  const user = await getUser();
  let isMember = false;
  if (user) {
    const { data } = await createAdminClient()
      .from("trip_members")
      .select("role")
      .eq("trip_id", link.trip_id)
      .eq("user_id", user.id)
      .maybeSingle();
    isMember = Boolean(data && (data.role !== "viewer" || link.permission === "view"));
  }
  const canEdit = link.permission === "edit";
  const join = joinSharedTrip.bind(null, token);

  const banner = (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
      <span>{canEdit ? t.share.sharedBannerEdit : t.share.sharedBannerView}</span>
      {user ? (
        isMember ? (
          <Link href={`/trips/${link.trip_id}`} className="focus-ring rounded font-medium underline">
            {t.nav.myTrips} →
          </Link>
        ) : (
          <form action={join}>
            <PrimaryButton type="submit" size="sm" variant="secondary">
              {t.share.join}
            </PrimaryButton>
          </form>
        )
      ) : (
        <Link href={`/login?next=${encodeURIComponent(`/share/${token}`)}`} className="focus-ring rounded font-medium underline">
          {t.share.signInToJoin}
        </Link>
      )}
    </div>
  );

  return (
    <TripWorkspace
      initial={bundle}
      access={{ tripId: link.trip_id, token }}
      capabilities={{ canEdit, isOwner: false }}
      banner={banner}
    />
  );
}
