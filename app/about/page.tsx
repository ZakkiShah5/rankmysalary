import type { Metadata } from "next";
import Link from "next/link";
import ProsePage, { Section } from "@/components/ProsePage";
import { SITE_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About RankMySalary — Who We Are & Why We Built This",
  description:
    "RankMySalary is a free salary percentile calculator built on US Bureau of Labor Statistics wage data. Learn who runs the site, how it is funded, and how the figures are produced.",
  alternates: { canonical: "https://rankmysalary.com/about" },
};

export default function AboutPage() {
  return (
    <ProsePage
      title="About RankMySalary"
      subtitle="A free tool for comparing your pay, built on US government wage data."
    >
      <Section heading="What this site does">
        <p>
          RankMySalary answers one question: <em>where does your pay actually sit</em> compared
          with other people doing your job? Most salary sites show a single average, which hides
          how wide real pay ranges are. We show the full distribution — the 10th, 25th, 50th,
          75th and 90th percentiles — so you can see your exact position in it.
        </p>
        <p>
          Everything on the site is free, requires no account, and collects no salary data from
          you. The figure you type into the calculator is processed in your browser and is never
          sent to our servers.
        </p>
      </Section>

      <Section heading="Who runs it">
        <p>
          RankMySalary is an independent project built and maintained by Zakee ul Hassan, a
          mathematics and statistics graduate working in data science. The site is not affiliated
          with, endorsed by, or connected to the US Bureau of Labor Statistics or any US
          government agency.
        </p>
        <p>
          The statistical work behind the percentile estimates — interpolation between published
          wage anchor points, and the handling of top-coded wage brackets — is documented openly
          on the{" "}
          <Link href="/methodology" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            methodology page
          </Link>
          , so you can judge the numbers for yourself rather than taking them on trust.
        </p>
      </Section>

      <Section heading="Where the data comes from">
        <p>
          All wage figures originate from the{" "}
          <a
            href="https://www.bls.gov/oes/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors"
          >
            Occupational Employment and Wage Statistics (OEWS)
          </a>{" "}
          program of the US Bureau of Labor Statistics. OEWS is a survey of roughly 1.1 million
          employer establishments that reports what employers actually pay, rather than what
          workers self-report.
        </p>
        <p>
          We state plainly on every page which figures are taken directly from BLS tables and
          which are derived. Derived figures are labelled as estimates. We would rather show you
          an honest estimate than an unmarked guess.
        </p>
      </Section>

      <Section heading="How the site is funded">
        <p>
          The site carries no advertising today. Zakee also runs ZDev Studio, which builds{" "}
          <Link href="/custom-calculators">calculators for other websites</Link>. If we add affiliate links, each will be marked where it appears.
          None of this changes the wage figures, which come from the government.
        </p>
      </Section>

      <Section heading="Corrections">
        <p>
          If you spot a figure that looks wrong, please tell us. Published wage data gets revised,
          occupational classifications change, and bugs happen. Email{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            {SITE_EMAIL}
          </a>{" "}
          or use the{" "}
          <Link href="/contact" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            contact page
          </Link>
          , and include the page URL.
        </p>
      </Section>
    </ProsePage>
  );
}
