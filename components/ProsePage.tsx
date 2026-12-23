import Link from "next/link";

type Props = {
  title: string;
  subtitle?: string;
  updated?: string;
  children: React.ReactNode;
};

/**
 * Shared layout for informational / legal pages (About, Contact, Privacy,
 * Terms, Methodology). Keeps one consistent look and one place to change it.
 */
export default function ProsePage({ title, subtitle, updated, children }: Props) {
  return (
    <div className="max-w-[820px] mx-auto px-6 pt-16 pb-20">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[color:var(--ink-faint)] mb-5">
        <Link href="/" className="hover:text-[color:var(--ink-muted)] transition-colors">Home</Link>
        <span>/</span>
        <span className="text-[color:var(--ink-muted)]">{title}</span>
      </nav>

      <h1
        className="font-black tracking-tight text-[color:var(--ink)] mb-3 leading-tight"
        style={{ fontSize: "clamp(28px, 4vw, 40px)" }}
      >
        {title}
      </h1>

      {subtitle && (
        <p className="text-base text-[color:var(--ink-muted)] leading-relaxed mb-6">{subtitle}</p>
      )}

      {updated && (
        <p className="text-xs text-[color:var(--ink-faint)] mb-10">Last updated: {updated}</p>
      )}

      <div className="prose-custom flex flex-col gap-6">{children}</div>
    </div>
  );
}

/** Section heading used inside ProsePage. */
export function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="panel p-6">
      <h2 className="text-base font-bold text-[color:var(--ink)] mb-3">{heading}</h2>
      <div className="flex flex-col gap-3 text-sm text-[color:var(--ink-muted)] leading-relaxed">{children}</div>
    </section>
  );
}
