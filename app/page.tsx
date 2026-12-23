import SalaryCalculator from "@/components/SalaryCalculator";
import Link from "next/link";
import { FAQ_ITEMS } from "@/lib/faq";
import { ARTICLES } from "@/lib/articles";
import type { Metadata } from "next";

const SITE_URL = "https://rankmysalary.com";

export const metadata: Metadata = {
  title: "Salary Percentile Calculator by Job and State (2025 BLS Data)",
  description:
    "Enter your salary, job and state to see how your pay compares, using May 2025 wage data from the US Bureau of Labor Statistics. Free, with no sign-up.",
  alternates: { canonical: SITE_URL },
};

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "RankMySalary — Salary Percentile Calculator",
  "url": `${SITE_URL}`,
  "description":
    "Salary percentile calculator for 116 occupations in every US state, using May 2025 wage data from the Bureau of Labor Statistics.",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Any",
  "browserRequirements": "Requires JavaScript",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "creator": { "@type": "Organization", "name": "RankMySalary", "url": `${SITE_URL}` },
  "featureList": [
    "Salary percentile calculation for 116 occupation categories",
    "National and state-level salary rankings",
    "All 50 US states and Washington D.C.",
    "Shareable salary result cards",
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const ARTICLE_LIST = Object.entries(ARTICLES);

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div id="calculator">
        <SalaryCalculator />
      </div>

      {/* ── Reading ───────────────────────────────────────────────────────────
          An index, not a card grid: rules and type carry the structure, so
          nothing here competes with the calculator above it. */}
      <section
        id="salary-insights"
        aria-labelledby="insights-heading"
        className="max-w-[1080px] mx-auto px-5 pt-14 pb-24"
        style={{ borderTop: "1px solid var(--rule)" }}
      >
        <div className="mb-9 prose-measure">
          <h2 id="insights-heading" className="mb-2">
            Reading the numbers
          </h2>
          <p style={{ color: "var(--ink-muted)", fontSize: "0.98rem" }}>
            What a percentile actually tells you, how to use one in a pay
            conversation, and where this data comes from.
          </p>
        </div>

        <ul className="flex flex-col">
          {ARTICLE_LIST.map(([slug, card]) => (
            <li key={slug} style={{ borderTop: "1px solid var(--rule)" }}>
              <Link
                href={`/salary-insights/${slug}`}
                className="group grid md:grid-cols-[13rem_1fr] gap-x-8 gap-y-2 py-6 no-underline"
              >
                <span
                  className="label pt-1"
                  style={{ fontFamily: "var(--font-sans)", color: "var(--data)" }}
                >
                  {card.tag}
                </span>
                <span className="block">
                  <span
                    className="block text-[1.18rem] font-semibold leading-snug mb-1.5 group-hover:underline"
                    style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
                  >
                    {card.title}
                  </span>
                  <span
                    className="block text-[0.95rem] leading-relaxed"
                    style={{ color: "var(--ink-muted)", maxWidth: "62ch" }}
                  >
                    {card.description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

    </main>
  );
}
