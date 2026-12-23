import type { Metadata } from "next";
import Link from "next/link";
import { STUDIO_CONTACT, STUDIO_NAME } from "@/lib/site";
import TrackedLink from "@/components/TrackedLink";

export const metadata: Metadata = {
  title: "Custom Calculators for Your Website | RankMySalary",
  description:
    "The maker of RankMySalary builds calculators for business websites: savings, project cost, pricing and comparison tools that lead to an enquiry.",
  alternates: { canonical: "https://rankmysalary.com/custom-calculators" },
};

const EXAMPLES = [
  { who: "Solar installers", asks: "How much would I save each month?", inputs: "Electricity bill, roof size, location" },
  { who: "Builders and painters", asks: "What will my project cost?", inputs: "Room size, materials, finish" },
  { who: "Accountants", asks: "Which tax setup costs me less?", inputs: "Income, expenses, business type" },
  { who: "Recruiters", asks: "What should we pay for this role?", inputs: "Job, state, seniority" },
];

export default function CustomCalculatorsPage() {
  return (
    <div className="max-w-[1080px] mx-auto px-5 pt-14 pb-24">
      <h1 className="mb-4 max-w-3xl">Want a calculator like this on your website?</h1>
      <p className="lede mb-4">
        A calculator answers your customer&apos;s own question. They enter a few details, get a
        number that is about them, and can take the next step with you.
      </p>
      <p className="mb-8" style={{ maxWidth: "68ch" }}>
        RankMySalary was made by Zakee ul Hassan, who also runs {STUDIO_NAME}, a web and data
        studio. The studio builds calculators for businesses, and this site is a working example:
        real data, a clear method and a result people can act on.
      </p>
      <TrackedLink href={STUDIO_CONTACT} event="studio_click" className="btn btn-primary inline-block no-underline" style={{ color: "#fff" }}>
        Ask {STUDIO_NAME} for a quote
      </TrackedLink>

      <h2 className="mt-14 mb-5">What a calculator could answer</h2>
      <div className="overflow-x-auto">
        <table className="table-data" style={{ minWidth: "38rem" }}>
          <thead><tr><th>Business</th><th>Customer&apos;s question</th><th>What they enter</th></tr></thead>
          <tbody>
            {EXAMPLES.map((e) => (
              <tr key={e.who}><td>{e.who}</td><td>{e.asks}</td><td style={{ color: "var(--ink-muted)" }}>{e.inputs}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-14 mb-3">How it works</h2>
      <p style={{ maxWidth: "68ch" }}>
        Send the question your customers ask most and how you work out the answer today. You get a
        written price and delivery date before any work starts. The finished calculator goes on
        your existing website, with the formula written down so you can check it.
      </p>
      <p className="mt-6 text-sm" style={{ color: "var(--ink-muted)" }}>
        Just here to check your own pay? <Link href="/">Use the salary calculator</Link>.
      </p>
    </div>
  );
}
