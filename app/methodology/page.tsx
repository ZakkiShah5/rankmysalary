import type { Metadata } from "next";
import Link from "next/link";
import ProsePage, { Section } from "@/components/ProsePage";
import { US_STATES, JOB_CATEGORIES, getRankedStates } from "@/lib/blsData";
import { SITE_EMAIL, BLS_RELEASE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Methodology — How RankMySalary Calculates Salary Percentiles",
  description:
    "Exactly how our salary percentile figures are produced: the BLS OEWS source data, linear interpolation between wage anchor points, how top-coded wages are handled, and the known limitations.",
  alternates: { canonical: "https://rankmysalary.com/methodology" },
};

const published = JOB_CATEGORIES.reduce((n, c) => n + getRankedStates(c.value).length, 0);
const possible = JOB_CATEGORIES.length * Object.keys(US_STATES).length;

export default function MethodologyPage() {
  return (
    <ProsePage
      title="Methodology"
      subtitle="How every number on this site is produced, including where it is weakest."
    >
      <Section heading="Source data">
        <p>
          All wage figures come from the US Bureau of Labor Statistics{" "}
          <a
            href="https://www.bls.gov/oes/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors"
          >
            Occupational Employment and Wage Statistics (OEWS)
          </a>{" "}
          programme, {BLS_RELEASE} release. OEWS is a semi-annual survey of around 1.1 million
          employer establishments covering roughly 830 occupations.
        </p>
        <p>
          It is employer-reported, not self-reported. That matters: crowdsourced salary sites
          depend on who chooses to submit a figure, which skews towards higher earners in
          high-cost cities and towards industries whose workers are online a lot. OEWS has no
          such selection problem, but it does have a lag — see the limitations below.
        </p>
      </Section>

      <Section heading="What BLS publishes, and what we add">
        <p>
          For each occupation BLS publishes six annual wage figures: the 10th, 25th, 50th
          (median), 75th and 90th percentiles, plus the mean. Those are the numbers you see in
          every benchmark table on this site. We do not adjust, smooth or re-weight them.
        </p>
        <p>
          The one thing we calculate ourselves is <em>your</em> percentile, since BLS cannot
          publish a figure for every possible salary.
        </p>
      </Section>

      <Section heading="How your percentile is estimated">
        <p>
          BLS gives five anchor points along the wage distribution. To place a salary that falls
          between two anchors, we interpolate linearly. If your salary sits between the 25th
          percentile (w₁) and the 50th percentile (w₂), your estimated percentile is:
        </p>
        <pre className="text-xs p-4 overflow-x-auto" style={{ background: "var(--paper-sunk)", border: "1px solid var(--rule)", borderRadius: "3px", color: "var(--ink)", fontFamily: "var(--font-sans)" }}>
{`percentile = 25 + (salary − w₁) / (w₂ − w₁) × (50 − 25)`}
        </pre>
        <p>
          This assumes wages are distributed evenly between two adjacent anchors. They are not
          quite — real wage distributions are right-skewed — so treat a result as accurate to
          within a few percentile points, not to the decimal.
        </p>
        <p>
          Below the 10th percentile and above the 90th we do not extrapolate a precise figure,
          because there is no published anchor to interpolate against. The result says only that
          you are below the 10th or above the 90th.
        </p>
      </Section>

      <Section heading="State figures">
        <p>
          State results use the wages BLS publishes for that state. That covers{" "}
          {published.toLocaleString("en-US")} of the {possible.toLocaleString("en-US")} job and
          state pairs on this site. BLS withholds the rest, usually because too few people do the
          job there, or because it publishes no state figure for that group of jobs.
        </p>
        <p>
          For those pairs we scale the national wage by how far the state&apos;s overall median
          sits from the US median. The result is labelled as an estimate wherever it appears, and
          estimates are never included in state rankings.
        </p>
      </Section>

      <Section heading="Cost of living">
        <p>
          Adjusted figures divide a wage by the state&apos;s Regional Price Parity for 2025,
          published by the US Bureau of Economic Analysis. It compares the price of the same
          goods, services and rent across states, with the US average set at 100. A{" "}
          $60,000 wage in a state at 110 buys what about $54,500 buys at average prices.
        </p>
        <p>
          One figure covers the whole state, so it will be too low for an expensive city and too
          high for the countryside around it. It does not include state income tax.
        </p>
      </Section>

      <Section heading="Very high wages">
        <p>
          BLS withholds some of the highest wages. Where a percentile is missing for that reason,
          we treat the job and state as unpublished and show an estimate instead.
        </p>
      </Section>

      <Section heading="Occupation groupings">
        <p>
          BLS publishes around 830 detailed occupations. We map these onto 116 broader categories
          that match how people describe their own jobs. Each category uses one BLS occupation
          code. Where a category name covers several jobs, the figures are for the main one: for
          example, Nurse Practitioners &amp; Physician Assistants uses the nurse practitioner
          wage. One category, performers, has no annual BLS wage, so its figures are older
          estimates and it is left out of the rankings.
        </p>
        <p>
          A consequence: if your role sits unusually within its category, your percentile will be
          less precise. A machine-learning engineer and a junior data analyst map to related but
          different categories with different distributions.
        </p>
      </Section>

      <Section heading="Known limitations">
        <ul className="list-disc pl-5 flex flex-col gap-1.5">
          <li>
            <strong>Lag.</strong> OEWS is released roughly a year after collection. In a fast-moving
            field, current market rates can sit well above the published figures.
          </li>
          <li>
            <strong>Base wages only.</strong> OEWS covers wages and salaries. It excludes equity,
            bonuses, profit-sharing and most benefits — a large share of total compensation in
            tech, finance and sales.
          </li>
          <li>
            <strong>No experience split.</strong> Percentiles mix a first-year worker with a
            thirty-year veteran. The 10th percentile is a rough proxy for entry level, not a
            measured one.
          </li>
          <li>
            <strong>Interpolation error.</strong> Linear interpolation between anchors slightly
            misstates percentiles in the skewed parts of the distribution.
          </li>
        </ul>
      </Section>

      <Section heading="Corrections">
        <p>
          If a figure looks wrong, we want to hear about it. Email{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            {SITE_EMAIL}
          </a>{" "}
          with the page URL and what you expected. See also the{" "}
          <Link href="/about" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            about page
          </Link>
          .
        </p>
      </Section>
    </ProsePage>
  );
}
