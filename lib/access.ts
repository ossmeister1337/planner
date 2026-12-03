import "server-only";
import { getCurrentUser } from "./auth/session";
import { isUuid, queryOne } from "./db";
import type { AccessContext, Permission, Role } from "./types";

export class AccessError extends Error {
  constructor(public code: "unauthorized" | "forbidden" | "notFound") {
    super(code);
  }
}

export type Need = "read" | "edit" | "owner";

export interface ResolvedAccess {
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
  if (typeof token !== "string" || token.length < 16 || token.length > 128) return null;
  return queryOne<ValidShareLink>(
    "select id, trip_id, permission from share_links where token = $1 and revoked_at is null",
    [token],
  );
}

export async function getMemberRole(tripId: string, userId: string): Promise<Role | null> {
  if (!isUuid(tripId)) return null;
  const row = await queryOne<{ role: Role }>(
    "select role from trip_members where trip_id = $1 and user_id = $2",
    [tripId, userId],
  );
  return row?.role ?? null;
}

/**
 * The single gate for every trip read/write done on the server.
 * Either the visitor is a signed-in member of the trip, or they hold a valid
 * share token for *this* trip with the needed permission. Callers must scope
 * every query to `ctx.tripId`.
 */
export async function resolveAccess(ctx: AccessContext, need: Need): Promise<ResolvedAccess> {
  if (!isUuid(ctx.tripId)) throw new AccessError("notFound");

  if (ctx.token) {
    if (need === "owner") throw new AccessError("forbidden");
    const link = await findShareLink(ctx.token);
    if (!link || link.trip_id !== ctx.tripId) throw new AccessError("notFound");
    const canEdit = link.permission === "edit";
    if (need === "edit" && !canEdit) throw new AccessError("forbidden");
    return { userId: null, canEdit, isOwner: false, via: "token" };
  }

  const user = await getCurrentUser();
  if (!user) throw new AccessError("unauthorized");
  const role = await getMemberRole(ctx.tripId, user.id);
  if (!role) throw new AccessError("notFound");

  const canEdit = role === "owner" || role === "editor";
  const isOwner = role === "owner";
  if (need === "edit" && !canEdit) throw new AccessError("forbidden");
  if (need === "owner" && !isOwner) throw new AccessError("forbidden");
  return { userId: user.id, canEdit, isOwner, via: "member" };
}
