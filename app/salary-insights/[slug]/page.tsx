import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import SalaryCalculator from "@/components/SalaryCalculator";
import { ARTICLES as ALL, type Article, type ArticleSlug as Slug } from "@/lib/articles";

const SITE_URL = "https://rankmysalary.com";

export const dynamicParams = false;

const ARTICLES: Record<Slug, Article> = ALL;

const RELATED: Record<Slug, Slug[]> = {
  "what-is-a-good-salary":       ["how-to-negotiate-salary", "salary-differences-by-state"],
  "how-to-negotiate-salary":     ["what-is-a-good-salary", "why-bls-data-is-reliable"],
  "highest-paying-occupations":  ["what-is-a-good-salary", "salary-differences-by-state"],
  "why-bls-data-is-reliable":    ["how-to-negotiate-salary", "highest-paying-occupations"],
  "salary-differences-by-state": ["what-is-a-good-salary", "highest-paying-occupations"],
};

// ── Next.js config ────────────────────────────────────────────────────────────
export function generateStaticParams() {
  return (Object.keys(ARTICLES) as Slug[]).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES[slug as Slug];
  if (!article) return {};
  return {
    title: `${article.title} | RankMySalary`,
    description: article.description,
    alternates: { canonical: `${SITE_URL}/salary-insights/${slug}` },
    openGraph: {
      title: article.title,
      description: article.description,
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function SalaryInsightPage({ params }: Props) {
  const { slug } = await params;
  const article = ARTICLES[slug as Slug];
  if (!article) notFound();

  const relatedSlugs = RELATED[slug as Slug] ?? [];
  const relatedArticles = relatedSlugs.map((s) => ({ slug: s, ...ARTICLES[s] }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: `${SITE_URL}/salary-insights/${slug}`,
    author: { "@type": "Person", name: "Zakee ul Hassan", url: `${SITE_URL}/about` },
    publisher: { "@type": "Organization", name: "RankMySalary" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-[1100px] mx-auto px-4 md:px-6 pt-14 pb-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[color:var(--ink-faint)] mb-8 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[color:var(--ink-muted)] transition-colors">Home</Link>
          <span>›</span>
          <Link href="/#salary-insights" className="hover:text-[color:var(--ink-muted)] transition-colors">
            Salary Insights
          </Link>
          <span>›</span>
          <span className="text-[color:var(--ink-muted)] truncate max-w-[200px]">{article.title}</span>
        </nav>

        {/* Article header */}
        <span
          className="label"
          style={{ color: "var(--data)" }}
        >
          {article.tag}
        </span>

        <h1 className="mt-2 mb-3 max-w-2xl">
          {article.title}
        </h1>

        <div className="flex items-center gap-3 mb-10">
          <span className="text-xs text-[color:var(--ink-muted)]">Wages: BLS, May 2025. Prices: BEA, 2025.</span>
        </div>

        {/* Article body */}
        <article className="max-w-2xl space-y-6 leading-relaxed mb-16">
          {article.sections.map((section, i) => (
            <div key={i}>
              {section.heading && (
                <h2 className="text-xl font-bold text-[color:var(--ink)] mb-3 mt-2">{section.heading}</h2>
              )}
              <p>{section.body}</p>
            </div>
          ))}
        </article>

        {/* Related articles */}
        {relatedArticles.length > 0 && (
          <div className="mb-16">
            <p className="label text-[color:var(--ink-faint)] mb-5">
              Related Guides
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/salary-insights/${rel.slug}`}
                  className="flex flex-col gap-2 p-5 rounded-xl transition-all duration-200 hover:border-blue-500/30"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <span
                    className="label"
                    style={{ color: "var(--data)" }}
                  >
                    {rel.tag}
                  </span>
                  <span className="text-sm font-semibold text-[color:var(--ink)] leading-snug">
                    {rel.title}
                  </span>
                  <span className="text-xs text-[color:var(--data)]">Read</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="max-w-[1080px] mx-auto px-5 mb-20" aria-labelledby="check-heading">
        <h2 id="check-heading" className="mb-5">Check your own pay</h2>
        <div className="panel p-6 max-w-[40rem]">
          <SalaryCalculator embedded />
        </div>
      </section>
    </>
  );
}
