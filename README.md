# RankMySalary

Free salary percentile calculator built on US Bureau of Labor Statistics
OEWS wage data. Next.js 16 (App Router) + Tailwind 4.

```bash
npm install
npm run dev     # http://localhost:3001
npm run build
```

## Where the data lives

| File | What it holds |
|---|---|
| `lib/nationalData.ts` | Generated. BLS national percentiles per job |
| `lib/stateData.ts` | Generated. BLS state percentiles per job |
| `lib/stateOverall.ts` | BLS state percentiles for all jobs combined, and BEA price levels |
| `lib/blsData.ts` | Job list and percentile maths |
| `lib/articles.ts`, `lib/faq.ts` | Text. Wages are read from the data, never typed in |

A job and state pair BLS does not publish falls back to an estimate and is
flagged `stateIsEstimated`. Pages must label it, and `getRankedStates()` leaves
it out of every ranking.

## Search indexing

`INDEX_STATE_PAGES` in `lib/site.ts` is off. In December 2026 Google had indexed
1 of 6,267 pages, so the site now submits only its strongest ~150. Turn it on
once most job pages show as indexed in Search Console.

## Earning

- `lib/offers.ts`: add affiliate offers here. Empty shows nothing.
- `/custom-calculators`: sends businesses to ZDev Studio.
- Analytics events: `calculate`, `report_copy`, `report_print`, `share_*`,
  `offer_*`, `studio_click`.

## Regenerating state data

```bash
# 1. Download the OEWS state file (~25 MB) and put the .zip in the project root.
#    https://www.bls.gov/oes/special.requests/oesm25st.zip
# 2. Do not unzip it.
node scripts/buildStateData.mjs
npm run build
```

The script reads `A_PCT10 / A_PCT25 / A_MEDIAN / A_PCT75 / A_PCT90 / A_MEAN`
from the cross-industry (`NAICS 000000`) rows, matches occupations by SOC code,
and matches states by `AREA_TITLE`. It:

- skips rows where BLS suppressed a value (`*`)
- treats the top-code marker (`#`) as unpublished, so the pair keeps its estimate
- rejects rows whose percentiles are not non-decreasing
- prefers the most specific `O_GROUP` when several rows map to one category
- **aborts without writing** if coverage is under 25%, which is the signal that
  the file's columns or SOC codes differ from what the script expects

It only ever writes `lib/stateData.ts`. It never touches `lib/blsData.ts`.

Occupations BLS does not publish for a given state keep the estimated fallback
and stay labelled as estimates.

## Site pages

- `/` — calculator
- `/salary/[occupation]` and `/salary/[occupation]/[state]`
- `/salary/is-[amount]-a-good-salary`
- `/salary-insights/[slug]`
- `/about`, `/methodology`, `/contact`, `/privacy`, `/terms`

Shared constants (contact address, release label) live in `lib/site.ts`.
