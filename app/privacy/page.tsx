import type { Metadata } from "next";
import Link from "next/link";
import ProsePage, { Section } from "@/components/ProsePage";
import { SITE_EMAIL, LEGAL_UPDATED } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — RankMySalary",
  description:
    "How RankMySalary handles your data: what we collect, what we do not collect, cookies, analytics, and your rights under GDPR and CCPA.",
  alternates: { canonical: "https://rankmysalary.com/privacy" },
};

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy Policy"
      subtitle="The short version: your salary never leaves your browser, and we do not ask you to create an account."
      updated={LEGAL_UPDATED}
    >
      <Section heading="Your salary data stays in your browser">
        <p>
          The salary, occupation and state you enter into the calculator are processed entirely
          on your own device using JavaScript. Those values are never transmitted to our servers,
          never stored, and never shared. We could not tell you what any individual visitor
          earns, because we never receive it.
        </p>
      </Section>

      <Section heading="What we do collect">
        <p>
          We use Google Analytics 4 to understand general traffic patterns — which pages are
          read, roughly where visitors are located by country or city, which device and browser
          they use, and how they arrived. This is aggregate statistical information, not a
          profile of you by name.
        </p>
        <p>
          Our hosting provider also keeps standard server logs, which include IP addresses, for
          security and abuse prevention.
        </p>
        <p>
          We do not operate accounts, newsletters or contact forms, so we hold no name, email
          address or password for you unless you choose to email us directly.
        </p>
      </Section>

      <Section heading="Cookies and similar technologies">
        <p>
          Google Analytics loads when you first scroll, tap or type, and sets cookies to
          distinguish one visit from another. We also count how often buttons such as Calculate,
          Copy and Print are used. Those counts never include your salary, job or state.
        </p>
        <p>
          You can block or delete cookies in your browser settings at any time. The calculator
          works perfectly well with cookies disabled.
        </p>
      </Section>

      <Section heading="Advertising and links">
        <p>
          The site shows no display advertising. If we add affiliate links, they will be marked
          on the page, and the company you visit may set its own cookies to record where you came
          from. We will update this page before showing any advertising.
        </p>
      </Section>

      <Section heading="Your rights">
        <p>
          If you are in the European Economic Area or the United Kingdom, the GDPR gives you the
          right to access, correct, delete or restrict processing of your personal data, and to
          object to it. If you are a California resident, the CCPA gives you the right to know
          what personal information is collected and to request its deletion. We do not sell
          personal information.
        </p>
        <p>
          To exercise any of these rights, email{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            {SITE_EMAIL}
          </a>
          . You can also opt out of Google Analytics entirely using the{" "}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors"
          >
            Google Analytics opt-out browser add-on
          </a>
          .
        </p>
      </Section>

      <Section heading="Children">
        <p>
          This site is intended for adults assessing their own pay. We do not knowingly collect
          information from children under 13.
        </p>
      </Section>

      <Section heading="Changes to this policy">
        <p>
          If this policy changes materially, we will update the date at the top of this page.
          Questions about any of it can go to{" "}
          <a href={`mailto:${SITE_EMAIL}`} className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            {SITE_EMAIL}
          </a>{" "}
          or via the{" "}
          <Link href="/contact" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            contact page
          </Link>
          .
        </p>
      </Section>
    </ProsePage>
  );
}
