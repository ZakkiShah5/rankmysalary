"use client";

import { useState } from "react";
import type { PercentileData } from "@/lib/blsData";
import { describePercentile } from "@/lib/blsData";
import { fmt } from "@/lib/format";
import { track } from "@/lib/track";

type Props = {
  salary: number;
  job: string;
  place: string;
  data: PercentileData;
  estimated: boolean;
};

/**
 * Turns a result into something to use: a target, a message to a manager and a
 * page to print. Everything is built in the browser.
 */
export default function PayReport({ salary, job, place, data, estimated }: Props) {
  const targets = [
    { id: "p25", label: "25th percentile", value: data.p25 },
    { id: "p50", label: "Median", value: data.p50 },
    { id: "p75", label: "75th percentile", value: data.p75 },
    { id: "p90", label: "90th percentile", value: data.p90 },
  ].filter((t) => t.value > salary);
  const [picked, setPicked] = useState<string | null>(null);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  const target = targets.find((t) => t.id === picked) ?? targets[0];
  const position = describePercentile(salary, data);
  const source = estimated
    ? "an estimate based on US Bureau of Labor Statistics national wages (May 2025)"
    : "US Bureau of Labor Statistics wage data (May 2025)";

  const raise = target ? target.value - salary : 0;
  const message = target
    ? `Hi [manager's name],\n\n` +
      `I'd like to talk about my pay. Could we find 30 minutes in the next two weeks?\n\n` +
      `Over the past year I have [your strongest result, with a number]. ` +
      `I also compared my salary with ${source} for ${job} in ${place}. ` +
      `At ${fmt(salary)}, I am ${position}. The ${target.label.toLowerCase()} is ${fmt(target.value)}.\n\n` +
      `I'd like to discuss moving to ${fmt(target.value)}, and if that isn't possible now, what it would take to get there.\n\n` +
      `Thank you,\n[your name]`
    : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("done");
      track("report_copy");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied("idle"), 2500);
  }

  return (
    <section className="panel p-6 print-area" aria-labelledby="pay-report-heading">
      <h2 id="pay-report-heading" className="text-base mb-1">Your pay report</h2>
      <p className="text-sm mb-5" style={{ color: "var(--ink-muted)" }}>
        {job}, {place}. {fmt(salary)} a year is {position}.
      </p>

      {!target ? (
        <p className="text-sm" style={{ maxWidth: "62ch" }}>
          You already earn more than the 90th percentile, which is {fmt(data.p90)}. Public data
          cannot say how much further the top goes, so use offers and recruiters to judge a move.
        </p>
      ) : (
        <>
          <fieldset className="no-print mb-5">
            <legend className="label mb-2">What are you aiming for?</legend>
            <div className="flex flex-wrap gap-2">
              {targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={t.id === target.id}
                  onClick={() => setPicked(t.id)}
                  className={`btn ${t.id === target.id ? "btn-primary" : "btn-quiet"}`}
                  style={{ padding: "0.5rem 0.85rem", fontSize: "0.85rem" }}
                >
                  {t.label}, {fmt(t.value)}
                </button>
              ))}
            </div>
          </fieldset>

          <table className="table-data mb-6">
            <tbody>
              <tr><td>Your salary</td><td className="n">{fmt(salary)}</td></tr>
              <tr><td>Target ({target.label.toLowerCase()})</td><td className="n">{fmt(target.value)}</td></tr>
              <tr>
                <td>Raise needed</td>
                <td className="n">{fmt(raise)} ({((raise / salary) * 100).toFixed(1)}%)</td>
              </tr>
            </tbody>
          </table>

          <h3 className="mb-2" style={{ fontSize: "1rem" }}>Message to your manager</h3>
          <p
            className="text-sm p-4 panel-sunk mb-4"
            style={{ whiteSpace: "pre-wrap", fontFamily: "var(--font-sans)" }}
          >
            {message}
          </p>
          <div className="no-print flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={copy}>
              {copied === "done" ? "Copied" : copied === "failed" ? "Select the text to copy it" : "Copy message"}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => { track("report_print"); window.print(); }}
            >
              Print or save as PDF
            </button>
          </div>
        </>
      )}
      <p className="text-xs mt-5" style={{ color: "var(--ink-muted)" }}>
        {estimated
          ? `BLS does not publish this wage for ${place}, so these figures are our estimate. Check them before relying on them.`
          : "Source: BLS Occupational Employment and Wage Statistics, May 2025. Base wages only, all experience levels."}
      </p>
    </section>
  );
}
