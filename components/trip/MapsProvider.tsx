"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import type { ReactNode } from "react";
import { locale } from "@/lib/i18n";

export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";
export const hasMapsKey = MAPS_KEY.length > 0;

/** Loads the Google Maps JS API once for the whole trip workspace. */
export function MapsProvider({ children }: { children: ReactNode }) {
  if (!hasMapsKey) return <>{children}</>;
  return (
    <APIProvider apiKey={MAPS_KEY} language={locale.slice(0, 2)}>
      {children}
    </APIProvider>
  );
}
