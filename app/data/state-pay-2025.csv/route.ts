import { US_STATES, getStateOverall, getPriceLevel, adjustForPrices } from "@/lib/blsData";

export const dynamic = "force-static";

export function GET() {
  const header = "state,p10,p25,median,p75,p90,price_level_us_100,median_after_cost_of_living";
  const lines = Object.entries(US_STATES)
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([code, name]) => {
      const w = getStateOverall(code);
      return [name, w.p10, w.p25, w.p50, w.p75, w.p90, getPriceLevel(code), adjustForPrices(w.p50, code)].join(",");
    });
  return new Response([header, ...lines].join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="us-state-pay-2025.csv"',
    },
  });
}
