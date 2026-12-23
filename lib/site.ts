/**
 * Site-wide constants. Change these in one place.
 */
export const SITE_URL = "https://rankmysalary.com";
export const SITE_NAME = "RankMySalary";

/**
 * Public contact address. Set this up as a forwarding alias on the domain
 * (e.g. in your registrar's email forwarding settings) so it reaches your inbox.
 */
export const SITE_EMAIL = "contact@rankmysalary.com";

/** Human-readable date the legal pages were last reviewed. */
export const LEGAL_UPDATED = "December 23, 2026";

/** The BLS OEWS release currently powering the site. */
export const BLS_RELEASE = "May 2025";

/** Last time the content really changed. Feeds the sitemap: bump it by hand. */
export const CONTENT_UPDATED = "2026-12-23";

/**
 * Whether the ~5,400 job-in-a-state pages may be indexed. Google declined 6,266
 * of the site's 6,267 pages while they were all submitted, so the site now asks
 * to be judged on its ~150 strongest pages first. Turn this on only once most
 * job pages show as indexed in Search Console.
 */
export const INDEX_STATE_PAGES = false;

/** The author's web studio, which builds custom calculators. */
export const STUDIO_NAME = "ZDev Studio";
export const STUDIO_CONTACT =
  "https://zdevstudio.com/contact?utm_source=rankmysalary&utm_medium=referral&utm_campaign=custom_calculator";
