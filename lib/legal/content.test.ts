import { describe, expect, it } from "vitest";
import {
  getLegalContent,
  getPublishableRuleKeys,
  isLegalContentPublishable,
  type LegalContent,
  type LegalContentReviewStatus,
} from "./content";

const base: LegalContent = {
  licenses_id: null,
  case_id: null,
  rule_key: "state.deposit.deadline",
  summary: "The landlord must return the deposit within 30 days.",
  source: "State statute § 500",
  source_type: "state-statute",
  citation: "§ 500",
  effective_date: "2026-01-01",
  verified_date: "2026-12-04",
  next_review: "2027-06-04",
  review_status: "verified",
  reviewer: "Legal counsel",
  version: "1.0.0",
  exceptions: [],
};

describe("legal content publication gate", () => {
  it("publishes complete, verified content", () => {
    expect(isLegalContentPublishable(base)).toBe(true);
  });

  it.each([
    "state-statute",
    "state-agency",
    "state-court",
    "federal-agency",
  ] as const)("accepts official source type %s", (source_type) => {
    expect(isLegalContentPublishable({ ...base, source_type })).toBe(true);
  });

  it("fails closed when any required field is missing", () => {
    for (const key of [
      "rule_key",
      "summary",
      "source",
      "source_type",
      "review_status",
      "reviewer",
      "version",
    ]) {
      const incomplete = { ...base, [key]: "" } as LegalContent;
      expect(isLegalContentPublishable(incomplete)).toBe(false);
    }
  });

  it("fails closed when review status is not verified", () => {
    const unverified = {
      ...base,
      review_status: "pending-verification" as LegalContentReviewStatus,
    };
    expect(isLegalContentPublishable(unverified)).toBe(false);
  });

  it("does not treat a secondary source as authority for a definitive rule", () => {
    expect(
      isLegalContentPublishable({ ...base, source_type: "secondary" }),
    ).toBe(false);
  });

  it("returns null for unpublished or missing content", () => {
    const contents: LegalContent[] = [base];
    expect(getLegalContent(contents, "state.deposit.deadline")).toEqual(base);
    expect(getLegalContent(contents, "state.missing.rule")).toBeNull();

    const unverified: LegalContent[] = [
      { ...base, rule_key: "state.unverified.rule", review_status: "draft" },
    ];
    expect(getLegalContent(unverified, "state.unverified.rule")).toBeNull();
  });

  it("lists only publishable rule keys", () => {
    const contents: LegalContent[] = [
      base,
      { ...base, rule_key: "state.draft.rule", review_status: "draft" },
    ];
    expect(getPublishableRuleKeys(contents)).toEqual([
      "state.deposit.deadline",
    ]);
  });
});
