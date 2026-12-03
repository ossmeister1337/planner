"use client";

import { Card } from "@/components/ui/Card";
import { formatTime } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { Checklist } from "./Checklist";
import { NewChecklistForm } from "./NewChecklistForm";
import { useTrip } from "./TripContext";

export function ChecklistsPanel() {
  const { checklists, items, stops, days, capabilities, actions } = useTrip();
  const tripLists = checklists.filter((c) => !c.stop_id);
  const stopLists = checklists.filter((c) => c.stop_id);
  const itemsOf = (id: string) => items.filter((i) => i.checklist_id === id);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <section aria-labelledby="trip-lists" className="space-y-3">
        <h2 id="trip-lists" className="text-lg font-semibold">{t.checklist.tripLists}</h2>
        {capabilities.canEdit && (
          <Card>
            <NewChecklistForm stopId={null} />
          </Card>
        )}
        {tripLists.map((list) => (
          <Checklist key={list.id} checklist={list} items={itemsOf(list.id)} />
        ))}
        {tripLists.length === 0 && <p className="text-sm text-slate-500">{t.checklist.empty}</p>}
      </section>

      {stopLists.length > 0 && (
        <section aria-labelledby="stop-lists" className="space-y-3">
          <h2 id="stop-lists" className="text-lg font-semibold">{t.checklist.stopLists}</h2>
          {stopLists.map((list) => {
            const stop = stops.find((s) => s.id === list.stop_id);
            const day = days.find((d) => d.date === stop?.date);
            return (
              <div key={list.id}>
                {stop && (
                  <button
                    type="button"
                    onClick={() => actions.showInTimeline(stop.id)}
                    className="focus-ring mb-1.5 rounded text-sm text-accent-700 hover:underline"
                  >
                    {day ? `${t.day.label(day.index + 1)} · ` : ""}
                    {formatTime(stop.time) ? `${formatTime(stop.time)} · ` : ""}
                    {stop.place_name}
                  </button>
                )}
                <Checklist checklist={list} items={itemsOf(list.id)} />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
