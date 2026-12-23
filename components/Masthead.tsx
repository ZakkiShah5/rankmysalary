import Link from "next/link";
import Logo from "@/components/Logo";

const NAV = [
  { href: "/am-i-underpaid", label: "Am I underpaid?" },
  { href: "/average-salary-by-occupation", label: "By occupation" },
  { href: "/salary-comparison-by-state", label: "By state" },
  { href: "/methodology", label: "Methodology" },
];

/**
 * A thin masthead rather than a floating nav bar: this reads as the top of a
 * publication, and it gives the data pages somewhere to return from.
 */
export default function Masthead() {
  return (
    <header style={{ borderBottom: "1px solid var(--rule)", background: "var(--surface)" }}>
      <div className="max-w-[1080px] mx-auto px-5 h-14 flex items-center justify-between gap-6">
        <Link href="/" aria-label="RankMySalary home" className="no-underline shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="flex items-center min-w-0">
          <ul
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
            style={{ fontFamily: "var(--font-sans)", scrollbarWidth: "none" }}
          >
            {NAV.map(({ href, label }) => (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  className="text-[13.5px] no-underline whitespace-nowrap transition-colors"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
