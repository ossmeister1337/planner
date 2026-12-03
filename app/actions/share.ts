"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { findShareLink, resolveAccess } from "@/lib/access";
import { run, uuid, ValidationError } from "@/lib/action-utils";
import { t } from "@/lib/i18n";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Permission, ShareLink } from "@/lib/types";

async function listLinks(tripId: string): Promise<ShareLink[]> {
  const { db } = await resolveAccess({ tripId }, "owner");
  const { data, error } = await db
    .from("share_links")
    .select("id, trip_id, token, permission, created_at, revoked_at")
    .eq("trip_id", tripId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ShareLink[];
}

export async function listShareLinks(tripId: string) {
  return run(() => listLinks(uuid(tripId)));
}

export async function createShareLink(tripId: string, permission: Permission) {
  return run(async () => {
    if (permission !== "view" && permission !== "edit") throw new ValidationError(t.errors.invalid);
    const { db, userId } = await resolveAccess({ tripId: uuid(tripId) }, "owner");
    const { error } = await db.from("share_links").insert({
      trip_id: tripId,
      token: randomBytes(24).toString("base64url"),
      permission,
      created_by: userId,
    });
    if (error) throw error;
    return listLinks(tripId);
  });
}

export async function revokeShareLink(tripId: string, linkId: string) {
  return run(async () => {
    const { db } = await resolveAccess({ tripId: uuid(tripId) }, "owner");
    const { error } = await db
      .from("share_links")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", uuid(linkId))
      .eq("trip_id", tripId);
    if (error) throw error;
    return listLinks(tripId);
  });
}

/** A signed-in visitor of a share link becomes a trip member (editor or viewer). */
export async function joinSharedTrip(token: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/share/${token}`)}`);

  const link = await findShareLink(token);
  if (!link) redirect(`/share/${encodeURIComponent(token)}`);

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("trip_members")
    .select("role")
    .eq("trip_id", link.trip_id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!existing) {
    await admin.from("trip_members").insert({
      trip_id: link.trip_id,
      user_id: user.id,
      role: link.permission === "edit" ? "editor" : "viewer",
    });
  } else if (existing.role === "viewer" && link.permission === "edit") {
    await admin.from("trip_members").update({ role: "editor" }).eq("trip_id", link.trip_id).eq("user_id", user.id);
  }
  redirect(`/trips/${link.trip_id}`);
}
