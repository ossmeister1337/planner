import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  tone?: "dark" | "light";
}

export function SectionHeading({ id, eyebrow, title, subtitle, align = "center", tone = "dark" }: SectionHeadingProps) {
  const center = align === "center";
  return (
    <Reveal className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className={`text-sm font-semibold uppercase tracking-wider ${tone === "light" ? "text-accent-200" : "text-accent-700"}`}>{eyebrow}</p>
      <h2 id={id} className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${tone === "light" ? "text-white" : "text-slate-900"}`}>
        {title}
      </h2>
      {subtitle && <p className={`mt-4 text-lg leading-relaxed ${tone === "light" ? "text-white/80" : "text-slate-600"}`}>{subtitle}</p>}
    </Reveal>
  );
}
