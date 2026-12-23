/**
 * buildNationalData.mjs — generate lib/nationalData.ts from the real BLS OEWS
 * national wage file.
 *
 * WHY THIS EXISTS
 * ---------------
 * The national figures in lib/blsData.ts were written by hand and, by their
 * own comment, partly estimated from published percentile ratios. That was
 * tolerable while state figures were estimates too. It stopped being
 * tolerable once state data became real: a 2025 state wage compared against a
 * 2024 hand-written national wage turns a year of wage growth into an apparent
 * geographic effect on every page.
 *
 * This reads the same occupations, by the same SOC codes, from the same
 * release as the state builder.
 *
 * USAGE
 *   1. Download https://www.bls.gov/oes/special-requests/oesm25nat.zip
 *   2. Put the .zip in the project root. Do not unzip it.
 *   3. node scripts/buildNationalData.mjs
 */

import { readdirSync, existsSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { SOC_TO_CATEGORY, GROUP_RANK, rowToTuple } from "./socMap.mjs";

const require = createRequire(import.meta.url);
const AdmZip = require("adm-zip");
const XLSX = require("xlsx");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function findZip() {
  const explicit = process.argv[2];
  if (explicit) {
    if (!existsSync(explicit)) throw new Error(`File not found: ${explicit}`);
    return explicit;
  }
  const c = readdirSync(ROOT).filter((f) => /^oesm\d{2}nat\.zip$/i.test(f) || /^oesnat\.zip$/i.test(f));
  if (!c.length) {
    throw new Error(
      "No OEWS national zip found in the project root.\n" +
      "  Download https://www.bls.gov/oes/special-requests/oesm25nat.zip\n" +
      "  and place it here (do not unzip), then run this script again."
    );
  }
  c.sort().reverse();
  return join(ROOT, c[0]);
}

function readRows(zipPath) {
  const zip = new AdmZip(zipPath);
  const entries = zip.getEntries().filter((e) => !e.isDirectory);
  const pick = entries.find((e) => /\.(xlsx|xlsb|xls)$/i.test(e.entryName))
            ?? entries.find((e) => /\.csv$/i.test(e.entryName));
  if (!pick) throw new Error(`No .xlsx or .csv inside ${zipPath}`);
  console.log(`  Reading ${pick.entryName} ...`);
  const wb = XLSX.read(pick.getData(), { type: "buffer", raw: true });
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null });
}

const zipPath = findZip();
console.log(`Parsing ${zipPath}`);
const rows = readRows(zipPath);
console.log(`  ${rows.length.toLocaleString()} rows`);

const release = (() => {
  const m = /oesm(\d{2})nat/i.exec(zipPath);
  return m ? `May 20${m[1]}` : "unknown release";
})();

const out = {};
let matched = 0;
let allOccupations = null;

for (const row of rows) {
  const occ = String(row.OCC_CODE ?? "").trim();

  // The all-occupations row backs the "what all US workers earn" chart.
  if (occ === "00-0000") {
    const t = rowToTuple(row);
    if (t) allOccupations = t;
  }

  const category = SOC_TO_CATEGORY[occ];
  if (!category) continue;

  // Cross-industry rows only.
  const naics = String(row.NAICS ?? "000000").trim();
  if (naics !== "000000" && naics !== "0" && naics !== "") continue;

  const tuple = rowToTuple(row);
  if (!tuple) continue;

  const rank = GROUP_RANK[String(row.O_GROUP ?? "").trim().toLowerCase()] ?? 0;
  if (!out[category] || rank > out[category].rank) out[category] = { tuple, rank };
  matched++;
}

const cats = Object.keys(out).sort();
const expected = new Set(Object.values(SOC_TO_CATEGORY)).size;
console.log(`  Matched rows: ${matched.toLocaleString()}`);
console.log(`  Categories:   ${cats.length} / ${expected}`);
if (allOccupations) console.log(`  All-occupation median: $${allOccupations[2].toLocaleString()}`);

const missing = [...new Set(Object.values(SOC_TO_CATEGORY))].filter((c) => !out[c]).sort();
if (missing.length) console.log(`  No national data for: ${missing.join(", ")}`);

if (cats.length < expected * 0.5) {
  console.error(`\nABORTED: only ${cats.length}/${expected} categories matched. Nothing written.`);
  console.error(`  Columns seen: ${Object.keys(rows[0] ?? {}).join(", ")}`);
  process.exit(1);
}

const L = [];
L.push("/**");
L.push(" * ─────────────────────────────────────────────────────────────────────────────");
L.push(" * GENERATED FILE — do not edit by hand.");
L.push(" *");
L.push(` * Real BLS OEWS national annual wage percentiles (${release}).`);
L.push(` * Source file: ${zipPath.split(/[\\/]/).pop()}`);
L.push(` * Generated:   ${new Date().toISOString().slice(0, 10)}`);
L.push(" *");
L.push(" *   NATIONAL_DATA_REAL[occupationKey] = [p10, p25, p50, p75, p90, mean]");
L.push(" *");
L.push(" * Generated from the same SOC codes and the same release as");
L.push(" * lib/stateData.ts, so state-versus-national comparisons are like-for-like.");
L.push(" *");
L.push(" * Regenerate with:  node scripts/buildNationalData.mjs");
L.push(" * ─────────────────────────────────────────────────────────────────────────────");
L.push(" */");
L.push("");
L.push("import type { WageTuple } from \"./stateData\";");
L.push("");
L.push(`export const NATIONAL_DATA_RELEASE = ${JSON.stringify(release)};`);
L.push("");
if (allOccupations) {
  L.push("/** All occupations combined — the whole US workforce. */");
  L.push(`export const ALL_OCCUPATIONS: WageTuple = [${allOccupations.join(",")}];`);
  L.push("");
}
L.push("export const NATIONAL_DATA_REAL: Record<string, WageTuple> = {");
for (const c of cats) L.push(`  ${JSON.stringify(c)}: [${out[c].tuple.join(",")}],`);
L.push("};");
L.push("");
L.push("export const HAS_REAL_NATIONAL_DATA = Object.keys(NATIONAL_DATA_REAL).length > 0;");
L.push("");

writeFileSync(join(ROOT, "lib", "nationalData.ts"), L.join("\n"), "utf8");
console.log(`\nWrote lib/nationalData.ts`);
