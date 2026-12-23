/**
 * Shared occupation mapping and wage parsing for the BLS OEWS builders.
 *
 * Both builders import this. That is the point: if the national and state
 * builders used different SOC codes for the same category, every
 * "X% vs national" figure on the site would be comparing two different
 * occupations, and nothing would look obviously wrong.
 */

/**
 * BLS publishes "#" where a wage is at or above its reporting cap. The cap is
 * not recoverable from the files: the May 2025 national file contains no "#"
 * at all yet publishes p90 up to $742,310, while the state file uses "#" on 98
 * rows. Any value inferred from the data is an ordinary wage, not the cap.
 * So "#" is treated as unpublished, like "*": the row is rejected and the
 * category keeps its labelled estimate. Better a flagged estimate than an
 * invented figure on a site whose whole claim is that its numbers are real.
 */

const SOC_TO_CATEGORY = {
  // Management (11)
  "11-1011": "mgmt-executives", "11-1021": "mgmt-operations",
  "11-3031": "mgmt-financial",  "11-2020": "mgmt-marketing",
  "11-2021": "mgmt-marketing",  "11-3021": "mgmt-it",
  "11-3121": "mgmt-hr",         "11-9111": "mgmt-healthcare",
  "11-9021": "mgmt-construction",
  // Business & Financial (13)
  "13-2011": "biz-accounting",  "13-2051": "biz-financial",
  "13-1111": "biz-consulting",  "13-1071": "biz-hr-specialist",
  "13-1161": "biz-market-research", "13-1081": "biz-logistics",
  // Technology (15)
  "15-1252": "tech-software",   "15-2051": "tech-data",
  "15-1212": "tech-security",   "15-1211": "tech-systems",
  "15-1244": "tech-network",    "15-1255": "tech-ux",
  "15-1232": "tech-support",
  // Engineering (17)
  "17-2051": "eng-civil",       "17-2071": "eng-electrical",
  "17-2141": "eng-mechanical",  "17-2041": "eng-chemical",
  "17-2112": "eng-industrial",  "17-2011": "eng-aerospace",
  "17-1011": "eng-architecture",
  // Science (19)
  "19-1020": "sci-life",        "19-2041": "sci-environmental",
  "19-2031": "sci-physical",    "19-3030": "sci-social",
  // Community & Social Service (21)
  "21-1021": "social-workers",  "21-1018": "social-counselors",
  "21-1094": "social-community",
  // Legal (23)
  "23-1011": "legal-lawyers",   "23-2011": "legal-paralegals",
  "23-1023": "legal-judges",
  // Education (25)
  "25-1000": "edu-postsecondary", "25-2031": "edu-high-school",
  "25-2021": "edu-k8",            "25-2052": "edu-special-ed",
  "25-2011": "edu-early-childhood", "11-9032": "edu-admin",
  "25-9031": "edu-support",
  // Arts & Media (27)
  "27-1024": "arts-graphic-design", "27-3043": "arts-writers",
  "27-2012": "arts-media-production", "27-2042": "arts-performing",
  "27-4021": "arts-photography",
  // Healthcare practitioners (29)
  "29-1210": "health-physicians", "29-1171": "health-np-pa",
  "29-1021": "health-dentists",   "29-1051": "health-pharmacists",
  "29-1041": "health-optometrists", "19-3033": "health-psychologists",
  "29-1131": "health-veterinarians", "29-1141": "health-rn",
  "29-1123": "health-pt-ot",      "29-1127": "health-speech",
  "29-2034": "health-rad-tech",   "29-1126": "health-respiratory",
  "29-2042": "health-emt",
  // Healthcare support (31)
  "31-9092": "health-medical-asst", "31-1120": "health-home-aides",
  "31-1131": "health-nursing-asst", "31-9097": "health-phlebotomy",
  // Protective service (33)
  "33-3051": "protective-police", "33-2011": "protective-fire",
  "33-3012": "protective-corrections", "33-9032": "protective-security",
  // Food (35)
  "35-1011": "food-chefs", "35-2014": "food-cooks",
  "35-3031": "food-servers", "35-1012": "food-mgmt",
  // Building & personal care (37, 39)
  "37-2011": "building-janitors", "37-3011": "building-landscaping",
  "39-5012": "care-cosmetology",  "39-9011": "care-childcare",
  "39-9031": "care-fitness",      "31-9011": "care-massage",
  // Sales (41)
  "41-2031": "sales-retail", "41-4012": "sales-b2b",
  "41-9022": "sales-real-estate", "41-3021": "sales-insurance",
  "41-3031": "sales-financial",
  // Office (43)
  "43-6014": "office-admin-asst", "43-4051": "office-customer-svc",
  "43-3031": "office-bookkeeping", "43-4171": "office-receptionist",
  // Farming (45)
  "45-2092": "farming-crop", "11-9013": "farming-managers",
  // Construction (47)
  "47-2111": "construction-electricians", "47-2152": "construction-plumbers",
  "47-2031": "construction-carpenters",   "49-9021": "construction-hvac",
  "47-2073": "construction-equipment",    "47-2021": "construction-masonry",
  "47-2141": "construction-painters",     "47-2061": "construction-laborers",
  // Repair (49)
  "49-3023": "repair-auto", "49-9041": "repair-industrial",
  "49-3011": "repair-aircraft", "47-4021": "repair-elevator",
  // Production (51)
  "51-4041": "production-machinists", "51-4121": "production-welders",
  "51-2090": "production-assemblers", "51-9020": "production-operators",
  "51-5112": "production-printing",
  // Transportation (53)
  "53-2011": "transport-pilots", "53-2021": "transport-atc",
  "53-3032": "transport-truck",  "53-3033": "transport-delivery",
  "53-3052": "transport-transit", "53-4011": "transport-rail",
  "53-5021": "transport-ship",
};

