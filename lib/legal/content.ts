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

/**
 * Alert severity for stale legal content.
 */
export type StaleAlertSeverity = "warning" | "critical";

export type StaleContentAlert = {
  /** Rule key of the stale content. */
  rule_key: string;
  /** Name of the category/jurisdiction this content applies to. */
  category: string;
  /** Severity: warning (overdue by <= 30 days) or critical (overdue > 30 days). */
  severity: StaleAlertSeverity;
  /** Days overdue (positive = past due date). */
  daysOverdue: number;
  /** Last verified date, if any. */
  verified_date: string | null;
  /** Next review date that was missed. */
  next_review: string | null;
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
 * Days past the next_review date. Negative = not yet due.
 */
function daysOverdue(nextReview: string | null, today: Date): number {
  if (!nextReview) return -1;
  const reviewDate = new Date(nextReview);
  reviewDate.setHours(0, 0, 0, 0);
  const todayStart = new Date(today);
  todayStart.setHours(0, 0, 0, 0);
  const diffMs = todayStart.getTime() - reviewDate.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * True when the content's next_review date has passed and it needs
 * re-verification. Content with no next_review date is not considered stale.
 */
export function isStaleLegalContent(
  content: LegalContent,
  today: Date = new Date(),
): boolean {
  if (!content.next_review) return false;
  return daysOverdue(content.next_review, today) > 0;
}

/**
 * Automatically transition stale verified content to pending-verification.
 * Only verified content can be transitioned; draft/unpublished content is
 * returned unchanged. Returns the updated content with an incremented version
 * when a transition occurs.
 */
export function autoLabelStaleContent(
  content: LegalContent,
  today: Date = new Date(),
): LegalContent {
  if (content.review_status !== "verified") return content;
  if (!isStaleLegalContent(content, today)) return content;

  return {
    ...content,
    review_status: "pending-verification",
    version: incrementVersion(content.version),
  };
}

/** Increment the patch segment of a semver-like version string. */
export function incrementVersion(version: string): string {
  const parts = version.split(".");
  if (parts.length !== 3) return `${version}.1`;
  parts[2] = String(Number(parts[2]) + 1);
  return parts.join(".");
}

/** All content whose review date has passed, with alert severity. */
export function getStaleAlerts(
  contents: LegalContent[],
  today: Date = new Date(),
): StaleContentAlert[] {
  const alerts: StaleContentAlert[] = [];
  for (const content of contents) {
    if (!content.next_review) continue;
    const overdue = daysOverdue(content.next_review, today);
    if (overdue <= 0) continue;

    const severity: StaleAlertSeverity = overdue > 30 ? "critical" : "warning";
    alerts.push({
      rule_key: content.rule_key,
      category: content.rule_key
        .split(".")[0]
        .split("-")
        .join(" ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
      severity,
      daysOverdue: overdue,
      verified_date: content.verified_date,
      next_review: content.next_review,
    });
  }
  return alerts.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

/** Count of stale alerts by severity. */
export function alertCounts(alerts: StaleContentAlert[]): {
  warning: number;
  critical: number;
} {
  return {
    warning: alerts.filter((a) => a.severity === "warning").length,
    critical: alerts.filter((a) => a.severity === "critical").length,
  };
}

/**
 * Fail-closed publication gate: legal content renders only when every
 * required field is present, the content is verified, its rule is based on
 * an official source rather than secondary context, and it is not stale.
 * Stale content is not publishable until re-verified.
 */
export function isLegalContentPublishable(content: LegalContent): boolean {
  for (const key of REQUIRED_KEYS) {
    const value = content[key];
    if (value === undefined || value === null || value === "") return false;
  }
  return (
    content.review_status === "verified" &&
    OFFICIAL_SOURCE_TYPES.has(content.source_type) &&
    !isStaleLegalContent(content)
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
