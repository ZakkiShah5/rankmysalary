import type { Metadata } from "next";
import Link from "next/link";
import ProsePage, { Section } from "@/components/ProsePage";
import { SITE_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact RankMySalary",
  description:
    "Get in touch with RankMySalary about data corrections, press enquiries, advertising, or privacy requests.",
  alternates: { canonical: "https://rankmysalary.com/contact" },
};

export default function ContactPage() {
  return (
    <ProsePage
      title="Contact"
      subtitle="We read every message. Replies usually take two to three business days."
    >
      <Section heading="Email us">
        <p>
          The fastest way to reach us is email:{" "}
          <a
            href={`mailto:${SITE_EMAIL}`}
            className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors font-semibold"
          >
            {SITE_EMAIL}
          </a>
        </p>
        <p>
          There is no contact form on this site, deliberately — a form means collecting and
          storing your personal data, and we would rather not hold it at all.
        </p>
      </Section>

      <Section heading="Reporting a data error">
        <p>
          This is the message we most want to receive. If a wage figure looks wrong, send us:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1.5">
          <li>the full URL of the page</li>
          <li>the figure you think is wrong, and what you expected instead</li>
          <li>your source, if you have one</li>
        </ul>
        <p>
          We check reported errors against the underlying BLS release and correct or withdraw
          the figure if it does not hold up.
        </p>
      </Section>

      <Section heading="Privacy requests">
        <p>
          To ask what data we hold about you, or to request deletion, email the address above
          with &quot;Privacy request&quot; in the subject line. See the{" "}
          <Link href="/privacy" className="text-[color:var(--data)] hover:text-[color:var(--data-deep)] transition-colors">
            privacy policy
          </Link>{" "}
          for what we actually collect — it is very little.
        </p>
      </Section>

      <Section heading="Advertising and partnerships">
        <p>
          For advertising, sponsorship or data-licensing enquiries, email the address above with
          &quot;Partnership&quot; in the subject line.
        </p>
      </Section>

      <Section heading="What we cannot help with">
        <p>
          We are not able to give personalised career, legal, tax or financial advice, negotiate
          on your behalf, or tell you what a specific employer pays. RankMySalary publishes
          public statistical data and nothing more. For advice about your own situation, speak to
          a qualified professional.
        </p>
      </Section>
    </ProsePage>
  );
}
