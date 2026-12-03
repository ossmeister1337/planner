import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TripWorkspace } from "@/components/trip/TripWorkspace";
import { getMemberRole } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/session";
import { loadBundle } from "@/lib/data";
import { isUuid } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !(await getMemberRole(id, user.id))) return {};
  const bundle = await loadBundle(id);
  return { title: bundle?.trip.name };
}

export default async function TripPage({ params }: Params) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/trips/${id}`);

  const role = await getMemberRole(id, user.id);
  if (!role) notFound();
  const bundle = await loadBundle(id);
  if (!bundle) notFound();

  return (
    <TripWorkspace
      initial={bundle}
      access={{ tripId: id }}
      capabilities={{ canEdit: role !== "viewer", isOwner: role === "owner" }}
    />
  );
}
