interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * The mark is a five-step wage distribution with the fourth bar picked out —
 * the site's whole idea in one glyph: a spread of wages, and your place in it.
 */
export default function Logo({ className, size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? 18 : size === "lg" ? 28 : 22;
  const textClass =
    size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[17px]";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect x="1"  y="21" width="4.6" height="8"  fill="var(--data)" opacity="0.35" />
        <rect x="7.4" y="16" width="4.6" height="13" fill="var(--data)" opacity="0.5" />
        <rect x="13.8" y="11" width="4.6" height="18" fill="var(--data)" opacity="0.72" />
        <rect x="20.2" y="6"  width="4.6" height="23" fill="var(--you)" />
        <rect x="26.6" y="14" width="4.6" height="15" fill="var(--data)" opacity="0.5" />
      </svg>
      <span
        className={`font-semibold tracking-tight leading-none ${textClass}`}
        style={{ fontFamily: "var(--font-serif)", color: "var(--ink)" }}
      >
        RankMySalary
      </span>
    </span>
  );
}
