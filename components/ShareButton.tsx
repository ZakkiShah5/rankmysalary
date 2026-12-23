"use client";

import { useState } from "react";
import { track } from "@/lib/track";

export interface ShareCardData {
  nationalPercentile: number;
  /** e.g. "at the 64th percentile" or "above the 90th percentile" */
  position: string;
  categoryLabel: string;
}

function headline({ position, nationalPercentile }: ShareCardData): string {
  if (position.startsWith("above")) return "Top 10%";
  if (position.startsWith("below")) return "Under 10th percentile";
  return `More than ${nationalPercentile}%`;
}

/** The card shows a position, never the salary: people share these publicly. */
async function generateCard(data: ShareCardData): Promise<Blob> {
  const W = 1200, H = 630, X = 80;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const css = getComputedStyle(document.body);
  const serif = css.fontFamily || "Georgia, serif";
  const sans = css.getPropertyValue("--font-plex-sans") || "system-ui, sans-serif";
  const text = (t: string, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(t, X, y);
  };

  ctx.fillStyle = "#f1f4f0";
  ctx.fillRect(0, 0, W, H);
  text("What I earn compares like this", 128, `400 34px ${serif}`, "#38463f");
  text(headline(data), 248, `600 104px ${serif}`, "#c0531c");

  let job = `of ${data.categoryLabel} in the US`;
  ctx.font = `600 38px ${serif}`;
  while (ctx.measureText(job).width > W - X * 2 && job.length > 12) job = `${job.slice(0, -2)}…`;
  text(job, 314, `600 38px ${serif}`, "#15201b");

  const barY = 396, barW = W - X * 2, at = X + (data.nationalPercentile / 100) * barW;
  ctx.fillStyle = "#d9dfd7";
  ctx.fillRect(X, barY, barW, 34);
  ctx.fillStyle = "#1c5b49";
  ctx.fillRect(X, barY, at - X, 34);
  ctx.fillStyle = "#c0531c";
  ctx.fillRect(at - 3, barY - 16, 6, 66);
  text("Lowest paid", barY + 76, `400 22px ${sans}`, "#58665e");
  ctx.textAlign = "right";
  ctx.fillText("Highest paid", W - X, barY + 76);
  ctx.textAlign = "left";

  text("Check yours free at rankmysalary.com", 556, `600 30px ${sans}`, "#1c5b49");
  text("Data: US Bureau of Labor Statistics, May 2025", 592, `400 20px ${sans}`, "#58665e");

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Canvas toBlob failed"))), "image/png");
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SITE = "https://rankmysalary.com";

function utmUrl(source: string) {
  return `${SITE}/?utm_source=${source}&utm_medium=social&utm_campaign=result_share`;
}

function buildShareUrl(platform: "twitter" | "linkedin" | "reddit", data: ShareCardData) {
  const text = data.position.startsWith("above")
    ? `I'm in the top 10% of ${data.categoryLabel} in the US. Where does your pay sit?`
    : data.position.startsWith("below")
      ? `I checked how my pay compares with other ${data.categoryLabel} in the US. Where does yours sit?`
      : `I earn more than about ${data.nationalPercentile}% of ${data.categoryLabel} in the US. Where does your pay sit?`;
  const title = `How my pay compares: ${data.categoryLabel}`;

  switch (platform) {
    case "twitter":
      return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(utmUrl("twitter"))}`;
    case "linkedin":
      return (
        `https://www.linkedin.com/shareArticle?mini=true` +
        `&url=${encodeURIComponent(utmUrl("linkedin"))}` +
        `&title=${encodeURIComponent(title)}` +
        `&summary=${encodeURIComponent(text)}`
      );
    case "reddit":
      return (
        `https://reddit.com/submit` +
        `?url=${encodeURIComponent(utmUrl("reddit"))}` +
        `&title=${encodeURIComponent(title)}`
      );
  }
}

type DownloadStatus = "idle" | "generating" | "done" | "error";

export default function ShareButton({ data }: { data: ShareCardData }) {
  const [dlStatus, setDlStatus] = useState<DownloadStatus>("idle");

  async function handleDownload() {
    setDlStatus("generating");
    try {
      const blob = await generateCard(data);
      downloadBlob(blob, "my-salary-percentile.png");
      track("share_download");
      setDlStatus("done");
      setTimeout(() => setDlStatus("idle"), 2500);
    } catch {
      setDlStatus("error");
      setTimeout(() => setDlStatus("idle"), 2500);
    }
  }

  function handleSocialShare(platform: "twitter" | "linkedin" | "reddit") {
    track(`share_${platform}`);
    const url = buildShareUrl(platform, data);
    window.open(url, "_blank", "noopener,noreferrer,width=600,height=500");
  }

  const isGenerating = dlStatus === "generating";

  return (
    <div
      className="text-left"
    >
      <h2 className="text-base mb-1">Share your result</h2>
      <p className="text-xs text-[color:#58665e] mb-5">
        The card shows your position, not your salary.
      </p>

      {/* Download card */}
      <button
        onClick={handleDownload}
        disabled={isGenerating}
        className="btn btn-primary w-full flex items-center justify-center gap-2.5 mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            Generating…
          </>
        ) : dlStatus === "done" ? (
          <>
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15l-4.121-4.121a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Downloaded
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Download result card
          </>
        )}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-px" style={{ background: "#d9dfd7" }} />
        <span className="label text-[color:var(--ink-muted)]">Share on</span>
        <div className="flex-1 h-px" style={{ background: "#d9dfd7" }} />
      </div>

      {/* Platform buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">

        {/* Twitter / X */}
        <button
          onClick={() => handleSocialShare("twitter")}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer"
          style={{ background: "#f0f1ef", border: "1px solid #c9cfc7", color: "#15201b" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#d9dfd7"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#e8ece6"; }}
        >
          {/* X (Twitter) icon */}
          <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Post on X
        </button>

        {/* LinkedIn */}
        <button
          onClick={() => handleSocialShare("linkedin")}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer"
          style={{ background: "rgba(10,102,194,0.10)", border: "1px solid rgba(10,102,194,0.32)", color: "#0a66c2" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(10,102,194,0.20)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(10,102,194,0.10)"; }}
        >
          {/* LinkedIn icon */}
          <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
          Share on LinkedIn
        </button>

        {/* Reddit */}
        <button
          onClick={() => handleSocialShare("reddit")}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer"
          style={{ background: "rgba(255,69,0,0.10)", border: "1px solid rgba(255,69,0,0.32)", color: "#c93c06" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,69,0,0.22)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,69,0,0.10)"; }}
        >
          {/* Reddit icon */}
          <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
          </svg>
          Post on Reddit
        </button>


      </div>

      {dlStatus === "error" && (
        <p className="mt-3 text-xs text-[color:var(--you)] text-center">
          Something went wrong generating the card. Please try again.
        </p>
      )}

      <p className="mt-4 text-xs text-[color:var(--ink-muted)] text-center">
        Download the card first, then attach it when posting.
      </p>
    </div>
  );
}
