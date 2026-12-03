import Link from "next/link";
import { t } from "@/lib/i18n";

export function LegalPage({ title, paragraphs }: { title: string; paragraphs: readonly string[] }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">{t.legal.updated}</p>
      <div className="mt-8 space-y-4 leading-relaxed text-slate-700">
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <Link href="/" className="focus-ring mt-10 inline-block rounded font-medium text-accent-700 hover:underline">
        ← {t.legal.back}
      </Link>
    </article>
  );
}
