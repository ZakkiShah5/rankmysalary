import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  OCCUPATION_BY_SLUG,
  SLUG_BY_STATE,
  ALIAS_TO_CANONICAL,
} from "@/lib/slugs";
import {
  getOccupationData,
  US_STATES,
  JOB_CATEGORIES,
  estimatePercentile,
  getStateOverallMedian,
  getRankedStates,
  hasRealNational,
  describePercentile,
  NATIONAL_ALL_OCCUPATIONS,
} from "@/lib/blsData";
import { fmt, pct } from "@/lib/format";
import SalaryCalculator from "@/components/SalaryCalculator";
import FAQAccordion from "@/components/FAQAccordion";

export const dynamicParams = false;

// ── Salary-check pages ────────────────────────────────────────────────────────
const SALARY_CHECK_AMOUNTS = [
  40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000,
  80000, 85000, 90000, 95000, 100000, 110000, 120000, 130000, 150000, 200000,
];
const SALARY_CHECK_RE = /^is-(\d+)-a-good-salary$/;

const OVERALL_PERCENTILES = NATIONAL_ALL_OCCUPATIONS;

function estimateNationalPercentile(salary: number): number {
  return estimatePercentile(salary, OVERALL_PERCENTILES);
}

// ── Occupation page content helpers ───────────────────────────────────────────
const NATIONAL_MEDIAN_ALL = OVERALL_PERCENTILES.p50;

type Wages = { p10: number; p25: number; p50: number; p75: number; p90: number; mean: number };

function generateOccupationIntro(occLabel: string, w: Wages): string {
  const gap = Math.round(((w.p50 - NATIONAL_MEDIAN_ALL) / NATIONAL_MEDIAN_ALL) * 100);
  const versus =
    gap === 0
      ? "the same as the median for all US workers"
      : `${Math.abs(gap)}% ${gap > 0 ? "above" : "below"} the ${fmt(NATIONAL_MEDIAN_ALL)} median for all US workers`;
  return (
    `Half of ${occLabel} in the US earn more than ${fmt(w.p50)} a year, ${versus}. ` +
    `The middle half earn between ${fmt(w.p25)} and ${fmt(w.p75)}, and one in ten earns over ${fmt(w.p90)}.`
  );
}

export function generateStaticParams() {
  const occSlugs = Object.keys(OCCUPATION_BY_SLUG).map((slug) => ({
    "occupation-slug": slug,
  }));
  const salarySlugs = SALARY_CHECK_AMOUNTS.map((amount) => ({
    "occupation-slug": `is-${amount}-a-good-salary`,
  }));
  return [...occSlugs, ...salarySlugs];
}

