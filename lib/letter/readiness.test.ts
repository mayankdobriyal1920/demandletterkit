import { describe, expect, it } from "vitest";
import {
  DEFAULT_WEIGHTS,
  READINESS_NOTE,
  scoreReadiness,
  weightOverrides,
  weightsFor,
} from "@/lib/letter/readiness";
import { emptyDraftData } from "@/lib/drafts";
import type { SecurityDepositFacts } from "@/lib/letter/types";
import { sampleData, sampleFacts, sampleSlugs } from "../../tests/sample-letter";

describe("Document Readiness Score", () => {
  it("scores a complete letter at 100", () => {
    for (const slug of sampleSlugs()) {
      const result = scoreReadiness(slug, sampleData(slug));
      expect(result.score).toBe(100);
      expect(result.completeCount).toBe(result.applicableCount);
    }
  });

  it("includes each additional recipient in party completeness", () => {
    const data = sampleData("unpaid-invoice");
    data.additionalRecipients = [
      { ...data.recipient, name: "Morgan Lee", line1: "" },
    ];

    const result = scoreReadiness("unpaid-invoice", data);
    const parties = result.factors.find((factor) => factor.id === "parties");

    expect(parties?.earned).toBeLessThan(1);
    expect(parties?.hint).toContain("every recipient");
  });

  it("scores an empty draft low and explains each gap", () => {
    const result = scoreReadiness("security-deposit", emptyDraftData());
    expect(result.score).toBeLessThanOrEqual(10);
    expect(result.factors).toHaveLength(7);
    expect(result.factors.some((factor) => factor.status === "missing")).toBe(true);
    expect(result.factors.every((factor) => factor.explanation.length > 0)).toBe(true);
  });

  it("does not penalise prior contact marked not applicable", () => {
    const data = sampleData("security-deposit");
    const facts = {
      ...(sampleFacts("security-deposit") as SecurityDepositFacts),
      noPriorContact: true,
      priorAttempts: [],
    };
    const result = scoreReadiness("security-deposit", { ...data, facts });
    const prior = result.factors.find((factor) => factor.id === "priorContact");

    expect(prior?.status).toBe("not-applicable");
    expect(prior?.earned).toBe(1);
    expect(result.score).toBe(100);
  });

  it("reports partial credit for missing dates and evidence", () => {
    const data = sampleData("refund-demand");
    const result = scoreReadiness("refund-demand", {
      ...data,
      facts: { ...(sampleFacts("refund-demand") as ReturnType<typeof sampleFacts>), purchaseDate: "" },
    });
    const dates = result.factors.find((factor) => factor.id === "dates");
    expect(dates?.status).toBe("missing");
    expect(result.score).toBeLessThan(100);
  });

  it("uses documented category overrides that still total 100", () => {
    for (const slug of sampleSlugs()) {
      const weights = weightsFor(slug);
      const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
      expect(total).toBe(100);
    }
    expect(weightOverrides["unpaid-invoice"]?.amounts).toBe(20);
    expect(weightOverrides["refund-demand"]?.evidence).toBe(25);
  });

  it("never describes the score as legal merit", () => {
    expect(READINESS_NOTE).toMatch(/not an assessment of legal merit/i);
    expect(DEFAULT_WEIGHTS.parties).toBe(10);
  });
});
