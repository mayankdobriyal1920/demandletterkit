import { describe, expect, it } from "vitest";
import {
  addDays,
  formatCurrency,
  formatIsoDate,
  isBefore,
  isValidIsoDate,
  parseAmount,
  parseIsoDate,
  slugify,
  sumAmounts,
} from "@/lib/letter/format";

describe("calendar dates", () => {
  it("accepts real dates and rejects impossible ones", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("03/04/2026")).toBe(false);
  });

  it("formats without a time-zone day shift", () => {
    expect(formatIsoDate("2026-03-01")).toBe("March 1, 2026");
    expect(formatIsoDate("2026-12-31")).toBe("December 31, 2026");
  });

  it("parses a date as UTC midnight", () => {
    const date = parseIsoDate("2026-03-01");
    expect(date?.toISOString()).toBe("2026-03-01T00:00:00.000Z");
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-28", 7)).toBe("2027-01-04");
    expect(addDays("2026-02-20", 14)).toBe("2026-03-06");
    expect(addDays("2026-02-30", 1)).toBeNull();
  });

  it("compares whole dates only", () => {
    expect(isBefore("2026-01-01", "2026-01-02")).toBe(true);
    expect(isBefore("2026-01-02", "2026-01-02")).toBe(false);
  });
});

describe("amounts", () => {
  it("parses currency-looking input", () => {
    expect(parseAmount("1,250.50")).toBe(1250.5);
    expect(parseAmount("$ 300")).toBe(300);
    expect(parseAmount("1.2.3")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });

  it("formats US currency", () => {
    expect(formatCurrency("1250.5")).toBe("$1,250.50");
    expect(formatCurrency("")).toBe("");
    expect(formatCurrency("-4")).toBe("-$4.00");
  });

  it("adds amounts to cents", () => {
    expect(sumAmounts("0.10", "0.20")).toBeCloseTo(0.3, 10);
    expect(sumAmounts("100", "25.50", "4.50")).toBeCloseTo(130, 10);
  });
});

describe("filenames", () => {
  it("keeps only safe characters", () => {
    expect(slugify("Security Deposit")).toBe("security-deposit");
  });
});
