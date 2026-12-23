import { NATIONAL_ALL_OCCUPATIONS } from "@/lib/blsData";

const W = 520;
const H = 214;
const PAD_L = 8;
const PAD_R = 8;
const AXIS_Y = 128;
const BAND_TOP = 68;

const { p10, p25, p50, p75, p90 } = NATIONAL_ALL_OCCUPATIONS;

// Derived from the data so a new BLS release cannot leave the axis bounds or
// the printed figures behind. p90 previously overflowed a hardcoded HI.
const LO = Math.floor((p10 * 0.7) / 1000) * 1000;
const HI = Math.ceil((p90 * 1.1) / 1000) * 1000;

const money = (v: number) =>
  v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`;
const x = (v: number) => PAD_L + ((v - LO) / (HI - LO)) * (W - PAD_L - PAD_R);

const BANDS = [
  { from: LO,  to: p10, opacity: 0.1 },
  { from: p10, to: p25, opacity: 0.22 },
  { from: p25, to: p50, opacity: 0.38 },
  { from: p50, to: p75, opacity: 0.55 },
  { from: p75, to: p90, opacity: 0.74 },
  { from: p90, to: HI,  opacity: 0.9 },
];

// The scale stays linear: the crowding at the left-hand end is the finding,
// not a defect. Half of US workers sit between $31k and $50k, and a log axis
// would flatten exactly that. The labels step down across three rows instead,
// which gives the bunched low-end figures room without distorting the scale.
const TICKS = [
  { v: p10, label: "10th",   money: money(p10), row: 0 },
  { v: p25, label: "25th",   money: money(p25), row: 1 },
  { v: p50, label: "median", money: money(p50), row: 2 },
  { v: p75, label: "75th",   money: money(p75), row: 1 },
  { v: p90, label: "90th",   money: money(p90), row: 0 },
];

/**
 * The wage distribution for all US workers, drawn from the BLS anchor points.
 * It sits in the hero to show what the tool actually produces — a position on
 * a range — before the reader has entered anything. Real figures, not a
 * decorative shape.
 */
export default function NationalDistribution() {
  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Annual wages for all US workers: 10th percentile ${p10.toLocaleString("en-US")} dollars, median ${p50.toLocaleString("en-US")}, 90th percentile ${p90.toLocaleString("en-US")}.`}
      >
        {BANDS.map((b, i) => (
          <rect
            key={i}
            x={x(b.from)}
            y={BAND_TOP}
            width={Math.max(0, x(b.to) - x(b.from))}
            height={AXIS_Y - BAND_TOP}
            fill="var(--data)"
            opacity={b.opacity}
          />
        ))}

        {TICKS.map((t, i) => {
          const tx = x(t.v);
          const isMedian = t.label === "median";
          const baseY = AXIS_Y + 6 + t.row * 20;
          const anchor =
            i === 0 ? "start" : i === TICKS.length - 1 ? "end" : "middle";
          return (
            <g key={t.label}>
              <line
                x1={tx}
                y1={BAND_TOP - (isMedian ? 16 : 8)}
                x2={tx}
                y2={baseY}
                stroke={isMedian ? "var(--ink)" : "var(--rule-strong)"}
                strokeWidth={isMedian ? 1.5 : 1}
              />
              <text
                x={tx}
                y={baseY + 15}
                textAnchor={anchor}
                fontFamily="var(--font-sans)"
                fontSize="12.5"
              >
                <tspan
                  fill="var(--ink)"
                  fontWeight="600"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {t.money}
                </tspan>
                <tspan fill="var(--ink-muted)" fontSize="11.5">
                  {" "}
                  {t.label}
                </tspan>
              </text>
            </g>
          );
        })}

        <text
          x={PAD_L}
          y={28}
          fill="var(--ink)"
          fontSize="13.5"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          What all US workers earn
        </text>
        <text
          x={PAD_L}
          y={46}
          fill="var(--ink-muted)"
          fontSize="12"
          fontFamily="var(--font-sans)"
        >
          Annual wages, every occupation combined
        </text>
      </svg>
      <figcaption className="text-[12px] mt-1" style={{ color: "var(--ink-faint)" }}>
        Half of US workers earn under ${p50.toLocaleString("en-US")}. Your own
        occupation has a range of its own — that is what the calculator shows.
      </figcaption>
    </figure>
  );
}
