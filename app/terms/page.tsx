import type { Metadata } from "next";
import Link from "next/link";
import ProsePage, { Section } from "@/components/ProsePage";
import { SITE_EMAIL, LEGAL_UPDATED } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use — RankMySalary",
  description:
    "The terms governing use of RankMySalary, including accuracy disclaimers, acceptable use, intellectual property and limitation of liability.",
  alternates: { canonical: "https://rankmysalary.com/terms" },
};

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms of Use"
      subtitle="Plain-language terms for using this site."
      updated={LEGAL_UPDATED}
    >
      <Section heading="Accepting these terms">
        <p>
          By using RankMySalary you agree to these terms. If you do not agree with them, please
          do not use the site.
        </p>
      </Section>

      <Section heading="This is information, not advice">
        <p>
          RankMySalary publishes statistical wage information for general educational purposes.
          It is not career advice, legal advice, tax advice or financial advice, and no
          professional relationship is created by your use of it.
        </p>
        <p>
          Do not treat a percentile result as a valuation of your work or as a prediction of
          what any employer will pay you. Actual pay depends on experience, employer, industry,
          performance, local labour-market conditions and negotiation. Before making a decision
          about your employment or finances, consult a qualified professional.
        </p>
      </Section>

      <Section heading="Accuracy and limitations">
        <p>
          Wage figures come from the US Bureau of Labor Statistics OEWS programme and are
          provided &quot;as is&quot;. The underlying survey is periodic, so figures lag the
          current market. Some figures shown are derived rather than published directly; those
          are labelled as estimates, and the{" "}
          <Link href="/methodology" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            methodology page
          </Link>{" "}
          explains exactly how they are produced and where they are weakest.
        </p>
        <p>
          We make no warranty that the figures are accurate, complete or current, and we may
          change or withdraw any of them without notice.
        </p>
      </Section>

      <Section heading="Not affiliated with the US government">
        <p>
          RankMySalary is an independent, privately operated website. It is not affiliated with,
          endorsed by, or connected to the US Bureau of Labor Statistics, the Department of
          Labor, or any other government agency. BLS data is a US Government work in the public
          domain; our presentation, analysis, wording and design are not.
        </p>
      </Section>

      <Section heading="Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 flex flex-col gap-1.5">
          <li>scrape, crawl or bulk-download the site in a way that degrades it for others</li>
          <li>republish substantial portions of our content as your own</li>
          <li>attempt to breach, probe or disrupt the site or its infrastructure</li>
          <li>use the site for any unlawful purpose</li>
        </ul>
        <p>
          You are welcome to cite individual figures with a link back to the page they came from,
          and to use the calculator for your own pay research.
        </p>
      </Section>

      <Section heading="Third-party links">
        <p>
          The site links to external resources, including BLS pages and, where disclosed,
          affiliate partners. We do not control those sites and are not responsible for their
          content, accuracy or privacy practices.
        </p>
      </Section>

      <Section heading="Limitation of liability">
        <p>
          To the fullest extent permitted by law, RankMySalary and its operator are not liable
          for any loss or damage arising from your use of, or reliance on, this site or its
          figures — including lost income, lost opportunity or decisions made about your
          employment.
        </p>
      </Section>

      <Section heading="Changes and contact">
        <p>
          We may update these terms; the date at the top of this page shows when they were last
          reviewed. Questions go to{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            {SITE_EMAIL}
          </a>
          .
        </p>
      </Section>
    </ProsePage>
  );
}
