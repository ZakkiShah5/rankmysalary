"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  JOB_CATEGORIES,
  JOB_CATEGORY_GROUPS,
  US_STATES,
  getOccupationData,
  estimatePercentile,
  describePercentile,
  getRankedStates,
  type PercentileData,
} from "@/lib/blsData";
import { SLUG_BY_KEY, SLUG_BY_STATE } from "@/lib/slugs";
import SearchableSelect from "@/components/SearchableSelect";
import GaugeArc from "@/components/GaugeArc";
import ShareButton from "@/components/ShareButton";
import FAQAccordion from "@/components/FAQAccordion";
import NationalDistribution from "@/components/NationalDistribution";
import PayReport from "@/components/PayReport";
import OfferSlot from "@/components/OfferSlot";
import { FAQ_ITEMS } from "@/lib/faq";
import { track } from "@/lib/track";

// ── Types ──────────────────────────────────────────────────────────────────────
interface Results {
  nationalPercentile: number;
  statePercentile: number;
  national: PercentileData;
  state: PercentileData;
  salary: number;
  stateName: string;
  categoryLabel: string;
  stateIsEstimated: boolean;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function ordinal(n: number) {
  const s = n % 100;
  if (s >= 11 && s <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

// A percentile is a position in a distribution, not a grade. The old version
// coloured results green/amber/red, which editorialised the number — a care
// worker at the 20th percentile was shown the same alarm red as an error.
// Every result now reads in the "you" colour; only the wording changes.
function standingFor(pct: number): string {
  if (pct >= 90) return "in the top tenth";
  if (pct >= 75) return "in the upper quarter";
  if (pct >= 60) return "above the midpoint";
  if (pct >= 40) return "around the midpoint";
  if (pct >= 25) return "below the midpoint";
  return "in the lower quarter";
}

// ── Animated counter ───────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1400) {
  const [val, setVal] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    if (!target) return; // nothing to animate; the zero case is derived below
    let start: number | null = null;
    const run = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setVal(Math.round(target * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(run);
    };
    rafRef.current = requestAnimationFrame(run);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);
  // Derived rather than written from the effect, so resetting to zero doesn't
  // need a setState during render-commit.
  return target ? val : 0;
}

// ── Benchmark bars ─────────────────────────────────────────────────────────────
function BenchmarkBars({
  data,
  salary,
  label,
}: {
  data: PercentileData;
  salary: number;
  label: string;
}) {
  const maxVal = Math.max(data.p90, salary) * 1.12;
  const userPct = Math.min((salary / maxVal) * 100, 99);

  const rows: { name: string; value: number }[] = [
    { name: "10th pct",  value: data.p10  },
    { name: "25th pct",  value: data.p25  },
    { name: "Median",    value: data.p50  },
    { name: "Mean",      value: data.mean },
    { name: "75th pct",  value: data.p75  },
    { name: "90th pct",  value: data.p90  },
  ];

  return (
    <div>
      <p className="label mb-5">{label}</p>
      <div className="flex flex-col gap-3.5">
        {rows.map((row) => {
          const barPct = (row.value / maxVal) * 100;
          const isAbove = salary >= row.value;
          return (
            <div key={row.name} className="flex items-center gap-3">
              <span
                className="w-20 shrink-0 text-xs text-right"
                style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}
              >
                {row.name}
              </span>
              <div className="flex-1 relative h-2.5" style={{ background: "var(--paper-sunk)" }}>
                <div
                  className="absolute inset-y-0 left-0"
                  style={{
                    width: `${barPct}%`,
                    background: "var(--data)",
                    transition: "width 0.6s cubic-bezier(0.16,1,0.3,1)",
                  }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[2px] h-[20px]"
                  style={{ left: `${userPct}%`, background: "var(--you)" }}
                />
              </div>
              <div className="w-[6.5rem] shrink-0 flex items-center justify-end gap-2">
                <span
                  className="text-xs font-semibold"
                  style={{ fontFamily: "var(--font-sans)", fontVariantNumeric: "tabular-nums", color: "var(--ink)" }}
                >
                  {fmt(row.value)}
                </span>
                <span
                  className="text-[10px] shrink-0 w-10 text-right"
                  style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}
                >
                  {isAbove ? "over" : "under"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="relative mt-1.5 ml-[5.75rem] mr-[7rem] h-4">
        <div
          className="absolute -translate-x-1/2 text-[11px] whitespace-nowrap"
          style={{ left: `${userPct}%`, fontFamily: "var(--font-sans)", color: "var(--you)", fontWeight: 600 }}
        >
          You, {fmt(salary)}
        </div>
      </div>
    </div>
  );
}

// ── Stat cards ─────────────────────────────────────────────────────────────────
function StatCard({ salary, data, label }: { salary: number; data: PercentileData; label: string }) {
  const text =
    salary < data.p10 ? "Under 10th" : salary > data.p90 ? "Over 90th" : ordinal(estimatePercentile(salary, data));
  return (
    <div className="flex-1 flex flex-col items-center gap-1.5 py-5 panel-sunk">
      <span
        className="text-[1.5rem] font-semibold leading-none"
        style={{ fontFamily: "var(--font-sans)", fontVariantNumeric: "tabular-nums", color: "var(--you)" }}
      >
        {text}
      </span>
      <span className="label">{label}</span>
    </div>
  );
}

// ── Field label ────────────────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block label mb-1.5">{children}</label>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
interface SalaryCalculatorProps {
  initialCategory?: string;
  initialState?: string;
  initialSalary?: number;
  /**
   * Set on pages that already have their own H1 and FAQ (occupation and state
   * pages). Without it the calculator repeats its whole hero and question list
   * inside the host page — two H1s, a duplicated intro and a duplicated FAQ on
   * every one of the ~6,000 data pages.
   */
  embedded?: boolean;
}

export default function SalaryCalculator({
  initialCategory = "",
  initialState = "",
  initialSalary,
  embedded = false,
}: SalaryCalculatorProps = {}) {
  const [salary, setSalary]       = useState(initialSalary ? String(initialSalary) : "");
  const [state, setState]         = useState(initialState);
  const [category, setCategory]   = useState(initialCategory);
  const [results, setResults]     = useState<Results | null>(null);
  const [error, setError]         = useState("");
  const [benchTab, setBenchTab]   = useState<"national" | "state">("national");
  const resultsRef                = useRef<HTMLDivElement>(null);

  // Top 4 highest-paying states for the current occupation (excluding selected state)
  const relatedStates = useMemo(() => {
    if (!results) return [];
    const occSlug = SLUG_BY_KEY[category] ?? "";
    if (!occSlug) return [];
    return getRankedStates(category)
      .filter((s) => s.code !== state)
      .slice(0, 4)
      .map((s) => ({ code: s.code, name: s.name, median: s.data.p50, slug: SLUG_BY_STATE[s.code] ?? "", occSlug }));
  }, [results, category, state]);

  const isReadyToCalculate = !!salary && !!state && !!category && !results;

  const displaySalary = salary
    ? new Intl.NumberFormat("en-US").format(parseInt(salary, 10) || 0)
    : "";

  function handleSalaryInput(e: React.ChangeEvent<HTMLInputElement>) {
    setSalary(e.target.value.replace(/[^0-9]/g, ""));
    setError("");
  }

  const calculate = useCallback(() => {
    const sal = parseInt(salary, 10);
    if (!salary || isNaN(sal) || sal <= 0) { setError("Enter a valid annual salary."); return; }
    if (!state)    { setError("Select your state."); return; }
    if (!category) { setError("Select your job category."); return; }

    const { national, state: stateData, stateIsEstimated } = getOccupationData(category, state);
    const nationalPercentile = estimatePercentile(sal, national);
    const statePercentile    = estimatePercentile(sal, stateData);
    const categoryLabel      = JOB_CATEGORIES.find((c) => c.value === category)?.label ?? category;

    setResults({
      nationalPercentile, statePercentile,
      national, state: stateData,
      salary: sal,
      stateName: US_STATES[state] ?? state,
      categoryLabel,
      stateIsEstimated,
    });
    setError("");
    track("calculate");

    setTimeout(() => {
      if (window.innerWidth < 768 && resultsRef.current) {
        resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);
  }, [salary, state, category]);

  const displayPct  = useCountUp(results?.nationalPercentile ?? 0);
  const isBelowP10  = results !== null && results.salary < results.national.p10;
  const isAboveP90  = results !== null && results.salary > results.national.p90;

  // ── Input form ─────────────────────────────────────────────────────────────
  const inputForm = (
    <div className="space-y-5">
      <div>
        <Label>Annual salary</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base pointer-events-none select-none" style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}>
            $
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={displaySalary}
            onChange={handleSalaryInput}
            onKeyDown={(e) => e.key === "Enter" && calculate()}
            placeholder="85,000"
            className="field pl-7 text-base font-semibold"
          />
        </div>
      </div>

      <div>
        <Label>Job category</Label>
        <SearchableSelect
          groups={JOB_CATEGORY_GROUPS}
          value={category}
          onChange={(v) => { setCategory(v); setError(""); }}
          placeholder="Search 116 occupations"
          hasError={!!error && !category}
        />
      </div>

      <div>
        <Label>State</Label>
        <div className="relative">
          <select
            value={state}
            onChange={(e) => { setState(e.target.value); setError(""); }}
            className="field text-sm appearance-none cursor-pointer pr-10"
          >
            <option value="">Select your state…</option>
            {Object.entries(US_STATES).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
          <svg
            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--ink-muted)" }}
            viewBox="0 0 20 20" fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      {error && (
        <p className="text-sm" style={{ fontFamily: "var(--font-sans)", color: "var(--you)" }}>{error}</p>
      )}

      <button
        onClick={calculate}
        className="btn btn-primary w-full"
      >
        Calculate my percentile
      </button>
    </div>
  );

  // ── Results hero ───────────────────────────────────────────────────────────
  const resultsHero = results && (
    <div ref={resultsRef} className="panel p-6 text-center anim-mark">
      <h2 className="sr-only">Your salary ranking</h2>

      <div className="relative w-full max-w-[17rem] mx-auto -mb-2">
        <GaugeArc
          percentile={results.nationalPercentile}
          color="var(--you)"
          colorDim="var(--paper-sunk)"
        />
      </div>

      {isBelowP10 ? (
        <div className="note mb-4 px-4 py-3.5 text-sm text-left" style={{ fontFamily: "var(--font-sans)" }}>
          <strong className="block mb-1 font-semibold">Below the published range</strong>
          {fmt(results.salary)} sits under the 10th percentile for{" "}
          {results.categoryLabel}, which BLS reports at{" "}
          {fmt(results.national.p10)}. There is no anchor below that point, so a
          precise percentile can&apos;t be calculated here.
        </div>
      ) : isAboveP90 ? (
        <div className="mb-6">
          <p className="mb-1" style={{ fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: "2.4rem", lineHeight: 1.1, color: "var(--you)" }}>
            Top 10%
          </p>
          <p className="text-[1.02rem]">
            You earn more than the 90th percentile for {results.categoryLabel} in the US, which
            is {fmt(results.national.p90)}.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-1">
            <span
              className="leading-none"
              style={{
                fontFamily: "var(--font-sans)",
                fontVariantNumeric: "tabular-nums",
                fontWeight: 600,
                fontSize: "clamp(3.4rem, 9vw, 4.5rem)",
                color: "var(--you)",
                letterSpacing: "-0.03em",
              }}
            >
              {displayPct}
            </span>
            <span
              className="align-super"
              style={{ fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: "1.9rem", color: "var(--you)" }}
            >
              {ordinal(displayPct).replace(String(displayPct), "")}
            </span>
          </div>

          <p className="text-[1.02rem] mb-1" style={{ color: "var(--ink)" }}>
            You earn more than about {results.nationalPercentile}% of{" "}
            {results.categoryLabel} in the US
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--ink-muted)" }}>
            That puts you {standingFor(results.nationalPercentile)}.
          </p>
        </>
      )}

      <div className="flex gap-3">
        <StatCard salary={results.salary} data={results.national} label="Nationally" />
        <StatCard
          salary={results.salary}
          data={results.state}
          label={results.stateIsEstimated ? `${results.stateName} (estimate)` : results.stateName}
        />
      </div>

      <div className="you-chip mt-4 inline-flex items-center gap-2 px-3 py-1.5 text-sm">
        <span style={{ opacity: 0.75 }}>Your salary</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(results.salary)}</span>
      </div>

      {/* Share / Download — inside the results card */}
      <div className="mt-5 pt-5 rule-top">
        <ShareButton
          data={{
            nationalPercentile: results.nationalPercentile,
            position:           describePercentile(results.salary, results.national),
            categoryLabel:      results.categoryLabel,
          }}
        />
      </div>
    </div>
  );

  // ── Empty state — right column before calculate ────────────────────────────
  const emptyState = (
    <div
      className="hidden md:flex panel-sunk p-8 items-center justify-center"
      style={{ minHeight: "420px" }}
    >
      <p className="max-w-[20rem] text-sm" style={{ color: "var(--ink-soft)" }}>
        {isReadyToCalculate
          ? "Ready. Calculate to see where you land."
          : "Your occupation has its own wage range, usually quite unlike the national one. Fill in the form and yours appears here, with your position marked."}
      </p>
    </div>
  );

  return (
    <div className={embedded ? "" : "max-w-[1080px] mx-auto"}>

      {!embedded && (
      <>
      {/* ── Hero ──────────────────────────────────────────────────────────────
          The subject here is a wage distribution and your place in it, so the
          page opens by stating the question plainly and handing over the
          instrument. No badge, no gradient headline. */}
      <div className="px-5 pt-14 pb-10">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] gap-10 lg:gap-14 items-center">
          <div className="max-w-[34rem]">
            <h1 className="mb-4">Where does your pay sit?</h1>
            <p className="lede mb-3">
              Enter what you earn and see your position in the full wage range
              for your occupation, measured against what employers told the US
              government they actually pay.
            </p>
            <p style={{ color: "var(--ink-muted)", fontSize: "0.92rem" }}>
              116 occupations, every state, from the Bureau of Labor Statistics.
              Your salary stays in your browser.
            </p>
          </div>
          <NationalDistribution />
        </div>
      </div>
      </>
      )}

      {/* ── Main content panel ───────────────────────────────────────────────── */}
      <div className={embedded ? "mb-0" : "px-5 mb-10"}>
        <div>
          {embedded ? (
            <div className="flex flex-col gap-6">
              {inputForm}
              {results && resultsHero}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="panel p-6">
                <h2 className="text-base mb-5">Your details</h2>
                {inputForm}
              </div>
              <div>{results ? resultsHero : emptyState}</div>
            </div>
          )}

          {/* Full-width below both columns */}
          {results && (
            <div className="mt-8 space-y-6">

              {/* Benchmark bars */}
              <div className="panel p-6">
                <h2 className="text-base mb-5">Wage range</h2>
                <div className="inline-flex gap-1 p-1 mb-6 panel-sunk">
                  {(["national", "state"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setBenchTab(tab)}
                      className="px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      style={
                        benchTab === tab
                          ? { background: "var(--data)", color: "#fff", borderRadius: "2px" }
                          : { color: "var(--ink-muted)", borderRadius: "2px" }
                      }
                    >
                      {tab === "national" ? "National" : results.stateName}
                    </button>
                  ))}
                </div>

                <BenchmarkBars
                  data={benchTab === "national" ? results.national : results.state}
                  salary={results.salary}
                  label={
                    benchTab === "national"
                      ? `US benchmarks — ${results.categoryLabel}`
                      : `${results.stateName} benchmarks — ${results.categoryLabel}`
                  }
                />
              </div>

              <PayReport
                salary={results.salary}
                job={results.categoryLabel}
                place={results.stateName}
                data={results.state}
                estimated={results.stateIsEstimated}
              />

              <OfferSlot />

              {/* Related: See salaries in other states */}
              {relatedStates.length > 0 && (
                <div className="panel p-6">
                  <h3 className="text-base mb-4">
                    Highest-paying states for {results.categoryLabel}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {relatedStates.map((s) => (
                      <Link
                        key={s.code}
                        href={`/salary/${s.occSlug}/${s.slug}`}
                        className="flex flex-col gap-1 p-3.5 no-underline panel-sunk"
                      >
                        <span className="text-xs" style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}>{s.name}</span>
                        <span className="text-sm font-semibold" style={{ fontFamily: "var(--font-sans)", fontVariantNumeric: "tabular-nums", color: "var(--ink)" }}>{fmt(s.median)}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 rule-top">
                    <Link
                      href={`/salary/${SLUG_BY_KEY[category] ?? ""}`}
                      className="text-[13px]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      View all states for {results.categoryLabel}
                    </Link>
                  </div>
                </div>
              )}

              <p
                className="text-xs pb-2"
                style={{ fontFamily: "var(--font-sans)", color: "var(--ink-muted)" }}
              >
                Bureau of Labor Statistics, Occupational Employment and Wage
                Statistics, May 2025.
                {results.stateIsEstimated &&
                  ` BLS does not publish this job for ${results.stateName}, so its state figures are our estimate.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── FAQ section ─────────────────────────────────────────────────────── */}
      {!embedded && (
      <section id="faq" aria-label="Frequently asked questions" className="px-5 mb-16 mt-2">
        <h2 className="mb-6">Common questions</h2>
        <FAQAccordion items={FAQ_ITEMS} />
      </section>
      )}

    </div>
  );
}
