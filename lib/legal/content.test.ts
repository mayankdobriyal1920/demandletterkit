import { describe, expect, it } from "vitest";
import {
  alertCounts,
  autoLabelStaleContent,
  getLegalContent,
  getPublishableRuleKeys,
  getStaleAlerts,
  incrementVersion,
  isLegalContentPublishable,
  isStaleLegalContent,
  type LegalContent,
  type LegalContentReviewStatus,
  type LegalContentSourceType,
} from "./content";

const baseContent: LegalContent = {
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

const today = new Date("2026-12-04");

describe("legal content publication gate", () => {
  it("publishes complete, verified, official, non-stale content", () => {
    expect(isLegalContentPublishable(baseContent)).toBe(true);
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
      const incomplete = { ...baseContent, [key]: "" } as LegalContent;
      expect(isLegalContentPublishable(incomplete)).toBe(false);
    }
  });

  it("fails closed when review status is not verified", () => {
    const unverified = { ...baseContent, review_status: "draft" as LegalContentReviewStatus };
    expect(isLegalContentPublishable(unverified)).toBe(false);
  });

  it("fails closed when source is secondary", () => {
    const secondary = { ...baseContent, source_type: "secondary" as LegalContentSourceType };
    expect(isLegalContentPublishable(secondary)).toBe(false);
  });

  it("fails closed when content is stale", () => {
    const stale = {
      ...baseContent,
      next_review: "2020-01-01",
      review_status: "verified" as LegalContentReviewStatus,
    };
    expect(isStaleLegalContent(stale, today)).toBe(true);
    expect(isLegalContentPublishable(stale)).toBe(false);
  });

  it("returns null for unpublished or missing content", () => {
    const contents: LegalContent[] = [baseContent];
    expect(getLegalContent(contents, "state.deposit.deadline")).toEqual(
      baseContent,
    );
    expect(getLegalContent(contents, "state.missing.rule")).toBeNull();

    const unverified: LegalContent[] = [
      { ...baseContent, rule_key: "state.unverified.rule", review_status: "draft" as LegalContentReviewStatus },
    ];
    expect(getLegalContent(unverified, "state.unverified.rule")).toBeNull();
  });

  it("lists only publishable rule keys", () => {
    const contents: LegalContent[] = [
      baseContent,
      { ...baseContent, rule_key: "state.draft.rule", review_status: "draft" as LegalContentReviewStatus },
    ];
    expect(getPublishableRuleKeys(contents)).toEqual([
      "state.deposit.deadline",
    ]);
  });
});

describe("stale content detection", () => {
  it("flags content whose next_review has passed", () => {
    const stale = { ...baseContent, next_review: "2020-01-01" };
    expect(isStaleLegalContent(stale, today)).toBe(true);
  });

  it("does not flag content whose next_review is in the future", () => {
    const fresh = { ...baseContent, next_review: "2027-06-04" };
    expect(isStaleLegalContent(fresh, today)).toBe(false);
  });

  it("does not flag content with no next_review date", () => {
    const noDate = { ...baseContent, next_review: null };
    expect(isStaleLegalContent(noDate, today)).toBe(false);
  });

  it("computes days overdue correctly", () => {
    // next_review 2026-12-01, today 2026-12-04 => 3 days overdue
    const stale3 = { ...baseContent, next_review: "2026-12-01" };
    expect(isStaleLegalContent(stale3, today)).toBe(true);

    // next_review 2026-12-04, today 2026-12-04 => not overdue
    const stale0 = { ...baseContent, next_review: "2026-12-04" };
    expect(isStaleLegalContent(stale0, today)).toBe(false);
  });

  it("auto-labels stale verified content as pending-verification", () => {
    const stale = { ...baseContent, next_review: "2020-01-01" };
    const labeled = autoLabelStaleContent(stale, today);
    expect(labeled.review_status).toBe("pending-verification");
    expect(labeled.version).toBe("1.0.1");
  });

  it("does not auto-label non-verified content", () => {
    const draft = {
      ...baseContent,
      next_review: "2020-01-01",
      review_status: "draft" as LegalContentReviewStatus,
    };
    const labeled = autoLabelStaleContent(draft, today);
    expect(labeled.review_status).toBe("draft");
    expect(labeled.version).toBe("1.0.0");
  });

  it("does not auto-label non-stale content", () => {
    const fresh = { ...baseContent, next_review: "2027-06-04" };
    const labeled = autoLabelStaleContent(fresh, today);
    expect(labeled.review_status).toBe("verified");
    expect(labeled.version).toBe("1.0.0");
  });

  it("increments patch version", () => {
    expect(incrementVersion("1.0.0")).toBe("1.0.1");
    expect(incrementVersion("2.5.9")).toBe("2.5.10");
    expect(incrementVersion("3")).toBe("3.1");
  });

  it("collects stale alerts sorted by days overdue", () => {
    const contents: LegalContent[] = [
      { ...baseContent, rule_key: "state.a.deadline", next_review: "2020-01-01" },
      { ...baseContent, rule_key: "state.b.deadline", next_review: "2026-12-02" },
      { ...baseContent, rule_key: "state.c.deadline", next_review: "2027-06-04" },
    ];
    const alerts = getStaleAlerts(contents, today);
    expect(alerts).toHaveLength(2);
    expect(alerts[0].rule_key).toBe("state.a.deadline");
    expect(alerts[0].daysOverdue).toBeGreaterThan(alerts[1].daysOverdue);
    expect(alerts[0].severity).toBe("critical");
  });

  it("classifies severity as critical when overdue > 30 days", () => {
    const old = { ...baseContent, rule_key: "state.old.deadline", next_review: "2026-10-01" };
    const alerts = getStaleAlerts([old], today);
    expect(alerts[0].severity).toBe("critical");
  });

  it("classifies severity as warning when overdue <= 30 days", () => {
    const recent = { ...baseContent, rule_key: "state.recent.deadline", next_review: "2026-12-01" };
    const alerts = getStaleAlerts([recent], today);
    expect(alerts[0].severity).toBe("warning");
  });

  it("counts alerts by severity", () => {
    const old = { ...baseContent, rule_key: "state.old.deadline", next_review: "2026-10-01" };
    const recent = { ...baseContent, rule_key: "state.recent.deadline", next_review: "2026-12-01" };
    const alerts = getStaleAlerts([old, recent], today);
    expect(alertCounts(alerts)).toEqual({ warning: 1, critical: 1 });
  });

  it("returns empty counts when no alerts", () => {
    expect(alertCounts([])).toEqual({ warning: 0, critical: 0 });
  });

  it("uses category from rule_key prefix", () => {
    const content = { ...baseContent, rule_key: "security-deposit.amount" };
    const alerts = getStaleAlerts([{ ...content, next_review: "2020-01-01" }], today);
    expect(alerts[0].category).toBe("Security Deposit");
  });
});
