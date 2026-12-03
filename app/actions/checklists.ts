"use server";

import { resolveAccess } from "@/lib/access";
import { run, str, uuid, ValidationError } from "@/lib/action-utils";
import { loadChecklists } from "@/lib/data";
import { query, queryOne } from "@/lib/db";
import { t } from "@/lib/i18n";
import type { AccessContext, ChecklistBundle } from "@/lib/types";

async function assertChecklistInTrip(tripId: string, checklistId: string) {
  const row = await queryOne("select id from checklists where id = $1 and trip_id = $2", [uuid(checklistId), tripId]);
  if (!row) throw new ValidationError(t.errors.notFound);
}

async function itemInTrip(tripId: string, itemId: string) {
  const row = await queryOne<{ id: string; checklist_id: string }>(
    `select i.id, i.checklist_id
       from checklist_items i join checklists c on c.id = i.checklist_id
      where i.id = $1 and c.trip_id = $2`,
    [uuid(itemId), tripId],
  );
  if (!row) throw new ValidationError(t.errors.notFound);
  return row;
}

export async function createChecklist(ctx: AccessContext, title: string, stopId: string | null) {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    if (stopId) {
      const stop = await queryOne("select id from stops where id = $1 and trip_id = $2", [uuid(stopId), ctx.tripId]);
      if (!stop) throw new ValidationError(t.errors.notFound);
    }
    await query("insert into checklists (trip_id, stop_id, title) values ($1, $2, $3)", [
      ctx.tripId,
      stopId,
      str(title, 120, { required: true }),
    ]);
    return loadChecklists(ctx.tripId);
  });
}

export async function deleteChecklist(ctx: AccessContext, checklistId: string) {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    await query("delete from checklists where id = $1 and trip_id = $2", [uuid(checklistId), ctx.tripId]);
    return loadChecklists(ctx.tripId);
  });
}

export async function addChecklistItem(ctx: AccessContext, checklistId: string, text: string) {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    await assertChecklistInTrip(ctx.tripId, checklistId);
    await query(
      `insert into checklist_items (checklist_id, text, sort_order)
       values ($1, $2, (select coalesce(max(sort_order), -1) + 1 from checklist_items where checklist_id = $1))`,
      [checklistId, str(text, 300, { required: true })],
    );
    return loadChecklists(ctx.tripId);
  });
}

export async function toggleChecklistItem(ctx: AccessContext, itemId: string, isDone: boolean) {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    const item = await itemInTrip(ctx.tripId, itemId);
    await query("update checklist_items set is_done = $2 where id = $1", [item.id, Boolean(isDone)]);
    return loadChecklists(ctx.tripId);
  });
}

export async function deleteChecklistItem(ctx: AccessContext, itemId: string) {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    const item = await itemInTrip(ctx.tripId, itemId);
    await query("delete from checklist_items where id = $1", [item.id]);
    return loadChecklists(ctx.tripId);
  });
}

export async function moveChecklistItem(ctx: AccessContext, itemId: string, direction: "up" | "down") {
  return run<ChecklistBundle>(async () => {
    await resolveAccess(ctx, "edit");
    const item = await itemInTrip(ctx.tripId, itemId);
    const ids = (
      await query<{ id: string }>(
        "select id from checklist_items where checklist_id = $1 order by sort_order, created_at",
        [item.checklist_id],
      )
    ).map((r) => r.id);
    const i = ids.indexOf(item.id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i !== -1 && j >= 0 && j < ids.length) {
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await query(
        `update checklist_items ci set sort_order = v.ord - 1
           from unnest($1::uuid[]) with ordinality as v(id, ord)
          where ci.id = v.id and ci.checklist_id = $2`,
        [ids, item.checklist_id],
      );
    }
    return loadChecklists(ctx.tripId);
  });
}
