import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  OCCUPATION_BY_SLUG,
  STATE_BY_SLUG,
  SLUG_BY_STATE,
  SLUG_BY_KEY,
  ALIAS_TO_CANONICAL,
} from "@/lib/slugs";
import { getOccupationData, JOB_CATEGORIES, isTopCoded, getRankedStates, adjustForPrices, getPriceLevel } from "@/lib/blsData";
import { INDEX_STATE_PAGES } from "@/lib/site";
import { fmt, pct } from "@/lib/format";
import SalaryCalculator from "@/components/SalaryCalculator";
import FAQAccordion from "@/components/FAQAccordion";

export const dynamicParams = false;

export function generateStaticParams() {
  // Bottom-up: return all valid occupation × state combinations so Next.js
  // builds every state page at deploy time without needing a parent layout.tsx.
  return Object.keys(OCCUPATION_BY_SLUG).flatMap((occSlug) =>
    Object.keys(STATE_BY_SLUG).map((stateSlug) => ({
      "occupation-slug": occSlug,
      "state-slug": stateSlug,
    }))
  );
}

type Props = {
  params: Promise<{ "occupation-slug": string; "state-slug": string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { "occupation-slug": occSlug, "state-slug": stateSlug } = await params;
  const occ = OCCUPATION_BY_SLUG[occSlug];
  const st = STATE_BY_SLUG[stateSlug];
  if (!occ || !st) return {};

  const { national, state, stateIsEstimated } = getOccupationData(occ.key, st.code);
  const diff = pct(state.p50, national.p50).replace(/^[+-]/, "");
  const dir = state.p50 >= national.p50 ? "above" : "below";

  const source = stateIsEstimated
    ? "Our estimate, based on BLS wage data national data."
    : "BLS wage data, May 2025.";

  return {
    title: `${occ.label} Salary in ${st.name} — Percentile Rankings (2025)`,
    description: `The median ${occ.label} salary in ${st.name} is ${fmt(state.p50)}, ${diff} ${dir} the national median of ${fmt(national.p50)}. See the full percentile breakdown. ${source}`,
    alternates: {
      canonical: `https://rankmysalary.com/salary/${ALIAS_TO_CANONICAL[occSlug] ?? occSlug}/${stateSlug}`,
    },
    robots: { index: INDEX_STATE_PAGES && !stateIsEstimated, follow: true },
    openGraph: {
      title: `${occ.label} Salary in ${st.name} (2025)`,
      description: `Median: ${fmt(state.p50)} · ${diff} vs national`,
    },
  };
}

// Generates a unique ~100-word intro paragraph from live BLS data.
// Template variant is deterministic — same occupation+state always gets the same structure.
function generateStateIntro(
  occLabel: string,
  stName: string,
  national: { p50: number; p90: number },
  state: { p10: number; p25: number; p50: number; p75: number; p90: number; mean: number },
  stateRank: number,
  totalStates: number,
): string {
  // No published figure, so no rank to report.
  if (stateRank === 0) {
    return (
      `BLS does not publish a wage for ${occLabel} in ${stName}. Our estimate is a median of ` +
      `${fmt(state.p50)}, with the middle half between ${fmt(state.p25)} and ${fmt(state.p75)}. ` +
      `Nationally the published median is ${fmt(national.p50)}.`
    );
  }
  const absDiff = Math.round(Math.abs(((state.p50 - national.p50) / national.p50) * 100));
  const dir = state.p50 >= national.p50 ? "above" : "below";
  const diffPhrase =
    absDiff === 0
      ? `right at the national median of ${fmt(national.p50)}`
      : `${absDiff}% ${dir} the national median of ${fmt(national.p50)}`;
  const meanDir = state.mean >= state.p50 ? "above" : "below";

  function rankPhrase(): string {
    const q = Math.round(totalStates / 4);
    if (stateRank === 1) return "the single highest-paying state";
    if (stateRank <= 3) return "one of the three highest-paying states";
    if (stateRank <= q) return "in the top quartile of states";
    if (stateRank <= q * 2) return "in the upper half of states";
    if (stateRank <= q * 3) return "in the lower half of states";
    if (stateRank >= totalStates - 2) return "one of the lowest-paying states";
    return "in the bottom quartile of states";
  }

  // Hash of occupation + state names → deterministic variant 0–2
  const h =
    occLabel.length * 7 +
    stName.length * 13 +
    occLabel.charCodeAt(0) +
    stName.charCodeAt(0);
  const v = h % 3;

  if (v === 0) {
    return (
      `With a median annual salary of ${fmt(state.p50)}, ${occLabel} in ${stName} earn ` +
      `${diffPhrase}, ranking #${stateRank} out of ${totalStates} states for this occupation. ` +
      `This makes ${stName} ${rankPhrase()} in the US. The middle 50% of ${occLabel} in ` +
      `${stName} fall between ${fmt(state.p25)} and ${fmt(state.p75)} annually, while the ` +
      `top 10% take home more than ${fmt(state.p90)}. Entry-level positions typically start ` +
      `than ${fmt(state.p10)}. The mean wage of ${fmt(state.mean)} sits ${meanDir} the ` +
      `median, reflecting the shape of the wage distribution in this state. Use the ` +
      `calculator below to find your exact percentile within ${stName}'s distribution.`
    );
  }

  if (v === 1) {
    return (
      `${stName} ranks #${stateRank} out of ${totalStates} states for ${occLabel} salaries, ` +
      `making it ${rankPhrase()} for this occupation nationwide. The median salary of ` +
      `${fmt(state.p50)} is ${diffPhrase}. Salaries span a wide range: the 10th percentile ` +
      `starts at ${fmt(state.p10)}, the 75th percentile reaches ${fmt(state.p75)}, and the ` +
      `top 10% of earners clear ${fmt(state.p90)}. The state mean of ${fmt(state.mean)} ` +
      `sits ${meanDir} the median, reflecting the spread of high earners at the top of the ` +
      `distribution. Use the percentile calculator below to see exactly where your salary ` +
      `ranks among ${occLabel} in ${stName}.`
    );
  }

  // v === 2
  return (
    `In ${stName}, ${occLabel} earn a median salary of ${fmt(state.p50)} — ${diffPhrase}. ` +
    `${stName} ranks #${stateRank} among all ${totalStates} states for this occupation, ` +
    `putting it ${rankPhrase()}. Workers between the 25th and 75th percentile earn ` +
    `${fmt(state.p25)} to ${fmt(state.p75)} annually, while the top 10% in ${stName} earn ` +
    `more than ${fmt(state.p90)}, compared to the national 90th-percentile of ` +
    `${fmt(national.p90)}. The 10th percentile is ` +
    `${fmt(state.p10)}. Use the calculator below to benchmark your pay against ` +
    `${stName}'s complete wage distribution for this role.`
  );
}

function BenchmarkRow({ label, value }: { label: string; value: number }) {
  return (
    <tr className="border-b border-[color:var(--rule)] last:border-0">
      <td className="py-3 pr-4 text-sm text-[color:var(--ink-muted)]">{label}</td>
      <td className="py-3 text-sm font-semibold text-[color:var(--ink)] tabular-nums num">{fmt(value)}</td>
    </tr>
  );
}

export default async function StatePage({ params }: Props) {
  const { "occupation-slug": occSlug, "state-slug": stateSlug } = await params;
  const occ = OCCUPATION_BY_SLUG[occSlug];
  const st = STATE_BY_SLUG[stateSlug];
  if (!occ || !st) notFound();

  const { national, state, stateIsEstimated } = getOccupationData(occ.key, st.code);
  const topCoded = isTopCoded(state);

  const diffPct = pct(state.p50, national.p50);
  const diffSign = state.p50 >= national.p50 ? "above" : "below";

  // Rank among states with a published figure. 0 when this one is an estimate.
  const allStates = getRankedStates(occ.key).map((s) => ({
    code: s.code,
    name: s.name,
    slug: SLUG_BY_STATE[s.code] ?? "",
    median: s.data.p50,
  }));
  const stateRank = allStates.findIndex((s) => s.code === st.code) + 1;
  const adjusted = adjustForPrices(state.p50, st.code);
  const priceLevel = getPriceLevel(st.code);

  // 5 nearby states for "explore other states" links
  const rankIdx = stateRank - 1;
  const nearbyStates = stateRank === 0 ? [] : allStates
    .slice(Math.max(0, rankIdx - 2), rankIdx + 3)
    .filter((s) => s.code !== st.code)
    .slice(0, 4);

  // Top 5 highest-paying occupations in this state (excluding current occupation)
  const topOccupations = JOB_CATEGORIES
    .map((c) => {
      const d = getOccupationData(c.value, st.code);
      return {
        key: c.value,
        label: c.label,
        slug: SLUG_BY_KEY[c.value] ?? "",
        stateMedian: d.state.p50,
        vsNational: pct(d.state.p50, d.national.p50),
        estimated: d.stateIsEstimated,
      };
    })
    .filter((o) => o.key !== occ.key && o.slug && !o.estimated)
    .sort((a, b) => b.stateMedian - a.stateMedian)
    .slice(0, 5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://rankmysalary.com/" },
      { "@type": "ListItem", position: 2, name: `${occ.label} Salaries`, item: `https://rankmysalary.com/salary/${occSlug}` },
      { "@type": "ListItem", position: 3, name: st.name, item: `https://rankmysalary.com/salary/${occSlug}/${stateSlug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-[1100px] mx-auto">

        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <div className="relative px-6 pt-20 pb-10 text-center overflow-hidden">
          <div className="relative">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs text-[color:var(--ink-faint)] mb-4">
              <Link href="/" className="hover:text-[color:var(--ink-muted)] transition-colors">Home</Link>
              <span>/</span>
              <Link href={`/salary/${occSlug}`} className="hover:text-[color:var(--ink-muted)] transition-colors">
                {occ.label}
              </Link>
              <span>/</span>
              <span className="text-[color:var(--ink-muted)]">{st.name}</span>
            </nav>

            <h1
              className="font-black tracking-tight text-[color:var(--ink)] mb-3 leading-tight"
              style={{ fontSize: "clamp(26px, 4vw, 42px)" }}
            >
              {occ.label} Salary in {st.name}
              <span className="block text-[color:var(--ink-muted)] font-semibold mt-1" style={{ fontSize: "clamp(14px, 2vw, 19px)" }}>
                {stateIsEstimated
                  ? "Our estimate, based on BLS wage data"
                  : "BLS wage data, May 2025"}
              </span>
            </h1>

            {/* Comparison chip */}
            <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
                style={{ background: "var(--paper-sunk)", border: "1px solid var(--rule)" }}
              >
                <span className="text-[color:var(--ink-muted)]">{st.name} median:</span>
                <span className="text-[color:var(--ink)] font-bold">{fmt(state.p50)}</span>
              </div>
              <div
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold"
                style={{
                  background: "var(--data-soft)",
                  border: "1px solid color-mix(in srgb, var(--data) 25%, transparent)",
                  color: "var(--data)",
                }}
              >
                {diffPct.replace(/^[+-]/, "")} {diffSign} national median
              </div>
{stateRank > 0 && (
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
                style={{ background: "var(--data-soft)", border: "1px solid color-mix(in srgb, var(--data) 22%, transparent)", color: "var(--data)" }}
              >
                #{stateRank} of {allStates.length} states
              </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Estimate disclosure ───────────────────────────────────────────── */}
        {stateIsEstimated && (
          <div className="mx-4 md:mx-6 mb-6">
            <div
              className="rounded-xl p-4 flex gap-3"
              style={{ background: "var(--warn-soft)", border: "1px solid color-mix(in srgb, var(--warn) 30%, transparent)" }}
            >
              <svg className="w-5 h-5 shrink-0 mt-0.5" style={{ color: "var(--warn)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--warn)" }}>
                <strong className="font-semibold">These {st.name} figures are estimates.</strong>{" "}
                BLS does not publish this job for {st.name}, so we scaled its national wages by
                how {st.name} pay compares with the US overall. The national figures come
                straight from BLS.{" "}
                <Link href="/methodology" className="underline">
                  How we calculate this
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* ── Salary overview paragraph ─────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <p className="text-sm text-[color:var(--ink-muted)] leading-relaxed max-w-3xl">
            {generateStateIntro(
              occ.label,
              st.name,
              national,
              state,
              stateRank,
              allStates.length,
            )}
          </p>
          <p className="text-sm text-[color:var(--ink-muted)] leading-relaxed max-w-3xl mt-3">
            Prices in {st.name} run {Math.abs(priceLevel - 100).toFixed(1)}%{" "}
            {priceLevel >= 100 ? "above" : "below"} the US average, so that median buys about
            what {fmt(adjusted)} buys at average US prices.
          </p>
        </div>

        {/* ── Key stats strip ────────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6">
          <div className="panel p-6">
            <p className="label text-[color:var(--ink-muted)] mb-4">
              {occ.label} in {st.name}
            </p>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
              {[
                { label: "10th Pct", value: state.p10 },
                { label: "25th Pct", value: state.p25 },
                { label: "Median",   value: state.p50 },
                { label: "Mean",     value: state.mean },
                { label: "75th Pct", value: state.p75 },
                { label: "90th Pct", value: state.p90, capped: topCoded },
              ].map(({ label, value, capped }) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="label text-[color:var(--ink-muted)]">{label}</span>
                  <span className="text-base font-semibold text-[color:var(--ink)] tabular-nums num">
                    {fmt(value)}{capped ? "+" : ""}
                  </span>
                </div>
              ))}
            </div>
            {topCoded && (
              <p className="text-[11px] text-[color:var(--ink-muted)] mt-4 leading-relaxed">
                BLS does not publish wages above its reporting cap, so the 75th and 90th
                percentiles for this occupation both sit at the cap. The true top-decile wage is
                higher than shown and cannot be determined from public data.
              </p>
            )}
          </div>
        </div>

        {/* ── Two-column: calculator + benchmark ──────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Calculator pre-filled with occupation + state */}
          <div className="panel p-6">
            <h2 className="text-base mb-1">Check your own pay</h2>
            <p className="text-[13px] mb-5" style={{ color: "var(--ink-muted)" }}>
              Already filled in for {occ.label.toLowerCase()} in {st.name}.
            </p>
            <SalaryCalculator initialCategory={occ.key} initialState={st.code} embedded />
          </div>

          {/* State benchmark detail */}
          <div className="panel p-6">
            <h2 className="text-base mb-5">{st.name} wage range</h2>
            <table className="w-full mb-5">
              <tbody>
                <BenchmarkRow label="10th percentile" value={state.p10} />
                <BenchmarkRow label="25th percentile" value={state.p25} />
                <BenchmarkRow label="Median (50th)" value={state.p50} />
                <BenchmarkRow label="Mean (average)" value={state.mean} />
                <BenchmarkRow label="75th percentile" value={state.p75} />
                <BenchmarkRow label="90th percentile" value={state.p90} />
              </tbody>
            </table>

            {/* National comparison */}
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--paper-sunk)", border: "1px solid var(--rule)" }}
            >
              <p className="label text-[color:var(--ink-faint)] mb-3">Compared with national</p>
              {[
                { label: "Median", state: state.p50, nat: national.p50 },
                { label: "Mean",   state: state.mean, nat: national.mean },
                { label: "Top 10%", state: state.p90, nat: national.p90 },
              ].map(({ label, state: sv, nat: nv }) => {
                return (
                  <div key={label} className="flex items-center justify-between py-1.5 border-b border-[color:var(--rule)] last:border-0">
                    <span className="text-xs text-[color:var(--ink-muted)]">{label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[color:var(--ink)] tabular-nums">{fmt(sv)}</span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{
                          background: "var(--paper-sunk)",
                          color: "var(--ink-soft)",
                        }}
                      >
                        {pct(sv, nv)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Explore nearby-ranked states ──────────────────────────────────── */}
        {nearbyStates.length > 0 && (
          <div className="mx-4 md:mx-6 mb-6">
            <div className="panel p-6">
              <h2 className="text-sm font-semibold text-[color:var(--ink)] mb-5 tracking-wide">
                States that pay similarly
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {nearbyStates.map((s) => (
                  <Link
                    key={s.code}
                    href={`/salary/${occSlug}/${s.slug}`}
                    className="flex flex-col gap-1 p-4 rounded-xl transition-all duration-200 hover:bg-[color:var(--paper-sunk)] group"
                    style={{ background: "var(--paper-sunk)", border: "1px solid var(--rule)" }}
                  >
                    <span className="text-xs text-[color:var(--ink-muted)] font-medium">{s.name}</span>
                    <span className="text-base font-semibold text-[color:var(--ink)] tabular-nums num">{fmt(s.median)}</span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {pct(s.median, national.p50)} vs national
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[color:var(--rule)]">
                <Link
                  href={`/salary/${occSlug}`}
                  className="inline-flex items-center gap-2 text-sm text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors font-medium"
                >
                  ← View all states for {occ.label}
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ── Highest paying jobs in this state ────────────────────────── */}
        {topOccupations.length > 0 && (
          <div className="mx-4 md:mx-6 mb-6">
            <div className="panel p-6">
              <h2 className="text-sm font-semibold text-[color:var(--ink)] mb-5 tracking-wide">
                Highest-paying jobs in {st.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {topOccupations.map((o, i) => (
                  <Link
                    key={o.key}
                    href={`/salary/${o.slug}/${stateSlug}`}
                    className="flex flex-col gap-1.5 p-4 rounded-xl transition-all duration-200 group"
                    style={{ background: "var(--data-soft)", border: "1px solid var(--data-soft)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[color:var(--data)]">#{i + 1}</span>
                      <svg className="w-3.5 h-3.5 text-[color:var(--ink-faint)] group-hover:text-[color:var(--data)] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                      </svg>
                    </div>
                    <span className="text-xs font-semibold text-[color:var(--ink)] leading-tight">{o.label}</span>
                    <span className="text-sm font-semibold tabular-nums" style={{ fontFamily: "var(--font-sans)", color: "var(--ink)" }}>{fmt(o.stateMedian)}</span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {o.vsNational} vs national
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── State-specific FAQ ────────────────────────────────────────────── */}
        <div className="mx-4 md:mx-6 mb-16">
          <h2 className="text-xl font-bold text-[color:var(--ink)] mb-6">
            {occ.label} Salary in {st.name} — FAQ
          </h2>
          <FAQAccordion items={[
            {
              q: `What is the average ${occ.label} salary in ${st.name}?`,
              a: stateIsEstimated
                ? `The estimated median ${occ.label} salary in ${st.name} is ${fmt(state.p50)} per year, with an estimated mean of ${fmt(state.mean)}. These figures are derived by scaling BLS OES May 2025 national wages by a ${st.name} wage index — they are not published BLS state figures.`
                : `According to BLS OES May 2025 state data, the median ${occ.label} salary in ${st.name} is ${fmt(state.p50)} per year. The mean (average) is ${fmt(state.mean)}, which is ${state.mean > state.p50 ? "higher" : "lower"} than the median due to the distribution of wages in this state.`,
            },
            {
              q: `How does ${st.name} compare to the national average for ${occ.label}?`,
              a: stateIsEstimated
                ? `On our estimates, ${st.name} pays ${occ.label} ${diffPct.replace(/^[+-]/, "")} ${diffSign} the national median of ${fmt(national.p50)}. Because the estimate applies one wage index per state, this ranking reflects the state's overall wage level rather than conditions specific to this occupation.`
                : `${st.name} pays ${occ.label} ${diffPct.replace(/^[+-]/, "")} ${diffSign} the national median of ${fmt(national.p50)}. At ${fmt(state.p50)}, ${st.name} ranks #${stateRank} out of the ${allStates.length} states with a published figure (counting D.C.).`,
            },
            {
              q: `What is the highest salary a ${occ.label} can earn in ${st.name}?`,
              a: topCoded
                ? `Public BLS data cannot answer this precisely for ${occ.label}. BLS stops reporting wages above its cap, so both the 75th and 90th percentiles are shown at ${fmt(state.p90)}. The top 10% earn more than that, but how much more is not published.`
                : `The 90th percentile salary for ${occ.label} in ${st.name} is ${fmt(state.p90)} per year — meaning the top 10% of earners make more than this. Only a small fraction of ${occ.label} in ${st.name} exceed this figure.`,
            },
            {
              q: `What is an entry-level ${occ.label} salary in ${st.name}?`,
              a: `BLS does not split wages by experience. The 10th to 25th percentile, ${fmt(state.p10)} to ${fmt(state.p25)} a year in ${st.name}, is a reasonable stand-in for people starting out.`,
            },
          ]} />
        </div>

      </div>
    </>
  );
}
