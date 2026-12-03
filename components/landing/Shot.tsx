import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ReactNode } from "react";
import { DeviceFrame } from "./DeviceFrame";
import { DESKTOP, PHONE } from "./mockups/sizes";
import { ScaledViewport } from "./mockups/ScaledViewport";

/** Screenshot files written by `npm run screenshots` (public/screenshots/<name>.webp). */
export type ShotName =
  | "timeline-desktop"
  | "map-desktop"
  | "stop-expanded-desktop"
  | "costs-desktop"
  | "share-desktop"
  | "timeline-mobile"
  | "map-mobile";

const SIZES = {
  browser: { width: 1440, height: 900, sizes: "(min-width: 1024px) 640px, 100vw" },
  phone: { width: 390, height: 844, sizes: "(min-width: 1024px) 280px, 45vw" },
} as const;

export function screenshotExists(name: ShotName): boolean {
  return existsSync(path.join(process.cwd(), "public", "screenshots", `${name}.webp`));
}

interface ShotProps {
  name: ShotName;
  alt: string;
  frame: "browser" | "phone";
  /** Live mockup shown until the real screenshot exists. */
  mock: ReactNode;
  className?: string;
  priority?: boolean;
}

/**
 * Real screenshot in a device frame when it exists, otherwise a live mockup
 * built from the app's own components – the page never shows a broken image.
 */
export function Shot({ name, alt, frame, mock, className, priority = false }: ShotProps) {
  const size = SIZES[frame];
  if (screenshotExists(name)) {
    return (
      <DeviceFrame variant={frame} className={className}>
        <Image
          src={`/screenshots/${name}.webp`}
          alt={alt}
          width={size.width}
          height={size.height}
          sizes={size.sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          className="block h-auto w-full"
        />
      </DeviceFrame>
    );
  }
  const virtual = frame === "browser" ? DESKTOP : PHONE;
  return (
    <DeviceFrame variant={frame} className={className} mockLabel={alt}>
      <ScaledViewport width={virtual.width} height={virtual.height}>
        {mock}
      </ScaledViewport>
    </DeviceFrame>
  );
}
