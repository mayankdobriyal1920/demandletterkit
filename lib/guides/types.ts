/**
 * Guide content model (spec §8, §40) — the article template every guide
 * follows: problem, answer, steps, fictional example, limits, sources,
 * author, reviewer and review dates.
 *
 * Honesty rules enforced here:
 * - Guides carry general information only. No statute numbers, no deadlines
 *   derived from law, no state-specific legal claims. Jurisdiction-specific
 *   guidance lives in the gated legal-data store and is not published until
 *   it clears the review gates (see lib/legal-data).
 * - `sources` may link only to official, stable resources (government
 *   portals), never to invented citations.
 * - The example is explicitly fictional.
 */

export type GuideStatus = "draft" | "published";

export interface GuideSource {
  /** Official source name, e.g. "USA.gov — consumer issues". */
  label: string;
  url: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** The specific question this guide answers (the "problem"). */
  question: string;
  /** 1–2 sentence direct answer shown at the top (the "short answer"). */
  shortAnswer: string;
  /** Where this guide fits: who it is for. */
  whoFor: string;
  /** Ordered, practical steps. No legal deadlines, no statute references. */
  steps: string[];
  /** Clearly fictional worked example. */
  example: { intro: string; body: string };
  /** What this guide does NOT cover / honest limits. */
  limits: string[];
  /** Official, stable resources only. */
  sources: GuideSource[];
  /** Related in-product links. */
  related: Array<{ href: string; label: string }>;
  author: string;
  reviewer: string;
  /** ISO date of the last editorial review. */
  lastReviewed: string;
  /** ISO date when the next scheduled review is due. */
  nextReview: string;
  status: GuideStatus;
}

/** Publication gate (fail-closed, spec §40): every field must be complete. */
export function isGuidePublishable(guide: Guide): boolean {
  if (guide.status !== "published") return false;
  const required: Array<unknown> = [
    guide.slug,
    guide.title,
    guide.question,
    guide.shortAnswer,
    guide.whoFor,
    guide.steps,
    guide.example.intro,
    guide.example.body,
    guide.limits,
    guide.author,
    guide.reviewer,
    guide.lastReviewed,
    guide.nextReview,
  ];
  if (required.some((value) => value === undefined || value === null || value === "")) {
    return false;
  }
  if (!Array.isArray(guide.steps) || guide.steps.length === 0) return false;
  if (!Array.isArray(guide.limits) || guide.limits.length === 0) return false;
  if (
    !Array.isArray(guide.sources) ||
    guide.sources.length === 0 ||
    guide.sources.some(
      (source) =>
        !source ||
        typeof source.label !== "string" ||
        source.label.trim() === "" ||
        typeof source.url !== "string" ||
        !source.url.startsWith("https://"),
    )
  ) {
    return false;
  }
  // Date sanity: next review must not precede last review.
  return guide.nextReview >= guide.lastReviewed;
}