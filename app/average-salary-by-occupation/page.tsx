import type { Metadata } from "next";
import Link from "next/link";
import { JOB_CATEGORIES, getOccupationData, hasRealNational } from "@/lib/blsData";
import { SLUG_BY_KEY } from "@/lib/slugs";
import { fmt } from "@/lib/format";
import SalaryCalculator from "@/components/SalaryCalculator";

const SITE_URL = "https://rankmysalary.com";

// BLS publishes no annual wage for one group (performers), so it is left out.
const rows = JOB_CATEGORIES.filter((cat) => hasRealNational(cat.value)).map((cat) => {
  const { national } = getOccupationData(cat.value, "AL");
  return {
    key: cat.value,
    label: cat.label,
    slug: SLUG_BY_KEY[cat.value] ?? "",
    p10: national.p10,
    median: national.p50,
    p90: national.p90,
  };
}).sort((a, b) => b.median - a.median);

const top = rows[0];
const bottom = rows[rows.length - 1];
const widest = [...rows].sort((a, b) => b.p90 / b.median - a.p90 / a.median)[0];
const software = rows.find((r) => r.key === "tech-software")!;

export const metadata: Metadata = {
  title: `Average Salary by Occupation: ${rows.length} Jobs Ranked (2025 BLS)`,
  description: `Median pay for ${rows.length} US occupations, ranked. ${top.label} lead at ${fmt(top.median)}; ${bottom.label} are lowest at ${fmt(bottom.median)}. BLS data, May 2025.`,
  alternates: { canonical: `${SITE_URL}/average-salary-by-occupation` },
  openGraph: {
    title: `Average Salary by Occupation: ${rows.length} Jobs Ranked`,
    description: `From ${fmt(bottom.median)} to ${fmt(top.median)}. BLS data, May 2025.`,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "US median salary by occupation, May 2025",
  description: `National median annual wages for ${rows.length} occupations, from the Bureau of Labor Statistics May 2025 estimates.`,
  url: `${SITE_URL}/average-salary-by-occupation`,
  creator: { "@type": "Organization", name: "RankMySalary" },
  isBasedOn: "https://www.bls.gov/oes/",
};

export default function AverageSalaryByOccupation() {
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
          <span className="text-[color:var(--ink-muted)]">Average Salary by Occupation</span>
        </nav>

        <span
          className="label"
          style={{ color: "var(--data)" }}
        >
          Salary data
        </span>

        <h1 className="text-4xl font-black text-[color:var(--ink)] mt-2 mb-4 leading-tight">
          Average Salary by Occupation
        </h1>

        <p className="text-[color:var(--ink-muted)] text-lg max-w-2xl leading-relaxed mb-8">
          {rows.length} occupations ranked by national median pay. Open any job to compare states.
        </p>

        <article className="max-w-2xl space-y-4 text-sm text-[color:var(--ink-muted)] leading-relaxed mb-10">
          <p>
            {top.label} earn the most, with a median of {fmt(top.median)}. That is{" "}
            {(top.median / bottom.median).toFixed(1)} times the {fmt(bottom.median)} median for{" "}
            {bottom.label}.
          </p>
          <p>
            A median hides how wide pay is inside one job. {software.label} run from{" "}
            {fmt(software.p10)} at the 10th percentile to {fmt(software.p90)} at the 90th. The
            widest top end belongs to {widest.label}, where the 90th percentile is{" "}
            {(widest.p90 / widest.median).toFixed(1)} times the median.
          </p>
        </article>

        {/* Occupation table */}
        <div
          className="rounded-xl overflow-hidden mb-4"
          style={{ border: "1px solid var(--rule)" }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr
                style={{
                  background: "var(--paper-sunk)",
                  borderBottom: "1px solid var(--rule)",
                }}
              >
                <th className="text-left px-5 py-3.5 text-[11.5px] font-semibold text-[color:var(--ink-muted)] w-12">
                  #
                </th>
                <th className="text-left px-5 py-3.5 text-[11.5px] font-semibold text-[color:var(--ink-muted)]">
                  Occupation
                </th>
                <th className="text-right px-5 py-3.5 text-[11.5px] font-semibold text-[color:var(--ink-muted)]">
                  Median
                </th>
                <th className="text-right px-5 py-3.5 text-[11.5px] font-semibold text-[color:var(--ink-muted)] hidden md:table-cell">
                  10th Pct
                </th>
                <th className="text-right px-5 py-3.5 text-[11.5px] font-semibold text-[color:var(--ink-muted)] hidden md:table-cell">
                  90th Pct
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={row.key}
                  style={{
                    borderBottom: "1px solid var(--paper-sunk)",
                    background:
                      i % 2 === 0 ? "var(--paper-sunk)" : "transparent",
                  }}
                  className="hover:bg-[color:var(--paper-sunk)] transition-colors"
                >
                  <td className="px-5 py-3 text-[color:var(--ink-faint)] tabular-nums text-xs">{i + 1}</td>
                  <td className="px-5 py-3">
                    {row.slug ? (
                      <Link
                        href={`/salary/${row.slug}`}
                        className="text-[color:var(--ink)] hover:text-[color:var(--data)] transition-colors font-medium"
                      >
                        {row.label}
                      </Link>
                    ) : (
                      <span className="text-[color:var(--ink)] font-medium">{row.label}</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-[color:var(--ink)] tabular-nums">
                    {fmt(row.median)}
                  </td>
                  <td className="px-5 py-3 text-right text-[color:var(--ink-muted)] tabular-nums hidden md:table-cell">
                    {fmt(row.p10)}
                  </td>
                  <td className="px-5 py-3 text-right text-[color:var(--ink-muted)] tabular-nums hidden md:table-cell">
                    {fmt(row.p90)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[color:var(--ink-faint)] mb-16">
          Source: BLS Occupational Employment and Wage Statistics, May 2025, national estimates.
        </p>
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
