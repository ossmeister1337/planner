"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { findShareLink, resolveAccess } from "@/lib/access";
import { run, uuid, ValidationError } from "@/lib/action-utils";
import { getCurrentUser } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { t } from "@/lib/i18n";
import type { Permission, ShareLink } from "@/lib/types";

async function listLinks(tripId: string): Promise<ShareLink[]> {
  await resolveAccess({ tripId }, "owner");
  return query<ShareLink>(
    `select id, trip_id, token, permission, created_at, revoked_at
       from share_links where trip_id = $1 and revoked_at is null
      order by created_at desc`,
    [tripId],
  );
}

export async function listShareLinks(tripId: string) {
  return run(() => listLinks(uuid(tripId)));
}

export async function createShareLink(tripId: string, permission: Permission) {
  return run(async () => {
    if (permission !== "view" && permission !== "edit") throw new ValidationError(t.errors.invalid);
    const { userId } = await resolveAccess({ tripId: uuid(tripId) }, "owner");
    await query("insert into share_links (trip_id, token, permission, created_by) values ($1, $2, $3, $4)", [
      tripId,
      randomBytes(24).toString("base64url"),
      permission,
      userId,
    ]);
    return listLinks(tripId);
  });
}

export async function revokeShareLink(tripId: string, linkId: string) {
  return run(async () => {
    await resolveAccess({ tripId: uuid(tripId) }, "owner");
    await query("update share_links set revoked_at = now() where id = $1 and trip_id = $2", [uuid(linkId), tripId]);
    return listLinks(tripId);
  });
}

/** A signed-in visitor of a share link becomes a trip member (editor or viewer). */
export async function joinSharedTrip(token: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/share/${token}`)}`);

  const link = await findShareLink(token);
  if (!link) redirect(`/share/${encodeURIComponent(token)}`);

  // Insert, or upgrade viewer → editor; never downgrade an existing role.
  await query(
    `insert into trip_members (trip_id, user_id, role) values ($1, $2, $3)
     on conflict (trip_id, user_id) do update
       set role = case when trip_members.role = 'viewer' and excluded.role = 'editor' then 'editor' else trip_members.role end`,
    [link.trip_id, user.id, link.permission === "edit" ? "editor" : "viewer"],
  );
  redirect(`/trips/${link.trip_id}`);
}
