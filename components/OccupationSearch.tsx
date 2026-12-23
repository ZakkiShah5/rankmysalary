"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JOB_CATEGORIES } from "@/lib/blsData";
import { SLUG_BY_KEY } from "@/lib/slugs";

function findSlug(query: string): string | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  // Priority: starts-with label word, then any contains match
  for (const cat of JOB_CATEGORIES) {
    const label = cat.label.toLowerCase();
    if (label.startsWith(q)) return SLUG_BY_KEY[cat.value] ?? null;
  }
  for (const cat of JOB_CATEGORIES) {
    if (cat.label.toLowerCase().includes(q)) return SLUG_BY_KEY[cat.value] ?? null;
  }
  return null;
}

export default function OccupationSearch() {
  const [query, setQuery] = useState("");
  const [noMatch, setNoMatch] = useState(false);
  const router = useRouter();

  function handleGo() {
    const slug = findSlug(query);
    if (slug) {
      router.push(`/salary/${slug}`);
    } else {
      setNoMatch(true);
      setTimeout(() => setNoMatch(false), 2500);
    }
  }

  return (
    <div
      className="panel px-8 py-6 max-w-lg w-full mt-4"
      style={{ border: "1px solid var(--rule)" }}
    >
      <p className="label text-[color:var(--ink-faint)] mb-4">
        Search Occupations
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setNoMatch(false); }}
          onKeyDown={(e) => e.key === "Enter" && handleGo()}
          placeholder="Search occupations…"
          className="field flex-1 text-sm"
        />
        <button
          onClick={handleGo}
          className="btn btn-primary whitespace-nowrap"
        >
          Go →
        </button>
      </div>
      {noMatch && (
        <p className="text-xs text-[color:var(--ink-muted)] mt-2">
          No match found — try a keyword like &ldquo;nurse&rdquo;, &ldquo;software&rdquo;, or &ldquo;teacher&rdquo;.
        </p>
      )}
    </div>
  );
}
