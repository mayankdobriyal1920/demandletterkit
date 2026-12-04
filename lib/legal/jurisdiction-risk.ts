/**
 * Jurisdiction risk model (spec §8).
 *
 * Categories carry a risk level. High-risk categories (for example
 * cease-and-desist, unpaid wages, auto accidents) require the category /
 * jurisdiction pair to be verified before state-specific content or actions
 * are rendered. The fail-closed rule: if a high-risk pair has not been
 * verified, the generator does not proceed and no state-specific deadline,
 * penalty or citation is shown.
 *
 * In the launch build no state rules are verified, so every high-risk
 * category / jurisdiction pair is restricted. Medium-risk categories are
 * permitted with general information only. Low-risk categories need no
 * jurisdiction verification.
 */

export type RiskLevel = "low" | "medium" | "high";

export type JurisdictionRiskStatus = "verified" | "restricted" | "not-applicable";

export type VerifiedPair = {
  categorySlug: string;
  jurisdictionCode: string;
  /** ISO date the pair was verified. */
  verifiedAt: string;
  /** Reviewer who verified the pair. */
  reviewer: string;
};

/** Categories that require jurisdiction verification before any state-specific
 * content or action is rendered. */
export const HIGH_RISK_CATEGORIES: ReadonlyArray<string> = [
  "cease-and-desist",
  "unpaid-wages",
  "auto-accident",
];

/** Categories permitted with general information only; no state-specific
 * rules are applied. */
export const MEDIUM_RISK_CATEGORIES: ReadonlyArray<string> = [
  "property-damage",
  "breach-of-contract",
  "contractor-dispute",
  "insurance-claim",
  "landlord-tenant",
];

/** Categories that need no jurisdiction verification. */
export const LOW_RISK_CATEGORIES: ReadonlyArray<string> = [
  "security-deposit",
  "unpaid-invoice",
  "refund-demand",
  "personal-loan",
];

/** Verified category / jurisdiction pairs. Empty in the launch build: no
 * state rules have been verified, so every high-risk pair is restricted. */
export const verifiedPairs: ReadonlyArray<VerifiedPair> = [];

/** Risk level for a category. */
export function riskLevelFor(categorySlug: string): RiskLevel {
  if (HIGH_RISK_CATEGORIES.includes(categorySlug)) return "high";
  if (MEDIUM_RISK_CATEGORIES.includes(categorySlug)) return "medium";
  return "low";
}

/**
 * Returns the risk level and status for a category / jurisdiction pair.
 *
 * - Low risk: status "not-applicable" — no jurisdiction check needed.
 * - High risk with no jurisdiction: status "restricted".
 * - High risk with an unverified jurisdiction: status "restricted".
 * - High risk with a verified jurisdiction: status "verified".
 */
export function getJurisdictionRisk(
  categorySlug: string,
  jurisdictionCode: string | null,
): {
  riskLevel: RiskLevel;
  status: JurisdictionRiskStatus;
} {
  const riskLevel = riskLevelFor(categorySlug);

  if (riskLevel === "low") {
    return { riskLevel, status: "not-applicable" };
  }

  if (!jurisdictionCode) {
    return { riskLevel, status: "restricted" };
  }

  const isVerified = verifiedPairs.some(
    (pair) =>
      pair.categorySlug === categorySlug &&
      pair.jurisdictionCode === jurisdictionCode.toUpperCase(),
  );

  return { riskLevel, status: isVerified ? "verified" : "restricted" };
}

/**
 * True when the category / jurisdiction pair is permitted to proceed.
 *
 * - Low risk: always permitted.
 * - Medium risk: permitted (general information only).
 * - High risk: permitted only when the pair is verified.
 */
export function isJurisdictionRiskPermitted(
  categorySlug: string,
  jurisdictionCode: string | null,
): boolean {
  const { riskLevel, status } = getJurisdictionRisk(
    categorySlug,
    jurisdictionCode,
  );

  if (riskLevel === "low") return true;
  if (riskLevel === "medium") return true;
  return status === "verified";
}

/**
 * Human-readable explanation of why a pair is restricted, shown to the writer.
 * Returns null when the pair is permitted to proceed.
 */
export function restrictionReason(
  categorySlug: string,
  jurisdictionCode: string | null,
): string | null {
  if (isJurisdictionRiskPermitted(categorySlug, jurisdictionCode)) return null;

  const { riskLevel } = getJurisdictionRisk(categorySlug, jurisdictionCode);

  const categoryName = categorySlug
    .split("-")
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word.toLowerCase(),
    )
    .join(" ");

  if (riskLevel !== "high") return null;

  if (!jurisdictionCode) {
    return `${categoryName} involves state-specific rules. Choose a state or district before continuing.`;
  }

  return `${categoryName} in ${jurisdictionCode.toUpperCase()} has not been verified for this jurisdiction. State-specific rules cannot be applied.`;
}
