import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "li";
  padded?: boolean;
};

/** Generic rounded container for stop cards, trip cards and summaries. */
export function Card({ as = "div", padded = true, className = "", ...rest }: CardProps) {
  // All variants share the same attribute set; narrow for the type checker.
  const Tag = as as "div";
  return (
    <Tag
      className={`rounded-2xl border border-slate-200/70 bg-white shadow-soft ${padded ? "p-4 sm:p-5" : ""} ${className}`}
      {...rest}
    />
  );
}
