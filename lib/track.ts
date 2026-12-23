/**
 * Sends a named event to Google Analytics. Event names only: never pass a
 * salary, a job or a state, because the site promises those stay in the browser.
 */
export function track(event: string) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", event);
}
