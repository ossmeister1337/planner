import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "./supabase/admin";
import { createClient } from "./supabase/server";
import type { AccessContext, Permission, Role } from "./types";

export class AccessError extends Error {
  constructor(public code: "unauthorized" | "forbidden" | "notFound") {
    super(code);
  }
}

export type Need = "read" | "edit" | "owner";

export interface ResolvedAccess {
  db: SupabaseClient;
  userId: string | null;
  canEdit: boolean;
  isOwner: boolean;
  via: "member" | "token";
}

export interface ValidShareLink {
  id: string;
  trip_id: string;
  permission: Permission;
}

/** Look up a share token. Returns null when it doesn't exist or is revoked. */
export async function findShareLink(token: string): Promise<ValidShareLink | null> {
  if (!token || token.length < 16 || token.length > 128) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("share_links")
    .select("id, trip_id, permission, revoked_at")
    .eq("token", token)
    .maybeSingle();
  if (!data || data.revoked_at) return null;
  return { id: data.id, trip_id: data.trip_id, permission: data.permission };
}

/**
 * The single gate for every trip read/write done on the server.
 *
 * - Members use the user-scoped client, so RLS enforces access a second time.
 * - Share-token visitors get the service-role client, but only after the token
 *   is validated for *this* trip and permission. Callers must scope every query
 *   to `ctx.tripId`.
 */
export async function resolveAccess(ctx: AccessContext, need: Need): Promise<ResolvedAccess> {
  if (ctx.token) {
    if (need === "owner") throw new AccessError("forbidden");
    const link = await findShareLink(ctx.token);
    if (!link || link.trip_id !== ctx.tripId) throw new AccessError("notFound");
    const canEdit = link.permission === "edit";
    if (need === "edit" && !canEdit) throw new AccessError("forbidden");
    return { db: createAdminClient(), userId: null, canEdit, isOwner: false, via: "token" };
  }

  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) throw new AccessError("unauthorized");

  const { data: member } = await db
    .from("trip_members")
    .select("role")
    .eq("trip_id", ctx.tripId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!member) throw new AccessError("notFound");

  const role = member.role as Role;
  const canEdit = role === "owner" || role === "editor";
  const isOwner = role === "owner";
  if (need === "edit" && !canEdit) throw new AccessError("forbidden");
  if (need === "owner" && !isOwner) throw new AccessError("forbidden");
  return { db, userId: user.id, canEdit, isOwner, via: "member" };
}
