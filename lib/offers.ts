/**
 * Affiliate offers shown under a calculator result.
 *
 * Empty means nothing is shown anywhere. To switch one on, join the company's
 * affiliate programme, then add an entry with the tracking link they give you:
 *
 *   {
 *     id: "resume-builder",
 *     title: "Update your resume before you ask",
 *     text: "One honest sentence on what it does and what it costs.",
 *     cta: "See the resume builder",
 *     url: "https://...your tracking link...",
 *   }
 *
 * Only list things you would recommend without the commission. The disclosure
 * line is added automatically and must stay: US rules require it.
 */
export type Offer = { id: string; title: string; text: string; cta: string; url: string };

export const OFFERS: Offer[] = [];
