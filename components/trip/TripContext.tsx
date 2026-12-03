"use client";

import { createContext, useContext } from "react";
import type { DayGroup } from "@/lib/days";
import type {
  AccessContext,
  Capabilities,
  Checklist,
  ChecklistItem,
  Stop,
  StopInput,
  Trip,
} from "@/lib/types";

export interface TripActions {
  saveStop(input: StopInput, stopId?: string): Promise<boolean>;
  deleteStop(stopId: string): Promise<void>;
  moveStop(stopId: string, direction: "up" | "down"): Promise<void>;
  saveNotes(stopId: string, notes: string): Promise<boolean>;
  createChecklist(title: string, stopId: string | null): Promise<boolean>;
  deleteChecklist(checklistId: string): Promise<void>;
  addItem(checklistId: string, text: string): Promise<boolean>;
  toggleItem(itemId: string, isDone: boolean): Promise<void>;
  deleteItem(itemId: string): Promise<void>;
  moveItem(itemId: string, direction: "up" | "down"): Promise<void>;
  openStopForm(opts: { date?: string; stop?: Stop }): void;
  showInTimeline(stopId: string): void;
}

export interface TripContextValue {
  trip: Trip;
  access: AccessContext;
  capabilities: Capabilities;
  stops: Stop[];
  days: DayGroup[];
  checklists: Checklist[];
  items: ChecklistItem[];
  pending: boolean;
  actions: TripActions;
}

export const TripContext = createContext<TripContextValue | null>(null);

export function useTrip(): TripContextValue {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used inside <TripWorkspace>");
  return ctx;
}
