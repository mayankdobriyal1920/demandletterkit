import { describe, expect, it } from "vitest";
import {
  disabledCategories,
  eligibilityLabel,
  getEligibility,
  isEligible,
  pendingPairs,
  type EligibilityStatus,
} from "./eligibility";

describe("eligibility matrix", () => {
  it("exports the four eligibility statuses", () => {
    const statuses: EligibilityStatus[] = [
      "approved",
      "restricted",
      "pending",
      "disabled",
    ];
    expect(statuses).toHaveLength(4);
  });

  it("launch build has no disabled categories", () => {
    expect(disabledCategories).toHaveLength(0);
  });

  it("launch build has no pending pairs", () => {
    expect(pendingPairs).toHaveLength(0);
  });

  describe("getEligibility", () => {
    it("approves low-risk categories without jurisdiction", () => {
      const result = getEligibility("security-deposit", null);
      expect(result.status).toBe("approved");
      expect(result.riskLevel).toBe("low");
    });

    it("approves low-risk categories with jurisdiction", () => {
      const result = getEligibility("unpaid-invoice", "CA");
      expect(result.status).toBe("approved");
      expect(result.riskLevel).toBe("low");
    });

    it("approves medium-risk categories with jurisdiction", () => {
      const result = getEligibility("property-damage", "CA");
      expect(result.status).toBe("approved");
      expect(result.riskLevel).toBe("medium");
    });

    it("restricts high-risk categories without jurisdiction", () => {
      const result = getEligibility("cease-and-desist", null);
      expect(result.status).toBe("restricted");
      expect(result.riskLevel).toBe("high");
      expect(result.reason).toContain("Cease and desist");
    });

    it("restricts high-risk categories with unverified jurisdiction", () => {
      const result = getEligibility("unpaid-wages", "CA");
      expect(result.status).toBe("restricted");
      expect(result.riskLevel).toBe("high");
      expect(result.reason).toContain("Unpaid wages");
    });

    it("restricts high-risk auto-accident with unverified jurisdiction", () => {
      const result = getEligibility("auto-accident", "TX");
      expect(result.status).toBe("restricted");
      expect(result.riskLevel).toBe("high");
    });

    it("returns undefined reason for approved results", () => {
      const result = getEligibility("security-deposit", "IL");
      expect(result.reason).toBeUndefined();
    });
  });

  describe("isEligible", () => {
    it("returns true for approved pairs", () => {
      expect(isEligible("security-deposit", null)).toBe(true);
      expect(isEligible("property-damage", "CA")).toBe(true);
    });

    it("returns false for restricted pairs", () => {
      expect(isEligible("cease-and-desist", null)).toBe(false);
      expect(isEligible("unpaid-wages", "CA")).toBe(false);
    });
  });

  describe("eligibilityLabel", () => {
    it("returns labels for all four statuses", () => {
      expect(eligibilityLabel("approved")).toBe("Approved");
      expect(eligibilityLabel("restricted")).toBe("Restricted");
      expect(eligibilityLabel("pending")).toBe("Pending verification");
      expect(eligibilityLabel("disabled")).toBe("Disabled");
    });
  });
});
