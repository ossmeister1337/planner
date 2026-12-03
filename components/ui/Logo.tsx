export function Logo({ className = "", textClassName = "text-slate-900" }: { className?: string; textClassName?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#088577" />
        <path d="M10 8v16" stroke="#c9f6ec" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.1 5" />
        <circle cx="10" cy="9" r="2.6" fill="#fff" />
        <circle cx="10" cy="23" r="2.6" fill="#fff" />
        <path d="M15 9h8M15 16h6M15 23h8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className={`text-lg transition-colors duration-300 ${textClassName}`}>Tripline</span>
    </span>
  );
}
