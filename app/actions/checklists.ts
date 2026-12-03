"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveAccess } from "@/lib/access";
import { run, str, uuid, ValidationError } from "@/lib/action-utils";
import { loadChecklists } from "@/lib/data";
import { t } from "@/lib/i18n";
import type { AccessContext, ChecklistBundle } from "@/lib/types";

async function assertChecklistInTrip(db: SupabaseClient, tripId: string, checklistId: string) {
  const { data } = await db
    .from("checklists")
    .select("id")
    .eq("id", uuid(checklistId))
    .eq("trip_id", tripId)
    .maybeSingle();
  if (!data) throw new ValidationError(t.errors.notFound);
}

async function itemInTrip(db: SupabaseClient, tripId: string, itemId: string) {
  const { data } = await db
    .from("checklist_items")
    .select("id, checklist_id, checklists!inner(trip_id)")
    .eq("id", uuid(itemId))
    .eq("checklists.trip_id", tripId)
    .maybeSingle();
  if (!data) throw new ValidationError(t.errors.notFound);
  return data as { id: string; checklist_id: string };
}

export async function createChecklist(ctx: AccessContext, title: string, stopId: string | null) {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    if (stopId) {
      const { data } = await db.from("stops").select("id").eq("id", uuid(stopId)).eq("trip_id", ctx.tripId).maybeSingle();
      if (!data) throw new ValidationError(t.errors.notFound);
    }
    const { error } = await db
      .from("checklists")
      .insert({ trip_id: ctx.tripId, stop_id: stopId, title: str(title, 120, { required: true }) });
    if (error) throw error;
    return loadChecklists(db, ctx.tripId);
  });
}

export async function deleteChecklist(ctx: AccessContext, checklistId: string) {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const { error } = await db.from("checklists").delete().eq("id", uuid(checklistId)).eq("trip_id", ctx.tripId);
    if (error) throw error;
    return loadChecklists(db, ctx.tripId);
  });
}

export async function addChecklistItem(ctx: AccessContext, checklistId: string, text: string) {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    await assertChecklistInTrip(db, ctx.tripId, checklistId);
    const { data: last } = await db
      .from("checklist_items")
      .select("sort_order")
      .eq("checklist_id", checklistId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error } = await db.from("checklist_items").insert({
      checklist_id: checklistId,
      text: str(text, 300, { required: true }),
      sort_order: (last?.sort_order ?? -1) + 1,
    });
    if (error) throw error;
    return loadChecklists(db, ctx.tripId);
  });
}

export async function toggleChecklistItem(ctx: AccessContext, itemId: string, isDone: boolean) {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const item = await itemInTrip(db, ctx.tripId, itemId);
    const { error } = await db.from("checklist_items").update({ is_done: Boolean(isDone) }).eq("id", item.id);
    if (error) throw error;
    return loadChecklists(db, ctx.tripId);
  });
}

export async function deleteChecklistItem(ctx: AccessContext, itemId: string) {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const item = await itemInTrip(db, ctx.tripId, itemId);
    const { error } = await db.from("checklist_items").delete().eq("id", item.id);
    if (error) throw error;
    return loadChecklists(db, ctx.tripId);
  });
}

export async function moveChecklistItem(ctx: AccessContext, itemId: string, direction: "up" | "down") {
  return run<ChecklistBundle>(async () => {
    const { db } = await resolveAccess(ctx, "edit");
    const item = await itemInTrip(db, ctx.tripId, itemId);
    const { data } = await db
      .from("checklist_items")
      .select("id, sort_order")
      .eq("checklist_id", item.checklist_id)
      .order("sort_order")
      .order("created_at");
    const ordered = [...(data ?? [])];
    const i = ordered.findIndex((x) => x.id === item.id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i !== -1 && j >= 0 && j < ordered.length) {
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      await Promise.all(
        ordered.map((x, idx) =>
          x.sort_order === idx ? null : db.from("checklist_items").update({ sort_order: idx }).eq("id", x.id),
        ),
      );
    }
    return loadChecklists(db, ctx.tripId);
  });
}
