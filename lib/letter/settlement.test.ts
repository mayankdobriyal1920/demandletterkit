import { describe, expect, it } from "vitest";
import {
  allItemsChecked,
  settlementReadinessItems,
  SETTLEMENT_READINESS_NOTE,
} from "./settlement";

describe("settlement-readiness checklist", () => {
  it("exposes practical, non-advice items", () => {
    expect(settlementReadinessItems).toHaveLength(6);
    for (const item of settlementReadinessItems) {
      expect(item.id.trim().length).toBeGreaterThan(0);
      expect(item.text.trim().length).toBeGreaterThan(0);
      // No legal predictions, statutes or deadlines.
      expect(item.text).not.toMatch(
        /statute of limitations|§|U\.S\.C\.|\b\d+\s+days?\b/i,
      );
    }
  });

  it("reports complete only when every item is checked", () => {
    const allChecked = settlementReadinessItems.map((item) => ({
      id: item.id,
      checked: true,
    }));
    expect(allItemsChecked(allChecked)).toBe(true);

    const oneMissing = settlementReadinessItems.map((item, i) => ({
      id: item.id,
      checked: i !== 0,
    }));
    expect(allItemsChecked(oneMissing)).toBe(false);

    const noneChecked = settlementReadinessItems.map((item) => ({
      id: item.id,
      checked: false,
    }));
    expect(allItemsChecked(noneChecked)).toBe(false);
  });

  it("includes a non-legal-advice note", () => {
    expect(SETTLEMENT_READINESS_NOTE).toContain("not legal advice");
    expect(SETTLEMENT_READINESS_NOTE).not.toMatch(
      /statute of limitations|§|U\.S\.C\.|\b\d+\s+days?\b/i,
    );
  });
});