// Fail loudly on a duplicate SOC key: the last one silently wins, which
// quietly strips a category of its data.
{
  const keys = Object.keys(SOC_TO_CATEGORY);
  if (keys.length !== new Set(keys).size) throw new Error("duplicate SOC key in SOC_TO_CATEGORY");
}

export { SOC_TO_CATEGORY };

const STATE_NAME_TO_CODE = {
  "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR",
  "California": "CA", "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE",
  "District of Columbia": "DC", "Florida": "FL", "Georgia": "GA", "Hawaii": "HI",
  "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA",
  "Kansas": "KS", "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME",
  "Maryland": "MD", "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN",
  "Mississippi": "MS", "Missouri": "MO", "Montana": "MT", "Nebraska": "NE",
  "Nevada": "NV", "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM",
  "New York": "NY", "North Carolina": "NC", "North Dakota": "ND", "Ohio": "OH",
  "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA", "Rhode Island": "RI",
  "South Carolina": "SC", "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX",
  "Utah": "UT", "Vermont": "VT", "Virginia": "VA", "Washington": "WA",
  "West Virginia": "WV", "Wisconsin": "WI", "Wyoming": "WY",
};

export { STATE_NAME_TO_CODE };

// How specific an O_GROUP is. Higher wins when several rows map to one category.
export const GROUP_RANK = { detailed: 4, broad: 3, minor: 2, major: 1, total: 0 };

export function parseWage(val) {
  if (val === undefined || val === null) return null;
  const s = String(val).replace(/[$,]/g, "").trim();
  if (s === "" || s === "*" || s === "**" || s === "#") return null;
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

/** [p10, p25, p50, p75, p90, mean], or null when the row is unusable. */
export function rowToTuple(row) {
  const p50 = parseWage(row.A_MEDIAN);
  const mean = parseWage(row.A_MEAN);
  if (p50 === null) return null;

  const p10 = parseWage(row.A_PCT10);
  const p25 = parseWage(row.A_PCT25);
  const p75 = parseWage(row.A_PCT75);
  const p90 = parseWage(row.A_PCT90);

  // Require the full published distribution; partial rows would reintroduce
  // the guesswork these scripts exist to remove.
  if (p10 === null || p25 === null || p75 === null || p90 === null) return null;

  const ordered = [p10, p25, p50, p75, p90];
  for (let i = 1; i < ordered.length; i++) {
    if (ordered[i] < ordered[i - 1]) return null;
  }
  return [p10, p25, p50, p75, p90, mean ?? p50];
}
