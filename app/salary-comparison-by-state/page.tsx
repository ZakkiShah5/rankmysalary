import type { Metadata } from "next";
import Link from "next/link";
import {
  US_STATES,
  NATIONAL_ALL_OCCUPATIONS,
  getStateOverall,
  getPriceLevel,
  adjustForPrices,
} from "@/lib/blsData";
import { fmt, pct } from "@/lib/format";
import SalaryCalculator from "@/components/SalaryCalculator";

const SITE_URL = "https://rankmysalary.com";
const US_MEDIAN = NATIONAL_ALL_OCCUPATIONS.p50;

const byPay = Object.entries(US_STATES)
  .map(([code, name]) => {
    const wages = getStateOverall(code);
    return { code, name: code === "DC" ? "Washington, D.C." : name, ...wages, price: getPriceLevel(code), adjusted: adjustForPrices(wages.p50, code) };
  })
  .sort((a, b) => b.p50 - a.p50);

const adjustedRank = new Map(
  [...byPay].sort((a, b) => b.adjusted - a.adjusted).map((r, i) => [r.code, i + 1]),
);
const rows = byPay.map((r, i) => {
  const realRank = adjustedRank.get(r.code)!;
  return { ...r, rank: i + 1, realRank, move: i + 1 - realRank };
});

const top = rows[0];
const bottom = rows[rows.length - 1];
const riser = [...rows].sort((a, b) => b.move - a.move)[0];
const faller = [...rows].sort((a, b) => a.move - b.move)[0];

const summary =
  `Median pay is highest in ${top.name} (${fmt(top.p50)}) and lowest in ${bottom.name} (${fmt(bottom.p50)}). ` +
  `See how all 51 rank once local prices are counted.`;

export const metadata: Metadata = {
  title: "Median Salary by State, Before and After Cost of Living (2025)",
  description: summary,
  alternates: { canonical: `${SITE_URL}/salary-comparison-by-state` },
  openGraph: { title: "Median Salary by State, Before and After Cost of Living", description: summary },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "US median salary by state, before and after cost of living, 2025",
  description:
    "Wage percentiles for all occupations in 50 states and Washington, D.C. (BLS, May 2025), with medians adjusted by BEA Regional Price Parities for 2025.",
  url: `${SITE_URL}/salary-comparison-by-state`,
  creator: { "@type": "Organization", name: "RankMySalary" },
  isBasedOn: ["https://www.bls.gov/oes/", "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area"],
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "text/csv",
    contentUrl: `${SITE_URL}/data/state-pay-2025.csv`,
  },
};

export default function SalaryComparisonByState() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-[1080px] mx-auto px-5 pt-14 pb-14">
        <h1 className="mb-4 max-w-3xl">Which states pay the most, and where does pay go furthest?</h1>
        <p className="lede mb-4">
          Workers in {top.name} have the highest median pay in the country, at {fmt(top.p50)}.{" "}
          {bottom.name} has the lowest, at {fmt(bottom.p50)}. The US median is {fmt(US_MEDIAN)}.
        </p>
        <p className="mb-4" style={{ maxWidth: "68ch" }}>
          Local prices change the order. {riser.name} climbs from {ordinalWord(riser.rank)} to{" "}
          {ordinalWord(riser.realRank)} once cost of living is counted, because prices there are{" "}
          {Math.abs(100 - riser.price).toFixed(0)}% {riser.price < 100 ? "below" : "above"} the US
          average. {faller.name} drops from {ordinalWord(faller.rank)} to{" "}
          {ordinalWord(faller.realRank)}, with prices {Math.abs(100 - faller.price).toFixed(0)}%{" "}
          {faller.price < 100 ? "below" : "above"} average.
        </p>
        <p className="mb-10 text-sm" style={{ color: "var(--ink-muted)", maxWidth: "72ch" }}>
          These medians mix every job in a state, so they partly reflect which jobs are common
          there. To compare the same job across states, open it from the{" "}
          <Link href="/average-salary-by-occupation">list of occupations</Link>.
        </p>

        <div className="panel p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
            <h2 className="text-base">Median pay by state, all jobs</h2>
            <a href="/data/state-pay-2025.csv" className="text-sm" style={{ fontFamily: "var(--font-sans)" }}>
              Download the data (CSV)
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="table-data" style={{ minWidth: "42rem" }}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>State</th>
                  <th style={{ textAlign: "right" }}>Median pay</th>
                  <th style={{ textAlign: "right" }}>vs US</th>
                  <th style={{ textAlign: "right" }}>Prices (US = 100)</th>
                  <th style={{ textAlign: "right" }}>After cost of living</th>
                  <th style={{ textAlign: "right" }}>New rank</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.code}>
                    <td style={{ color: "var(--ink-muted)" }}>{r.rank}</td>
                    <td>{r.name}</td>
                    <td className="n">{fmt(r.p50)}</td>
                    <td style={{ textAlign: "right", color: "var(--ink-muted)" }}>{pct(r.p50, US_MEDIAN)}</td>
                    <td style={{ textAlign: "right", color: "var(--ink-muted)" }}>{r.price.toFixed(1)}</td>
                    <td className="n">{fmt(r.adjusted)}</td>
                    <td style={{ textAlign: "right" }}>
                      {r.realRank}
                      <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
                        {r.move === 0 ? " (same)" : r.move > 0 ? ` (up ${r.move})` : ` (down ${-r.move})`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs mt-4" style={{ color: "var(--ink-muted)" }}>
            Wages: BLS Occupational Employment and Wage Statistics, May 2025, all occupations.
            Prices: BEA Regional Price Parities, all items, 2025. You may reuse this table with a
            link to this page. <Link href="/methodology">How this is calculated</Link>
          </p>
        </div>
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

function ordinalWord(n: number): string {
  const s = n % 100;
  if (s >= 11 && s <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}
