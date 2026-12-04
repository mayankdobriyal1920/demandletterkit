import { describe, expect, it } from "vitest";
import {
  getPublishedStateCodes,
  getStateContent,
  isStatePublishable,
  registerStateContent,
  type StateContent,
} from "./state-content";

const verifiedRule = {
  licenses_id: null,
  case_id: null,
  rule_key: "ca.deposit.deadline",
  summary: "Landlords must return deposits within 21 days.",
  source: "California Civil Code § 1950.5",
  source_type: "state-statute" as const,
  citation: "Cal. Civ. Code § 1950.5",
  effective_date: "2026-01-01",
  verified_date: "2026-12-04",
  next_review: "2027-06-04",
  review_status: "verified" as const,
  reviewer: "Legal counsel",
  version: "1.0.0",
  exceptions: [],
};

describe("state content registry", () => {
  it("launch build has no published states", () => {
    expect(getPublishedStateCodes()).toEqual([]);
    expect(isStatePublishable("CA")).toBe(false);
    expect(getStateContent("CA")).toBeNull();
  });

  it("returns null for unknown state", () => {
    expect(getStateContent("ZZ")).toBeNull();
  });

  it("returns content only when state has verified rules", () => {
    const ca: StateContent = {
      stateCode: "CA",
      stateName: "California",
      rules: [verifiedRule],
    };
    registerStateContent(ca);
    expect(getStateContent("ca")).toEqual(ca);
    expect(getStateContent("CA")).toEqual(ca);
    expect(isStatePublishable("CA")).toBe(true);
    expect(getPublishedStateCodes()).toContain("CA");
  });

  it("excludes states whose only rules are unverified", () => {
    const ny: StateContent = {
      stateCode: "NY",
      stateName: "New York",
      rules: [{ ...verifiedRule, rule_key: "ny.deposit.deadline", review_status: "draft" as const }],
    };
    registerStateContent(ny);
    expect(getStateContent("NY")).toBeNull();
    expect(isStatePublishable("NY")).toBe(false);
    expect(getPublishedStateCodes()).not.toContain("NY");
  });

  it("excludes states whose rules are not verified", () => {
    const tx: StateContent = {
      stateCode: "TX",
      stateName: "Texas",
      rules: [{ ...verifiedRule, rule_key: "tx.deposit.deadline", review_status: "pending-verification" as const }],
    };
    registerStateContent(tx);
    expect(getStateContent("TX")).toBeNull();
    expect(isStatePublishable("TX")).toBe(false);
  });

  it("normalizes state code case", () => {
    const ca: StateContent = {
      stateCode: "CA",
      stateName: "California",
      rules: [verifiedRule],
    };
    registerStateContent(ca);
    expect(getStateContent("ca")).toEqual(ca);
    expect(getStateContent("Ca")).toEqual(ca);
  });

  it("re-registering a state replaces its content", () => {
    const caV1: StateContent = {
      stateCode: "CA",
      stateName: "California",
      rules: [verifiedRule],
    };
    registerStateContent(caV1);
    expect(getPublishedStateCodes()).toContain("CA");

    const caV2: StateContent = {
      stateCode: "CA",
      stateName: "California",
      rules: [],
    };
    registerStateContent(caV2);
    expect(getStateContent("CA")).toBeNull();
    expect(getPublishedStateCodes()).not.toContain("CA");
  });
});
