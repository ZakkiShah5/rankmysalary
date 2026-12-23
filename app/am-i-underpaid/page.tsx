import type { Metadata } from "next";
import Link from "next/link";
import SalaryCalculator from "@/components/SalaryCalculator";

const SITE_URL = "https://rankmysalary.com";

export const metadata: Metadata = {
  title: "Am I Underpaid? Check Your Salary Percentile | RankMySalary",
  description:
    "Find out if you're underpaid using official BLS May 2025 data. Enter your salary, job category, and state to see your percentile rank among US workers in your field.",
  alternates: { canonical: `${SITE_URL}/am-i-underpaid` },
  openGraph: {
    title: "Am I Underpaid? Check Your Salary Percentile",
    description:
      "Use official BLS data to find out where your salary ranks — nationally and in your state — for your specific occupation.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Am I Underpaid? How to Find Out Using Government Data",
  description:
    "How to use BLS OES salary percentile data to determine whether you are underpaid relative to your peers.",
  url: `${SITE_URL}/am-i-underpaid`,
  author: { "@type": "Organization", name: "RankMySalary" },
  publisher: { "@type": "Organization", name: "RankMySalary" },
};

export default function AmIUnderpaid() {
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
          <span className="text-[color:var(--ink-muted)]">Am I Underpaid?</span>
        </nav>

        <span
          className="label"
          style={{ color: "var(--data)" }}
        >
          SALARY GUIDE
        </span>

        <h1 className="text-4xl font-black text-[color:var(--ink)] mt-2 mb-4 leading-tight">
          Am I Underpaid? How to Find Out Using Government Data
        </h1>

        <p className="text-[color:var(--ink-muted)] text-lg max-w-2xl leading-relaxed mb-10">
          &ldquo;Underpaid&rdquo; isn&rsquo;t a feeling — it&rsquo;s a data question. Here&rsquo;s
          how to answer it with authority using official BLS wage statistics.
        </p>

        <article className="max-w-2xl space-y-6 text-sm text-[color:var(--ink-muted)] leading-relaxed mb-16">
          <p>
            Feeling underpaid is one of the most common workplace frustrations — but vague
            dissatisfaction rarely leads to better pay. What moves the needle is a specific,
            data-backed answer: relative to workers in the same occupation and state, where exactly
            does your salary fall? That&rsquo;s what salary percentiles tell you, and the Bureau of
            Labor Statistics provides the most reliable source for computing them.
          </p>

          <h2 className="text-xl font-bold text-[color:var(--ink)] pt-2">Three Warning Signs You&rsquo;re Underpaid</h2>

          <p>
            <strong className="text-[color:var(--ink)]">Below the 25th percentile:</strong> You earn less than
            75% of workers in your occupation and state. This is a strong signal that your pay is below
            market — not just below average, but in the bottom quarter of the distribution. Unless
            you&rsquo;re early career in a high-growth role, this warrants a conversation.
          </p>

          <p>
            <strong className="text-[color:var(--ink)]">Below the 10th percentile:</strong> More than 9 in 10
            workers in your job earn more than you. Trainees and people in very low-cost areas can land
            here for ordinary reasons. If neither fits you, look at what other employers pay.
          </p>

          <p>
            <strong className="text-[color:var(--ink)]">Below your state median:</strong> Being below the 50th
            percentile in your specific field and state means half your professional peers out-earn you.
            It&rsquo;s a weaker signal than the 25th percentile, but important context when evaluating
            a raise request or a new offer.
          </p>

          <h2 className="text-xl font-bold text-[color:var(--ink)] pt-2">How to Use the Calculator Below</h2>

          <p>
            Enter your annual base salary (before taxes, not including bonuses or equity), select your
            job category, and choose your state. The calculator will show your national and state
            percentile rank using BLS May 2025 data — the same dataset the federal government uses
            for labor market analysis. If your result is below the 25th percentile, you have a
            data-backed starting point for a salary negotiation.
          </p>

          <h2 className="text-xl font-bold text-[color:var(--ink)] pt-2">What to Do If You Are Underpaid</h2>

          <p>
            Calculate your result below, then scroll to your pay report. It shows how far you are from
            the median and writes a message to your manager that you can edit. Ask for a separate
            meeting, and open with what you have achieved before you bring up the figures.
          </p>

          <p>
            If your employer says no, use the same figures to judge other offers. Remember what they leave
            out: bonuses, benefits and your years of experience.
          </p>
        </article>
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
