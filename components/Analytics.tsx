"use client";

import { useEffect } from "react";

const GA_ID = "G-NZ2K0JHXRE";
const SIGNALS = ["pointerdown", "keydown", "touchstart", "scroll"] as const;

/**
 * Loads Google Analytics on the first sign of a person: a scroll, tap or key.
 * Over 97% of the sessions recorded in autumn 2026 showed no engagement, most of
 * them bots, which made the numbers useless. The cost is that a visitor who reads the top of
 * a page and leaves without scrolling is not counted either.
 */
export default function Analytics() {
  useEffect(() => {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      SIGNALS.forEach((s) => window.removeEventListener(s, start));
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      document.head.appendChild(script);
    };
    SIGNALS.forEach((s) => window.addEventListener(s, start, { passive: true }));
    return () => SIGNALS.forEach((s) => window.removeEventListener(s, start));
  }, []);
  return null;
}
