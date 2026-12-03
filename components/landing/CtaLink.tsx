import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "ghost" | "white" | "outline";

const variants: Record<Variant, string> = {
  primary: "bg-accent-600 text-white shadow-sm hover:brightness-110",
  white: "bg-white text-accent-800 shadow-sm hover:brightness-105",
  ghost: "border border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/15",
  outline: "border border-slate-300 bg-white text-slate-800 hover:brightness-[0.98]",
};

type CtaLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: "sm" | "md" | "lg"; arrow?: boolean };

/**
 * Landing CTA: lifts 1px and brightens on hover, presses to 0.98, and the
 * arrow nudges right. Transform-only motion; disabled for reduced motion.
 */
export function CtaLink({ variant = "primary", size = "md", arrow = false, className = "", children, ...rest }: CtaLinkProps) {
  const sizes = { sm: "px-3.5 py-2 text-sm", md: "px-5 py-2.5 text-sm sm:text-base", lg: "px-6 py-3.5 text-base" };
  return (
    <Link
      className={`cta-btn focus-ring group inline-flex items-center justify-center gap-2 rounded-xl font-semibold ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
      {arrow && (
        <svg viewBox="0 0 20 20" className="cta-arrow h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M10.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4l3.3-3.3H4a1 1 0 1 1 0-2h9.6l-3.3-3.3a1 1 0 0 1 0-1.4Z" />
        </svg>
      )}
    </Link>
  );
}
