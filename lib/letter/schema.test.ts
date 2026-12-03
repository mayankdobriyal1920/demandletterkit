import { describe, expect, it } from "vitest";
import {
  balanceForInvoice,
  categoryFactsSchema,
  emptyFacts,
  reviewWarnings,
  validateFacts,
} from "@/lib/letter/schema";
import type {
  InvoiceFacts,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";
import { fixedToday, sampleFacts } from "../../tests/sample-letter";

describe("category schema validation", () => {
  it("accepts a complete fact set for each launch category", () => {
    for (const slug of ["security-deposit", "unpaid-invoice", "refund-demand"] as const) {
      const facts = sampleFacts(slug);
      expect(categoryFactsSchema.safeParse(facts).success).toBe(true);
      expect(validateFacts(slug, facts, fixedToday).ok).toBe(true);
    }
  });

  it("requires the category's own core facts", () => {
    const deposit = sampleFacts("security-deposit") as SecurityDepositFacts;
    const result = validateFacts(
      "security-deposit",
      { ...deposit, propertyAddress: "", outcome: "" },
      fixedToday,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(["propertyAddress", "outcome"]),
    );
  });

  it("rejects impossible and future dates", () => {
    const invoice = sampleFacts("unpaid-invoice") as InvoiceFacts;
    const impossible = validateFacts(
      "unpaid-invoice",
      { ...invoice, invoiceDate: "2026-02-30" },
      fixedToday,
    );
    expect(impossible.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "invoiceDate" }),
      ]),
    );

    const future = validateFacts(
      "unpaid-invoice",
      { ...invoice, invoiceDate: "2026-04-01" },
      fixedToday,
    );
    expect(future.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "invoiceDate" }),
      ]),
    );
  });

  it("rejects negative, zero and non-numeric amounts", () => {
    for (const value of ["-10", "0", "ten"]) {
      const refund = sampleFacts("refund-demand") as RefundFacts;
      const result = validateFacts(
        "refund-demand",
        { ...refund, amountPaid: value },
        fixedToday,
      );
      expect(result.ok).toBe(false);
      expect(result.errors.map((error) => error.field)).toContain("amountPaid");
    }
  });

  it("rejects dates in the wrong order", () => {
    const invoice = sampleFacts("unpaid-invoice") as InvoiceFacts;
    const result = validateFacts(
      "unpaid-invoice",
      { ...invoice, dueDate: "2026-01-01" },
      fixedToday,
    );
    expect(result.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: "dueDate" })]),
    );
  });

  it("rejects payments and credits above the invoice total", () => {
    const invoice = sampleFacts("unpaid-invoice") as InvoiceFacts;
    const result = validateFacts(
      "unpaid-invoice",
      { ...invoice, paymentsReceived: "2400.00" },
      fixedToday,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.map((error) => error.field)).toContain(
      "paymentsReceived",
    );
  });

  it("requires the refund issue and remedy", () => {
    const refund = sampleFacts("refund-demand") as RefundFacts;
    const result = validateFacts(
      "refund-demand",
      { ...refund, issueType: "", requestedRemedy: "" },
      fixedToday,
    );
    expect(result.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(["issueType", "requestedRemedy"]),
    );
  });

  it("rejects overlong free text", () => {
    const refund = sampleFacts("refund-demand") as RefundFacts;
    const result = validateFacts(
      "refund-demand",
      { ...refund, issueDescription: "x".repeat(5000) },
      fixedToday,
    );
    expect(result.ok).toBe(false);
  });

  it("start values are empty but valid shapes", () => {
    for (const slug of ["security-deposit", "unpaid-invoice", "refund-demand"] as const) {
      expect(categoryFactsSchema.safeParse(emptyFacts(slug)).success).toBe(true);
    }
  });
});

describe("review warnings", () => {
  it("warns about a deposit payment dated after move-out", () => {
    const deposit = sampleFacts("security-deposit") as SecurityDepositFacts;
    const warnings = reviewWarnings(
      "security-deposit",
      { ...deposit, depositPaidDate: "2026-03-01" },
      fixedToday,
    );
    expect(warnings.map((warning) => warning.field)).toContain(
      "depositPaidDate",
    );
  });

  it("warns when a returned amount has no date", () => {
    const deposit = sampleFacts("security-deposit") as SecurityDepositFacts;
    const warnings = reviewWarnings(
      "security-deposit",
      { ...deposit, amountReturnedDate: "" },
      fixedToday,
    );
    expect(warnings.map((warning) => warning.field)).toContain(
      "amountReturnedDate",
    );
  });
});

describe("invoice arithmetic", () => {
  it("computes the balance from invoice, payments and credits", () => {
    const invoice = sampleFacts("unpaid-invoice") as InvoiceFacts;
    expect(balanceForInvoice(invoice)).toBe(1900);
    expect(
      balanceForInvoice({
        ...invoice,
        originalAmount: "2400.00",
        paymentsReceived: "2400.00",
        credits: "",
      }),
    ).toBe(0);
  });
});
