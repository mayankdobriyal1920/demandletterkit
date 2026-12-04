import { describe, expect, it } from "vitest";
import {
  getJurisdictionRisk,
  HIGH_RISK_CATEGORIES,
  isJurisdictionRiskPermitted,
  LOW_RISK_CATEGORIES,
  MEDIUM_RISK_CATEGORIES,
  riskLevelFor,
  restrictionReason,
  verifiedPairs,
} from "./jurisdiction-risk";

describe("jurisdiction risk model", () => {
  it("classifies high-risk categories", () => {
    expect(HIGH_RISK_CATEGORIES).toContain("cease-and-desist");
    expect(HIGH_RISK_CATEGORIES).toContain("unpaid-wages");
    expect(HIGH_RISK_CATEGORIES).toContain("auto-accident");
  });

  it("classifies medium-risk categories", () => {
    expect(MEDIUM_RISK_CATEGORIES).toContain("property-damage");
    expect(MEDIUM_RISK_CATEGORIES).toContain("breach-of-contract");
    expect(MEDIUM_RISK_CATEGORIES).toContain("contractor-dispute");
    expect(MEDIUM_RISK_CATEGORIES).toContain("insurance-claim");
    expect(MEDIUM_RISK_CATEGORIES).toContain("landlord-tenant");
  });

  it("classifies low-risk categories", () => {
    expect(LOW_RISK_CATEGORIES).toContain("security-deposit");
    expect(LOW_RISK_CATEGORIES).toContain("unpaid-invoice");
    expect(LOW_RISK_CATEGORIES).toContain("refund-demand");
    expect(LOW_RISK_CATEGORIES).toContain("personal-loan");
  });

  it("no categories appear in two risk levels", () => {
    const all = [
      ...HIGH_RISK_CATEGORIES,
      ...MEDIUM_RISK_CATEGORIES,
      ...LOW_RISK_CATEGORIES,
    ];
    expect(all.length).toBe(new Set(all).size);
  });

  it("launch build has no verified pairs", () => {
    expect(verifiedPairs).toHaveLength(0);
  });

  describe("riskLevelFor", () => {
    it("returns high for cease-and-desist", () => {
      expect(riskLevelFor("cease-and-desist")).toBe("high");
    });

    it("returns high for unpaid-wages", () => {
      expect(riskLevelFor("unpaid-wages")).toBe("high");
    });

    it("returns high for auto-accident", () => {
      expect(riskLevelFor("auto-accident")).toBe("high");
    });

    it("returns medium for property-damage", () => {
      expect(riskLevelFor("property-damage")).toBe("medium");
    });

    it("returns medium for breach-of-contract", () => {
      expect(riskLevelFor("breach-of-contract")).toBe("medium");
    });

    it("returns low for security-deposit", () => {
      expect(riskLevelFor("security-deposit")).toBe("low");
    });

    it("returns low for unpaid-invoice", () => {
      expect(riskLevelFor("unpaid-invoice")).toBe("low");
    });

    it("returns low for personal-loan", () => {
      expect(riskLevelFor("personal-loan")).toBe("low");
    });
  });

  describe("getJurisdictionRisk", () => {
    it("low risk is not-applicable regardless of jurisdiction", () => {
      expect(getJurisdictionRisk("security-deposit", null)).toEqual({
        riskLevel: "low",
        status: "not-applicable",
      });
      expect(getJurisdictionRisk("security-deposit", "CA")).toEqual({
        riskLevel: "low",
        status: "not-applicable",
      });
    });

    it("high risk with no jurisdiction is restricted", () => {
      expect(getJurisdictionRisk("cease-and-desist", null)).toEqual({
        riskLevel: "high",
        status: "restricted",
      });
    });

    it("high risk with unverified jurisdiction is restricted", () => {
      expect(getJurisdictionRisk("cease-and-desist", "CA")).toEqual({
        riskLevel: "high",
        status: "restricted",
      });
      expect(getJurisdictionRisk("unpaid-wages", "NY")).toEqual({
        riskLevel: "high",
        status: "restricted",
      });
      expect(getJurisdictionRisk("auto-accident", "TX")).toEqual({
        riskLevel: "high",
        status: "restricted",
      });
    });

    it("medium risk with jurisdiction is restricted when unverified", () => {
      expect(getJurisdictionRisk("property-damage", "CA")).toEqual({
        riskLevel: "medium",
        status: "restricted",
      });
    });
  });

  describe("isJurisdictionRiskPermitted", () => {
    it("permits low risk without jurisdiction", () => {
      expect(isJurisdictionRiskPermitted("security-deposit", null)).toBe(true);
    });

    it("permits medium risk with jurisdiction", () => {
      expect(isJurisdictionRiskPermitted("property-damage", "CA")).toBe(true);
    });

    it("restricts high risk without jurisdiction", () => {
      expect(isJurisdictionRiskPermitted("cease-and-desist", null)).toBe(
        false,
      );
    });

    it("restricts high risk with unverified jurisdiction", () => {
      expect(isJurisdictionRiskPermitted("cease-and-desist", "CA")).toBe(
        false,
      );
      expect(isJurisdictionRiskPermitted("unpaid-wages", "NY")).toBe(false);
      expect(isJurisdictionRiskPermitted("auto-accident", "TX")).toBe(false);
    });
  });

  describe("restrictionReason", () => {
    it("returns null for permitted pairs", () => {
      expect(restrictionReason("security-deposit", null)).toBeNull();
      expect(restrictionReason("property-damage", "CA")).toBeNull();
    });

    it("returns a reason for high risk without jurisdiction", () => {
      const reason = restrictionReason("cease-and-desist", null);
      expect(reason).not.toBeNull();
      expect(reason).toContain("Cease and desist");
      expect(reason).toContain("state-specific rules");
    });

    it("returns a reason for high risk with unverified jurisdiction", () => {
      const reason = restrictionReason("unpaid-wages", "CA");
      expect(reason).not.toBeNull();
      expect(reason).toContain("Unpaid wages");
      expect(reason).toContain("CA");
      expect(reason).toContain("not been verified");
    });
  });
});
