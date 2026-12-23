import type { MetadataRoute } from "next";
import { OCCUPATION_BY_SLUG, SLUG_BY_STATE, ALIAS_TO_CANONICAL } from "@/lib/slugs";
import { getRankedStates } from "@/lib/blsData";
import { CONTENT_UPDATED, INDEX_STATE_PAGES } from "@/lib/site";

const BASE = "https://rankmysalary.com";

const SALARY_CHECK_AMOUNTS = [
  40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000,
  80000, 85000, 90000, 95000, 100000, 110000, 120000, 130000, 150000, 200000,
];

const INSIGHT_SLUGS = [
  "what-is-a-good-salary",
  "how-to-negotiate-salary",
  "highest-paying-occupations",
  "why-bls-data-is-reliable",
  "salary-differences-by-state",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date(CONTENT_UPDATED);

  // Alias slugs canonicalise to another URL, so they do not belong here.
  const occupationSlugs = Object.keys(OCCUPATION_BY_SLUG).filter((s) => !ALIAS_TO_CANONICAL[s]);

  const home: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "monthly", priority: 1.0 },
  ];

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/am-i-underpaid`,               lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/salary-comparison-by-state`,   lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/average-salary-by-occupation`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/custom-calculators`,           lastModified: now, changeFrequency: "yearly",  priority: 0.5 },
    { url: `${BASE}/methodology`,                  lastModified: now, changeFrequency: "yearly",  priority: 0.6 },
    { url: `${BASE}/about`,                        lastModified: now, changeFrequency: "yearly",  priority: 0.5 },
    { url: `${BASE}/contact`,                      lastModified: now, changeFrequency: "yearly",  priority: 0.4 },
    { url: `${BASE}/privacy`,                      lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE}/terms`,                        lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
  ];

  const insightPages: MetadataRoute.Sitemap = INSIGHT_SLUGS.map((slug) => ({
    url: `${BASE}/salary-insights/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // /salary/[occupation-slug] — one per occupation (116 pages)
  const occupationPages: MetadataRoute.Sitemap = occupationSlugs.map((slug) => ({
    url: `${BASE}/salary/${slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // /salary/is-X-a-good-salary — 18 salary check pages
  const salaryCheckPages: MetadataRoute.Sitemap = SALARY_CHECK_AMOUNTS.map((amount) => ({
    url: `${BASE}/salary/is-${amount}-a-good-salary`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Job-in-a-state pages stay out until INDEX_STATE_PAGES is on, and only ever
  // include pairs with a published BLS figure.
  const statePages: MetadataRoute.Sitemap = !INDEX_STATE_PAGES ? [] : occupationSlugs.flatMap((occSlug) =>
    getRankedStates(OCCUPATION_BY_SLUG[occSlug].key).map(({ code }) => ({
      url: `${BASE}/salary/${occSlug}/${SLUG_BY_STATE[code]}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  return [
    ...home,
    ...staticPages,
    ...insightPages,
    ...occupationPages,
    ...salaryCheckPages,
    ...statePages,
  ];
}
