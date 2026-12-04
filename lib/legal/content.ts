/**
 * Legal content data model (spec §8).
 *
 * Models a single piece of legal content (a rule, citation, summary or
 * jurisdiction note) with full attribution: source, citation, effective date,
 * verified date, next review, review status, reviewer and version. Nothing
 * here is legal advice — it records what a source says and when it was last
 * checked.
 */

export type LegalContentReviewStatus =
  | "draft"
  | "pending-verification"
  | "verified"
  | "unpublished";

export type LegalContentSourceType =
  | "state-statute"
  | "state-agency"
  | "state-court"
  | "federal-agency"
  | "secondary";

export type LegalContent = {
  /** Opaque license reference the content applies to, if any. */
  licenses_id: string | null;
  /** Opaque case reference the content applies to, if any. */
  case_id: string | null;
  /** Stable key for the rule (e.g. "state.deposit.deadline"). */
  rule_key: string;
  /** Plain-language summary of what the source says. */
  summary: string;
  /** Named source the summary traces to. */
  source: string;
  /** Source hierarchy tier; secondary sources cannot establish a definitive rule. */
  source_type: LegalContentSourceType;
  /** Citation within the source, if any. */
  citation: string | null;
  /** Date the source rule took effect, if known. */
  effective_date: string | null;
  /** Date the summary was last checked against the source. */
  verified_date: string | null;
  /** Date the summary is next due for re-check. */
  next_review: string | null;
  /** Current review status. */
  review_status: LegalContentReviewStatus;
  /** Reviewer who last verified the content. */
  reviewer: string | null;
  /** Content version, incremented on each verified change. */
  version: string;
  /** Exceptions or limits on when the summary applies. */
  exceptions: string[];
};

/** Every field the publication gate requires. */
const REQUIRED_KEYS: Array<keyof LegalContent> = [
  "rule_key",
  "summary",
  "source",
  "source_type",
  "review_status",
  "reviewer",
  "version",
];

const OFFICIAL_SOURCE_TYPES = new Set<LegalContentSourceType>([
  "state-statute",
  "state-agency",
  "state-court",
  "federal-agency",
]);

/**
 * Fail-closed publication gate: legal content renders only when every
 * required field is present, the content is verified, and its rule is based
 * on an official source rather than secondary context.
 */
export function isLegalContentPublishable(content: LegalContent): boolean {
  for (const key of REQUIRED_KEYS) {
    const value = content[key];
    if (value === undefined || value === null || value === "") return false;
  }
  return (
    content.review_status === "verified" &&
    OFFICIAL_SOURCE_TYPES.has(content.source_type)
  );
}

/** Get legal content by rule key — fail-closed, returns null if not publishable. */
export function getLegalContent(
  contents: LegalContent[],
  ruleKey: string,
): LegalContent | null {
  const content = contents.find((c) => c.rule_key === ruleKey);
  if (!content) return null;
  return isLegalContentPublishable(content) ? content : null;
}

/** List rule keys that are currently publishable. */
export function getPublishableRuleKeys(contents: LegalContent[]): string[] {
  return contents
    .filter(isLegalContentPublishable)
    .map((c) => c.rule_key);
}
