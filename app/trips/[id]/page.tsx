import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TripWorkspace } from "@/components/trip/TripWorkspace";
import { loadBundle } from "@/lib/data";
import type { Role } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return {};
  const supabase = await createClient();
  const { data } = await supabase.from("trips").select("name").eq("id", id).maybeSingle();
  return { title: data?.name ?? undefined };
}

export default async function TripPage({ params }: Params) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/trips/${id}`);

  // RLS ensures only members get rows back.
  const [bundle, { data: member }] = await Promise.all([
    loadBundle(supabase, id),
    supabase.from("trip_members").select("role").eq("trip_id", id).eq("user_id", user.id).maybeSingle(),
  ]);
  if (!bundle || !member) notFound();

  const role = member.role as Role;
  return (
    <TripWorkspace
      initial={bundle}
      access={{ tripId: id }}
      capabilities={{ canEdit: role !== "viewer", isOwner: role === "owner" }}
    />
  );
}