type Props = { params: Promise<{ "occupation-slug": string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { "occupation-slug": slug } = await params;

  const salaryMatch = SALARY_CHECK_RE.exec(slug);
  if (salaryMatch) {
    const amount = parseInt(salaryMatch[1], 10);
    const place = describePercentile(amount, OVERALL_PERCENTILES);
    const fmtAmount = fmt(amount);
    return {
      title: `Is ${fmtAmount} a Good Salary? Compared by Job and State`,
      description: `${fmtAmount} is ${place} of all US workers. See how it compares in 115 occupations and every state, using May 2025 BLS wage data.`,
      alternates: { canonical: `https://rankmysalary.com/salary/${slug}` },
      openGraph: {
        title: `Is ${fmtAmount} a Good Salary?`,
        description: `It is ${place} of all US workers.`,
      },
    };
  }

  const occ = OCCUPATION_BY_SLUG[slug];
  if (!occ) return {};
  const { national } = getOccupationData(occ.key, "CA");
  const canonicalSlug = ALIAS_TO_CANONICAL[slug] ?? slug;
  return {
    title: `${occ.label} Salary: Percentiles and Pay by State (2025 BLS)`,
    description: `${occ.label} earn a median of ${fmt(national.p50)} in the US; the top 10% earn over ${fmt(national.p90)}. Compare every state, before and after cost of living.`,
    alternates: { canonical: `https://rankmysalary.com/salary/${canonicalSlug}` },
    openGraph: {
      title: `${occ.label} Salary Percentiles (2025)`,
      description: `Median: ${fmt(national.p50)} · Top 10%: ${fmt(national.p90)} · BLS OES 2025`,
    },
  };
}

// ── Salary-check page content ─────────────────────────────────────────────────
function SalaryCheckContent({ amount, slug }: { amount: number; slug: string }) {
  const percentile = estimateNationalPercentile(amount);
  const fmtAmount = fmt(amount);
  const nationalMedian = NATIONAL_MEDIAN_ALL;
  const place = describePercentile(amount, OVERALL_PERCENTILES);
  const aboveNationalMedian = amount >= nationalMedian;
  const vsMedianPct = Math.round(Math.abs((amount - nationalMedian) / nationalMedian) * 100);

  // Occupation comparison
  const occData = JOB_CATEGORIES.filter((c) => hasRealNational(c.value)).map((c) => {
    const { national } = getOccupationData(c.value, "CA");
    return { label: c.label, median: national.p50, isAbove: amount >= national.p50 };
  }).sort((a, b) => b.median - a.median);
  const occAboveCount = occData.filter((o) => o.isAbove).length;

  // State comparison
  const stateData = Object.entries(US_STATES).map(([code, name]) => {
    const stateMedian = getStateOverallMedian(code);
    return { code, name, stateMedian, isAbove: amount >= stateMedian };
  }).sort((a, b) => b.stateMedian - a.stateMedian);
  const statesAboveCount = stateData.filter((s) => s.isAbove).length;

  // Article copy helpers
  const closestAbove = occData.filter((o) => o.isAbove).sort((a, b) => b.median - a.median).slice(0, 3);
  const closestBelow = occData.filter((o) => !o.isAbove).sort((a, b) => a.median - b.median).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Is ${fmtAmount} a Good Salary?`,
    description: `${fmtAmount} is ${place} of US workers nationally, based on BLS May 2025 data.`,
    url: `https://rankmysalary.com/salary/${slug}`,
    author: { "@type": "Organization", name: "RankMySalary" },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://rankmysalary.com/" },
      { "@type": "ListItem", position: 2, name: `Is ${fmtAmount} a Good Salary?`, item: `https://rankmysalary.com/salary/${slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="max-w-[1100px] mx-auto">

        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <div className="relative px-6 pt-20 pb-10 text-center overflow-hidden">
          <div className="relative">
            <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs text-[color:var(--ink-faint)] mb-4">
              <Link href="/" className="hover:text-[color:var(--ink-muted)] transition-colors">Home</Link>
              <span>/</span>
              <span className="text-[color:var(--ink-muted)]">Is {fmtAmount} a Good Salary?</span>
            </nav>
            <h1 className="font-black tracking-tight text-[color:var(--ink)] mb-3 leading-tight" style={{ fontSize: "clamp(28px, 4vw, 44px)" }}>
              Is {fmtAmount} a Good Salary?
            </h1>
            <p className="text-[color:var(--ink-muted)] text-base max-w-2xl mx-auto leading-relaxed">
              <strong className="text-[color:var(--ink)]">{fmtAmount}</strong> is{" "}
              <strong className="text-[color:var(--ink)]">{place}</strong> of all US workers,{" "}
              <span style={{ color: aboveNationalMedian ? "var(--data)" : "var(--ink-muted)" }}>
                {vsMedianPct}% {aboveNationalMedian ? "above" : "below"}
              </span>{" "}
              the national median of {fmt(nationalMedian)}.
            </p>
          </div>
        </div>

        {/* ── Key stats strip ────────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="flex flex-col gap-1">
                <span className="label text-[color:var(--ink-muted)]">{percentile >= 90 ? "Among all workers" : "Workers who earn less"}</span>
                <span className="text-2xl font-black text-[color:var(--ink)] tabular-nums">{percentile >= 90 ? "Top 10%" : `${percentile}%`}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label text-[color:var(--ink-muted)]">vs National Median</span>
                <span className="text-2xl font-black tabular-nums" style={{ color: aboveNationalMedian ? "var(--data)" : "var(--ink-muted)" }}>
                  {aboveNationalMedian ? "+" : "-"}{vsMedianPct}%
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label text-[color:var(--ink-muted)]">States where it beats the median</span>
                <span className="text-2xl font-black text-[color:var(--ink)] tabular-nums">{statesAboveCount}<span className="text-base font-semibold text-[color:var(--ink-muted)]">/51</span></span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label text-[color:var(--ink-muted)]">Jobs where it beats the median</span>
                <span className="text-2xl font-black text-[color:var(--ink)] tabular-nums">{occAboveCount}<span className="text-base font-semibold text-[color:var(--ink-muted)]">/{occData.length}</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Article ───────────────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <article className="panel p-7">
            <h2 className="text-xl font-bold text-[color:var(--ink)] mb-4 leading-snug">
              Is {fmtAmount} a Good Salary? What BLS Data Shows
            </h2>
            <div className="space-y-4 text-sm text-[color:var(--ink-muted)] leading-relaxed">
              <p>
                Half of all US workers earn less than{" "}
                <strong className="text-[color:var(--ink)]">{fmt(nationalMedian)}</strong> a year, so {fmtAmount} is{" "}
                <strong className="text-[color:var(--ink)]">
                  {vsMedianPct}% {aboveNationalMedian ? "above" : "below"}
                </strong>{" "}
                the middle of the whole workforce. That comparison mixes every job together, from
                surgeons to servers, so treat it as a starting point.
              </p>
              <p>
                It beats the median wage in{" "}
                <strong className="text-[color:var(--ink)]">{statesAboveCount} of 51</strong> states, counting D.C.
                State medians run from {fmt(getStateOverallMedian("MS"))} in Mississippi and{" "}
                {fmt(getStateOverallMedian("AR"))} in Arkansas to {fmt(getStateOverallMedian("WA"))} in
                Washington, {fmt(getStateOverallMedian("MA"))} in Massachusetts and{" "}
                {fmt(getStateOverallMedian("DC"))} in D.C. Prices differ too: see{" "}
                <Link href="/salary-comparison-by-state">pay by state after cost of living</Link>.
              </p>
              <p>
                Occupation matters as much as geography. {fmtAmount} is{" "}
                <strong className="text-[color:var(--ink)]">above the national median</strong> for{" "}
                <strong className="text-[color:var(--ink)]">{occAboveCount} of {occData.length}</strong> occupations we track.
                {closestAbove.length > 0 && (
                  <> This includes occupations like{" "}
                    {closestAbove.map((o, i) => (
                      <span key={o.label}>
                        <strong className="text-[color:var(--ink)]">{o.label}</strong> (median {fmt(o.median)})
                        {i < closestAbove.length - 1 ? ", " : ""}
                      </span>
                    ))}.
                  </>
                )}
                {closestBelow.length > 0 && (
                  <> For higher-paying roles like{" "}
                    {closestBelow.map((o, i) => (
                      <span key={o.label}>
                        <strong className="text-[color:var(--ink)]">{o.label}</strong> (median {fmt(o.median)})
                        {i < closestBelow.length - 1 ? ", " : ""}
                      </span>
                    ))}, {fmtAmount} falls below the typical midpoint.
                  </>
                )}
              </p>
              <p>
                Whether {fmtAmount} is a good salary ultimately depends on your specific occupation,
                state, experience level, and household cost of living. A{" "}
                <strong className="text-[color:var(--ink)]">percentile within your field</strong> is far more
                meaningful than a cross-occupation average. Use the calculator below to enter your job
                category and state and see exactly where you rank among peers in the same occupation.
              </p>
            </div>
          </article>
        </div>

        {/* ── Calculator ────────────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <h2 className="text-sm font-semibold text-[color:var(--ink)] mb-1 tracking-wide">
              See Your Exact Percentile by Occupation &amp; State
            </h2>
            <p className="text-xs text-[color:var(--ink-faint)] mb-5">Pre-filled with {fmtAmount} — select your job and state to rank yourself</p>
            <SalaryCalculator initialSalary={amount} embedded />
          </div>
        </div>

        {/* ── Occupation comparison ─────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <h2 className="text-sm font-semibold text-[color:var(--ink)] mb-1 tracking-wide">
              Is {fmtAmount} Above or Below Median by Occupation?
            </h2>
            <p className="text-xs text-[color:var(--ink-faint)] mb-5">
              {fmtAmount} is above the national median for {occAboveCount} of {occData.length} occupations.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[color:var(--rule)]">
                    <th className="py-2 pr-4 text-left label text-[color:var(--ink-faint)]">Occupation</th>
                    <th className="py-2 pr-4 text-right label text-[color:var(--ink-faint)]">Median Salary</th>
                    <th className="py-2 text-right label text-[color:var(--ink-faint)]">Your Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {occData.map((o) => (
                    <tr key={o.label} className="border-b border-[color:var(--rule)] hover:bg-[color:var(--paper-sunk)] transition-colors">
                      <td className="py-2 pr-4 text-sm text-[color:var(--ink)]">{o.label}</td>
                      <td className="py-2 pr-4 text-right text-sm font-semibold text-[color:var(--ink)] tabular-nums">{fmt(o.median)}</td>
                      <td className="py-2 text-right">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{
                            background: o.isAbove ? "var(--data-soft)" : "var(--paper-sunk)",
                            color: o.isAbove ? "var(--data)" : "var(--ink-muted)",
                          }}
                        >
                          {o.isAbove ? "↑ above" : "↓ below"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── State comparison ──────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-16">
          <div className="panel p-6">
            <h2 className="text-sm font-semibold text-[color:var(--ink)] mb-1 tracking-wide">
              Is {fmtAmount} Above or Below the State Median?
            </h2>
            <p className="text-xs text-[color:var(--ink-faint)] mb-5">
              Comparing {fmtAmount} to each state&apos;s overall median wage (BLS OES 2025, all occupations).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[color:var(--rule)]">
                    <th className="py-2 pr-4 text-left label text-[color:var(--ink-faint)]">State</th>
                    <th className="py-2 pr-4 text-right label text-[color:var(--ink-faint)]">State Median</th>
                    <th className="py-2 text-right label text-[color:var(--ink-faint)]">Your Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {stateData.map((s) => (
                    <tr key={s.code} className="border-b border-[color:var(--rule)] hover:bg-[color:var(--paper-sunk)] transition-colors">
                      <td className="py-2 pr-4 text-sm text-[color:var(--ink)]">{s.name}</td>
                      <td className="py-2 pr-4 text-right text-sm font-semibold text-[color:var(--ink)] tabular-nums">{fmt(s.stateMedian)}</td>
                      <td className="py-2 text-right">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{
                            background: s.isAbove ? "var(--data-soft)" : "var(--paper-sunk)",
                            color: s.isAbove ? "var(--data)" : "var(--ink-muted)",
                          }}
                        >
                          {s.isAbove ? "↑ above" : "↓ below"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}

export default async function OccupationPage({ params }: Props) {
  const { "occupation-slug": slug } = await params;

  const salaryMatch = SALARY_CHECK_RE.exec(slug);
  if (salaryMatch) {
    const amount = parseInt(salaryMatch[1], 10);
    if (!SALARY_CHECK_AMOUNTS.includes(amount)) notFound();
    return <SalaryCheckContent amount={amount} slug={slug} />;
  }

  const occ = OCCUPATION_BY_SLUG[slug];
  if (!occ) notFound();

  const { national } = getOccupationData(occ.key, "CA");
  const place = describePercentile(national.p50, OVERALL_PERCENTILES);
  const nationalIsReal = hasRealNational(occ.key);

  // Only states with a published BLS figure. See getRankedStates().
  const stateRows = getRankedStates(occ.key).map((r) => ({
    ...r,
    slug: SLUG_BY_STATE[r.code] ?? "",
    vs: pct(r.data.p50, national.p50),
  }));
  const missingStates = Object.entries(US_STATES)
    .filter(([code]) => !stateRows.some((r) => r.code === code))
    .map(([, name]) => name);
  const top5 = stateRows.slice(0, 5);
  const byBuyingPower = [...stateRows].sort((a, b) => b.adjusted - a.adjusted);
  const lowest = stateRows[stateRows.length - 1];

  const faqItems = [
    {
      q: `How much do ${occ.label} earn?`,
      a: nationalIsReal
        ? `The US median is ${fmt(national.p50)} a year and the average is ${fmt(national.mean)}, according to BLS wage data for May 2025. The middle half earn between ${fmt(national.p25)} and ${fmt(national.p75)}.`
        : `BLS publishes only hourly wages for this occupation, because many people in it do not work all year. Our figures are older estimates: a median of about ${fmt(national.p50)}.`,
    },
    {
      q: `How does that compare with other jobs?`,
      a: `The median for ${occ.label} is ${place} of all US workers. The median for every occupation combined is ${fmt(NATIONAL_MEDIAN_ALL)}.`,
    },
    ...(top5.length
      ? [
          {
            q: `Which state pays ${occ.label} the most?`,
            a: `${top5[0].name}, with a median of ${fmt(top5[0].data.p50)}. ${top5[1].name} (${fmt(top5[1].data.p50)}) and ${top5[2].name} (${fmt(top5[2].data.p50)}) follow. After adjusting for prices, ${byBuyingPower[0].code === top5[0].code ? `${top5[0].name} still comes first` : `${byBuyingPower[0].name} comes first`}, at ${fmt(byBuyingPower[0].adjusted)} in average US prices.`,
          },
        ]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://rankmysalary.com/" },
      { "@type": "ListItem", position: 2, name: `${occ.label} Salaries`, item: `https://rankmysalary.com/salary/${slug}` },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="max-w-[1100px] mx-auto">

        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <div className="relative px-6 pt-20 pb-10 text-center overflow-hidden">
          <div className="relative">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs text-[color:var(--ink-faint)] mb-4">
              <Link href="/" className="hover:text-[color:var(--ink-muted)] transition-colors">Home</Link>
              <span>/</span>
              <span className="text-[color:var(--ink-muted)]">{occ.label} Salaries</span>
            </nav>

            <h1 className="font-black tracking-tight text-[color:var(--ink)] mb-3 leading-tight" style={{ fontSize: "clamp(28px, 4vw, 44px)" }}>
              {occ.label} Salary
              <span className="block text-[color:var(--ink-muted)] font-semibold mt-1" style={{ fontSize: "clamp(15px, 2vw, 20px)" }}>
                {nationalIsReal ? "BLS wage data, May 2025" : "Estimates; BLS publishes no annual wage for this job"}
              </span>
            </h1>

            <p className="text-[color:var(--ink-muted)] text-base max-w-2xl mx-auto leading-relaxed">
              {generateOccupationIntro(occ.label, national)}
            </p>
          </div>
        </div>

        {/* ── Key stats strip ────────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
              {[
                { label: "10th Pct", value: national.p10 },
                { label: "25th Pct", value: national.p25 },
                { label: "Median",   value: national.p50 },
                { label: "Mean",     value: national.mean },
                { label: "75th Pct", value: national.p75 },
                { label: "90th Pct", value: national.p90 },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="label text-[color:var(--ink-muted)]">{label}</span>
                  <span className="text-base font-semibold text-[color:var(--ink)] tabular-nums num">{fmt(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Interactive calculator ─────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <h2 className="text-base mb-5">
              Check your own pay
            </h2>
            <SalaryCalculator initialCategory={occ.key} embedded />
          </div>
        </div>

        {/* ── Where pay goes furthest ───────────────────────────────────────── */}
        {top5.length > 0 && (
          <div className="mx-4 md:mx-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Highest pay",
                note: "Published median wage",
                rows: top5.map((r) => ({ ...r, value: r.data.p50 })),
              },
              {
                title: "Highest pay after cost of living",
                note: "Median in average US prices",
                rows: byBuyingPower.slice(0, 5).map((r) => ({ ...r, value: r.adjusted })),
              },
            ].map((list) => (
              <div key={list.title} className="panel p-6">
                <h2 className="text-base mb-1">{list.title}</h2>
                <p className="text-xs mb-4" style={{ color: "var(--ink-muted)" }}>{list.note}</p>
                <table className="table-data">
                  <tbody>
                    {list.rows.map((r) => (
                      <tr key={r.code}>
                        <td><Link href={`/salary/${slug}/${r.slug}`}>{r.name}</Link></td>
                        <td className="n">{fmt(r.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {/* ── Salary by state table ─────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-10">
          <div className="panel p-6">
            <h2 className="text-base mb-2">{occ.label} salary by state</h2>
            {stateRows.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                BLS does not publish state wages for this group as a whole, so there is no
                state ranking here. State results in the calculator are estimates.
              </p>
            ) : (
              <>
                <p className="text-sm mb-5" style={{ color: "var(--ink-muted)", maxWidth: "68ch" }}>
                  Median pay runs from {fmt(lowest.data.p50)} in {lowest.name} to{" "}
                  {fmt(top5[0].data.p50)} in {top5[0].name}. The last column shows what each
                  median buys at average US prices, so you can compare states fairly.
                </p>
                <div className="overflow-x-auto">
                  <table className="table-data" style={{ minWidth: "36rem" }}>
                    <thead>
                      <tr>
                        <th>State</th>
                        <th style={{ textAlign: "right" }}>Middle half earn</th>
                        <th style={{ textAlign: "right" }}>Median</th>
                        <th style={{ textAlign: "right" }}>vs US</th>
                        <th style={{ textAlign: "right" }}>After cost of living</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stateRows.map((r) => (
                        <tr key={r.code}>
                          <td><Link href={`/salary/${slug}/${r.slug}`}>{r.name}</Link></td>
                          <td style={{ textAlign: "right", color: "var(--ink-muted)" }}>
                            {fmt(r.data.p25)} to {fmt(r.data.p75)}
                          </td>
                          <td className="n">{fmt(r.data.p50)}</td>
                          <td style={{ textAlign: "right", color: "var(--ink-muted)" }}>{r.vs}</td>
                          <td className="n">{fmt(r.adjusted)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {missingStates.length > 0 && (
                  <p className="mt-4 text-xs" style={{ color: "var(--ink-muted)" }}>
                    Not published by BLS for this occupation: {missingStates.join(", ")}.
                  </p>
                )}
              </>
            )}
            <p className="mt-3 text-xs" style={{ color: "var(--ink-muted)" }}>
              Wages: BLS Occupational Employment and Wage Statistics, May 2025. Prices: BEA
              Regional Price Parities, 2025. <Link href="/methodology">How this is calculated</Link>
            </p>
          </div>
        </div>

        {/* ── Occupation-specific FAQ ───────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-16">
          <h2 className="mb-6">Common questions</h2>
          <FAQAccordion items={faqItems} />
        </div>

      </div>
    </>
  );
}
