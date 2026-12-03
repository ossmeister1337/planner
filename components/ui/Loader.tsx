import { t } from "@/lib/i18n";

export function Spinner({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={`animate-spin text-current ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Spinner or skeleton shown while data from Supabase or Google Maps loads. */
export function Loader({ variant = "spinner", label = t.common.loading, lines = 3 }: {
  variant?: "spinner" | "skeleton";
  label?: string;
  lines?: number;
}) {
  if (variant === "skeleton") {
    return (
      <div role="status" aria-live="polite" className="space-y-3">
        <span className="sr-only">{label}</span>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    );
  }
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-10 text-accent-600">
      <Spinner />
      <span className="text-sm text-slate-600">{label}</span>
    </div>
  );
}
