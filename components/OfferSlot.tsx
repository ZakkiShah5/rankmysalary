"use client";

import { OFFERS } from "@/lib/offers";
import { track } from "@/lib/track";

export default function OfferSlot() {
  if (OFFERS.length === 0) return null;
  return (
    <aside className="panel p-6" aria-label="Recommended tools">
      <ul className="flex flex-col gap-5">
        {OFFERS.map((o) => (
          <li key={o.id}>
            <h3 className="mb-1">{o.title}</h3>
            <p className="text-sm mb-2" style={{ color: "var(--ink-muted)" }}>{o.text}</p>
            <a
              href={o.url}
              target="_blank"
              rel="sponsored noopener"
              onClick={() => track(`offer_${o.id}`)}
              className="text-sm font-semibold"
            >
              {o.cta}
            </a>
          </li>
        ))}
      </ul>
      <p className="text-xs mt-4" style={{ color: "var(--ink-muted)" }}>
        We earn a commission if you buy through these links. It never changes the wage figures.
      </p>
    </aside>
  );
}
