/**
 * Eligibility matrix (spec §8).
 *
 * Every category / jurisdiction pair is assigned one of four eligibility
 * statuses:
 *
 * - "approved"      — cleared to proceed (low risk, or high risk with a
 *   verified pair).
 * - "restricted"    — exists but not verified for this jurisdiction; the
 *   writer cannot proceed past the parties step.
 * - "pending"       — submitted for verification but not yet decided.
 * - "disabled"      — explicitly disabled (retired, under legal hold, etc.).
 *
 * Disabled and pending take precedence over risk level. Low-risk categories
 * are always approved. Medium-risk categories are approved with general
 * information only (no state-specific rules). High-risk categories require a
 * verified pair to be approved.
 */

import {
  getJurisdictionRisk,
  HIGH_RISK_CATEGORIES,
  MEDIUM_RISK_CATEGORIES,
  type RiskLevel,
} from "./jurisdiction-risk";

export type EligibilityStatus = "approved" | "restricted" | "pending" | "disabled";

export type EligibilityResult = {
  status: EligibilityStatus;
  riskLevel: RiskLevel;
  /** Human-readable explanation when the category is restricted or disabled. */
  reason?: string;
};

/** Categories explicitly disabled (retired, under legal hold, etc.). */
export const disabledCategories: ReadonlyArray<string> = [];

/**
 * Category / jurisdiction pairs submitted for verification but not yet
 * decided. Empty in the launch build.
 */
export const pendingPairs: ReadonlyArray<{
  categorySlug: string;
  jurisdictionCode: string;
}> = [];

/** Convert a category slug to a human-readable name. */
function categoryName(slug: string): string {
  return slug
    .split("-")
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word.toLowerCase(),
    )
    .join(" ");
}

/**
 * Determine the eligibility status of a category / jurisdiction pair.
 *
 * Fail-closed: anything not explicitly approved is not approved.
 */
export function getEligibility(
  categorySlug: string,
  jurisdictionCode: string | null,
): EligibilityResult {
  const riskLevel = getJurisdictionRisk(categorySlug, jurisdictionCode).riskLevel;
  const name = categoryName(categorySlug);

  // Disabled takes precedence over everything else.
  if (disabledCategories.includes(categorySlug)) {
    return {
      status: "disabled",
      riskLevel,
      reason: `${name} is not available in this build.`,
    };
  }

  // Pending pairs await review.
  if (
    jurisdictionCode &&
    pendingPairs.some(
      (pair) =>
        pair.categorySlug === categorySlug &&
        pair.jurisdictionCode === jurisdictionCode.toUpperCase(),
    )
  ) {
    return {
      status: "pending",
      riskLevel,
      reason: `${name} in ${jurisdictionCode.toUpperCase()} is awaiting verification.`,
    };
  }

  // Low risk is always approved.
  if (riskLevel === "low") {
    return { status: "approved", riskLevel };
  }

  // Medium risk is approved with general information only.
  if (riskLevel === "medium") {
    return { status: "approved", riskLevel };
  }

  // High risk requires a verified pair.
  const { status } = getJurisdictionRisk(categorySlug, jurisdictionCode);
  if (status === "verified") {
    return { status: "approved", riskLevel };
  }

  if (!jurisdictionCode) {
    return {
      status: "restricted",
      riskLevel,
      reason: `${name} involves state-specific rules. Choose a state or district before continuing.`,
    };
  }

  return {
    status: "restricted",
    riskLevel,
    reason: `${name} in ${jurisdictionCode.toUpperCase()} is not verified for this jurisdiction.`,
  };
}

/**
 * True when the pair is cleared to proceed (approved only — not pending,
 * restricted or disabled).
 */
export function isEligible(
  categorySlug: string,
  jurisdictionCode: string | null,
): boolean {
  return getEligibility(categorySlug, jurisdictionCode).status === "approved";
}

/** Human-readable label for an eligibility status. */
export function eligibilityLabel(status: EligibilityStatus): string {
  switch (status) {
    case "approved":
      return "Approved";
    case "restricted":
      return "Restricted";
    case "pending":
      return "Pending verification";
    case "disabled":
      return "Disabled";
  }
}
