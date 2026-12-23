/**
 * buildStateData.mjs — generate lib/stateData.ts from the real BLS OEWS
 * state-level wage file.
 *
 * WHY THIS EXISTS
 * ---------------
 * Before this script is run, every state figure on the site is produced by
 * multiplying national wages by a single per-state index. That is an
 * approximation: it makes every occupation share one identical state ranking
 * and every percentile sit the same distance from national. This script
 * replaces those with the figures BLS actually publishes per state.
 *
 * USAGE
 * -----
 *   1. Download the OEWS state file (about 25 MB):
 *        https://www.bls.gov/oes/special.requests/oesm24st.zip
 *   2. Put the .zip in the project root. Do not unzip it.
 *   3. node scripts/buildStateData.mjs
 *
 * It only ever writes lib/stateData.ts. It never touches lib/blsData.ts.
 */

import {
  SOC_TO_CATEGORY, STATE_NAME_TO_CODE, GROUP_RANK, rowToTuple,
} from "./socMap.mjs";
import { readdirSync, existsSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const AdmZip = require("adm-zip");
const XLSX = require("xlsx");

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

// BLS top-codes annual wages at this value for the May 2024 release.
// Rows at the cap are published as "#" and the true upper tail is unknown.

// A duplicate SOC key silently drops a category (last one wins), which is
// invisible until you notice a category has no state data. Fail loudly.

function findStateZip() {
  const explicit = process.argv[2];
  if (explicit) {
    if (!existsSync(explicit)) {
      throw new Error(`File not found: ${explicit}`);
    }
    return explicit;
  }
  const candidates = readdirSync(ROOT).filter((f) =>
    /^oesm\d{2}st\.zip$/i.test(f) || /^oes.*state.*\.zip$/i.test(f)
  );
  if (candidates.length === 0) {
    throw new Error(
      "No OEWS state zip found in the project root.\n" +
      "  Download https://www.bls.gov/oes/special.requests/oesm24st.zip\n" +
      "  and place it here (do not unzip), then run this script again.\n" +
      "  Or pass a path:  node scripts/buildStateData.mjs path/to/file.zip"
    );
  }
  // Newest release year first.
  candidates.sort().reverse();
  return join(ROOT, candidates[0]);
}

function readRows(zipPath) {
  const zip = new AdmZip(zipPath);
  const entries = zip.getEntries().filter((e) => !e.isDirectory);

  const excel = entries.filter((e) => /\.(xlsx|xlsb|xls)$/i.test(e.entryName));
  const csv = entries.filter((e) => /\.csv$/i.test(e.entryName));

  const pick = excel[0] ?? csv[0];
  if (!pick) {
    throw new Error(
      `No .xlsx or .csv inside ${zipPath}. Contents:\n  ` +
      entries.map((e) => e.entryName).join("\n  ")
    );
  }
  console.log(`  Reading ${pick.entryName} ...`);
  const wb = XLSX.read(pick.getData(), { type: "buffer", raw: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { defval: null });
}

// ── Run ───────────────────────────────────────────────────────────────────────
const zipPath = findStateZip();
console.log(`Parsing ${zipPath}`);
const rows = readRows(zipPath);
console.log(`  ${rows.length.toLocaleString()} rows`);

const releaseMatch = /oesm(\d{2})st/i.exec(zipPath);
const release = releaseMatch ? `May 20${releaseMatch[1]}` : "unknown release";

/** out[category][stateCode] = { tuple, rank } */
const out = {};
let matchedRows = 0;

for (const row of rows) {
  const occ = String(row.OCC_CODE ?? "").trim();
  const category = SOC_TO_CATEGORY[occ];
  if (!category) continue;

  const stateName = String(row.AREA_TITLE ?? "").trim();
  const code = STATE_NAME_TO_CODE[stateName];
  if (!code) continue;

  // Cross-industry rows only; skip ownership/industry breakdowns.
  const naics = String(row.NAICS ?? "000000").trim();
  if (naics !== "000000" && naics !== "0" && naics !== "") continue;

  const tuple = rowToTuple(row);
  if (!tuple) continue;

  const group = String(row.O_GROUP ?? "").trim().toLowerCase();
  const rank = GROUP_RANK[group] ?? 0;

  out[category] ??= {};
  const existing = out[category][code];
  if (!existing || rank > existing.rank) {
    out[category][code] = { tuple, rank };
  }
  matchedRows++;
}

const categories = Object.keys(out).sort();
const expectedCategories = new Set(Object.values(SOC_TO_CATEGORY)).size;
const totalCells = categories.reduce((n, c) => n + Object.keys(out[c]).length, 0);
const maxCells = expectedCategories * 51;
const coverage = maxCells === 0 ? 0 : (totalCells / maxCells) * 100;

console.log(`  Matched rows:   ${matchedRows.toLocaleString()}`);
console.log(`  Categories:     ${categories.length} / ${expectedCategories}`);
console.log(`  Occupation×state cells: ${totalCells.toLocaleString()} / ${maxCells.toLocaleString()} (${coverage.toFixed(1)}%)`);

const missing = [...new Set(Object.values(SOC_TO_CATEGORY))]
  .filter((c) => !out[c])
  .sort();
if (missing.length) {
  console.log(`  No data for ${missing.length} categories (they keep the estimated fallback):`);
  console.log(`    ${missing.join(", ")}`);
}

if (coverage < 25) {
  console.error(
    `\nABORTED: only ${coverage.toFixed(1)}% coverage — that usually means the ` +
    `column names or SOC codes in this file differ from what this script expects.\n` +
    `Nothing was written. Check the first row's columns:\n  ` +
    Object.keys(rows[0] ?? {}).join(", ")
  );
  process.exit(1);
}

// ── Emit lib/stateData.ts ─────────────────────────────────────────────────────
const lines = [];
lines.push("/**");
lines.push(" * ─────────────────────────────────────────────────────────────────────────────");
lines.push(" * GENERATED FILE — do not edit by hand.");
lines.push(" *");
lines.push(` * Real BLS OEWS state-level annual wage percentiles (${release}).`);
lines.push(` * Source file: ${zipPath.split(/[\\/]/).pop()}`);
lines.push(` * Generated:   ${new Date().toISOString().slice(0, 10)}`);
lines.push(" *");
lines.push(" *   STATE_DATA[occupationKey][stateCode] = [p10, p25, p50, p75, p90, mean]");
lines.push(" *");
lines.push(" * Regenerate with:  node scripts/buildStateData.mjs");
lines.push(" * ─────────────────────────────────────────────────────────────────────────────");
lines.push(" */");
lines.push("");
lines.push("/** [p10, p25, p50, p75, p90, mean] — annual wages in USD. */");
lines.push("export type WageTuple = [number, number, number, number, number, number];");
lines.push("");
lines.push(`/** The OEWS release these state figures come from. */`);
lines.push(`export const STATE_DATA_RELEASE = ${JSON.stringify(release)};`);
lines.push("");
lines.push("export const STATE_DATA: Record<string, Record<string, WageTuple>> = {");
for (const cat of categories) {
  const byState = out[cat];
  const states = Object.keys(byState).sort();
  const entries = states.map((s) => `${s}:[${byState[s].tuple.join(",")}]`).join(",");
  lines.push(`  ${JSON.stringify(cat)}: {${entries}},`);
}
lines.push("};");
lines.push("");
lines.push("/** True once real per-state BLS figures have been generated into this file. */");
lines.push("export const HAS_REAL_STATE_DATA = Object.keys(STATE_DATA).length > 0;");
lines.push("");

const outPath = join(ROOT, "lib", "stateData.ts");
writeFileSync(outPath, lines.join("\n"), "utf8");

console.log(`\nWrote ${outPath}`);
console.log("Next: npm run build");
