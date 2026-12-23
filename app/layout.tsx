import type { Metadata } from "next";

import localFont from "next/font/local";
import "./globals.css";
import Footer from "@/components/Footer";
import Masthead from "@/components/Masthead";
import Analytics from "@/components/Analytics";

// Source Serif 4 carries the prose: a text serif built for reading on screen,
// institutional without being stiff.
// Both fonts are stored in app/fonts (SIL Open Font License), so a build never
// depends on reaching Google Fonts.
const sourceSerif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin-wght-normal.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/source-serif-4-latin-wght-italic.woff2", weight: "200 900", style: "italic" },
  ],
  variable: "--font-source-serif",
  display: "swap",
});
const plexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/ibm-plex-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

const SITE_URL = "https://rankmysalary.com";
const OG_IMAGE = `${SITE_URL}/opengraph-image`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "RankMySalary",
  authors: [{ name: "RankMySalary" }],

  title: "Salary Percentile Calculator — See Where You Rank by Job & State (2025 BLS Data)",
  description:
    "Free salary percentile calculator using official BLS data. Enter your salary, job category, and state to instantly see what percentile you're in nationally and in your state. Covers 116 occupations across all 50 US states.",
  openGraph: {
    title: "Salary Percentile Calculator | See Where You Rank",
    description:
      "Free tool using BLS data. See what percentile your salary is in nationally and in your state across 116 occupations.",
    type: "website",
    url: SITE_URL,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Salary Percentile Calculator" }],
    siteName: "Salary Percentile Calculator",
  },

  twitter: {
    card: "summary_large_image",
    title: "Is Your Salary Above Average? Find Out Free",
    description:
      "Enter your salary and job to see your percentile rank using official BLS data",
    images: [OG_IMAGE],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },

  verification: {
    google: "4yYCc4UhI_s5Urqtehissopxqu2WlKjEdBqhikuRnpQ",
  },

  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sourceSerif.variable} ${plexSans.variable} h-full antialiased`}>
      <head>
        {/*
          AdSense loader removed: the publisher account is not currently serving.
          Re-add it only after reinstatement or after switching ad networks, and
          keep public/ads.txt in sync with whichever network is live.
        */}
        {/* Google Analytics — inline config (queues commands until Analytics loads gtag.js) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-NZ2K0JHXRE');`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: "RankMySalary",
                  url: SITE_URL,
                  description:
                    "Independent publisher of free salary percentile tools built on US Bureau of Labor Statistics wage data.",
                  contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: "contact@rankmysalary.com",
                    url: `${SITE_URL}/contact`,
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  url: SITE_URL,
                  name: "RankMySalary",
                  publisher: { "@id": `${SITE_URL}/#organization` },
                },
                {
                  "@type": "WebApplication",
                  name: "Salary Percentile Calculator",
                  description:
                    "Free salary percentile calculator using BLS OEWS wage data across 116 occupations.",
                  applicationCategory: "FinanceApplication",
                  operatingSystem: "Web",
                  url: SITE_URL,
                  isAccessibleForFree: true,
                  publisher: { "@id": `${SITE_URL}/#organization` },
                  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
                },
              ],
            }),
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <Analytics />
        <Masthead />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
