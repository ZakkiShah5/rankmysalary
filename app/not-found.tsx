import Link from "next/link";
import type { Metadata } from "next";
import Logo from "@/components/Logo";
import OccupationSearch from "@/components/OccupationSearch";

export const metadata: Metadata = {
  title: "Page Not Found — RankMySalary",
  description: "The page you're looking for doesn't exist. Find salary percentile data for any US occupation.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="flex flex-col p-6 items-center justify-center min-h-[70vh] px-6 text-center">

      <Logo size="lg" className="mb-10" />

      {/* 404 number */}
      <p
        className="leading-none tracking-tight select-none"
        style={{
          fontFamily: "var(--font-sans)",
          fontWeight: 600,
          color: "var(--data)",
          fontSize: "clamp(80px, 16vw, 140px)",
        }}
        aria-hidden="true"
      >
        404
      </p>

      <h1 className="mt-4 mb-3">Page not found</h1>
      <p className="text-[color:var(--ink-muted)] text-base max-w-md mb-8 leading-relaxed">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Use the
        calculator to look up salary data for any occupation and state.
      </p>

      {/* Primary CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
        <Link
          href="/#calculator"
          className="btn btn-primary"
        >
          Go to Salary Calculator
        </Link>
        <Link
          href="/salary/software-developers-engineers"
          className="px-7 py-3 rounded-xl font-semibold text-sm text-[color:var(--ink)] hover:text-[color:var(--ink)] transition-colors"
          style={{
            background: "var(--rule)",
            border: "1px solid var(--rule)",
          }}
        >
          Browse Salary Data
        </Link>
      </div>

      {/* Popular pages */}
      <div
        className="panel px-8 py-6 max-w-lg w-full"
        style={{ border: "1px solid var(--rule)" }}
      >
        <p className="label text-[color:var(--ink-faint)] mb-4">
          Popular Salary Pages
        </p>
        <ul className="space-y-2.5 text-left">
          {[
            { href: "/salary/software-developers-engineers", label: "Software Developer & Engineer Salaries" },
            { href: "/salary/registered-nurses",             label: "Registered Nurse Salaries" },
            { href: "/salary/financial-analysts-advisors",   label: "Financial Analyst & Advisor Salaries" },
            { href: "/salary/top-executives-ceos",           label: "Top Executive & CEO Salaries" },
            { href: "/salary/it-technology-managers",        label: "IT & Technology Manager Salaries" },
          ].map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-2 text-sm text-[color:var(--ink-muted)] hover:text-[color:var(--data)] transition-colors group"
              >
                <span className="text-[color:var(--ink-faint)] group-hover:text-blue-500 transition-colors">→</span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <OccupationSearch />

    </div>
  );
}
