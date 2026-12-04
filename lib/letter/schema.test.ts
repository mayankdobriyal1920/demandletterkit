import { describe, expect, it } from "vitest";
import {
  balanceForInvoice,
  categoryFactsSchema,
  emptyFacts,
  reviewWarnings,
  validateFacts,
} from "@/lib/letter/schema";
import type {
  CategoryFacts,
  ContractorFacts,
  InvoiceFacts,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";
import { fixedToday, sampleFacts, sampleSlugs } from "../../tests/sample-letter";

describe("category schema validation", () => {
  it("accepts a complete fact set for each launch category", () => {
    for (const slug of sampleSlugs()) {
      const facts = sampleFacts(slug);
      expect(categoryFactsSchema.safeParse(facts).success).toBe(true);
      expect(validateFacts(slug, facts, fixedToday).ok).toBe(true);
    }
  });

  it("requires each narrative category's own core facts", () => {
    for (const slug of [
      "unpaid-wages",
      "property-damage",
      "cease-and-desist",
      "personal-loan",
      "landlord-tenant",
      "auto-accident",
      "breach-of-contract",
      "insurance-claim",
    ] as const) {
      const facts = sampleFacts(slug) as unknown as Record<string, unknown>;
      const cleared = Object.fromEntries(
        Object.keys(facts).map((key) => [key, ""]),
      ) as unknown as CategoryFacts;
      const result = validateFacts(slug, cleared, fixedToday);
      expect(result.ok).toBe(false);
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

  it("requires contractor project facts and a supported outcome", () => {
    const contractor = sampleFacts("contractor-dispute") as ContractorFacts;
    const result = validateFacts(
      "contractor-dispute",
      {
        ...contractor,
        contractDate: "2026-02-30",
        workIssues: "",
        requestedOutcome: "",
      },
      fixedToday,
    );

    expect(result.ok).toBe(false);
    expect(result.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(["contractDate", "workIssues", "requestedOutcome"]),
    );
  });

  it("accepts no payments and requires details for correction requests and refunds", () => {
    const contractor = sampleFacts("contractor-dispute") as ContractorFacts;
    const noPayment = validateFacts(
      "contractor-dispute",
      { ...contractor, amountPaid: "0", correctionStatus: "not-asked" },
      fixedToday,
    );
    expect(noPayment.ok).toBe(true);

    const negativePayment = validateFacts(
      "contractor-dispute",
      { ...contractor, amountPaid: "-1" },
      fixedToday,
    );
    expect(negativePayment.errors.map((error) => error.field)).toContain(
      "amountPaid",
    );

    const missingCorrectionDetails = validateFacts(
      "contractor-dispute",
      { ...contractor, correctionStatus: "asked", correctionDetails: "" },
      fixedToday,
    );
    expect(missingCorrectionDetails.errors.map((error) => error.field)).toContain(
      "correctionDetails",
    );

    const missingRefundAmount = validateFacts(
      "contractor-dispute",
      { ...contractor, requestedOutcome: "refund", amountRequested: "" },
      fixedToday,
    );
    expect(missingRefundAmount.errors.map((error) => error.field)).toContain(
      "amountRequested",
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
    for (const slug of sampleSlugs()) {
      expect(categoryFactsSchema.safeParse(emptyFacts(slug)).success).toBe(true);
    }
  });

  it("requires the requested amount when the outcome is monetary", () => {
    const wages = sampleFacts("unpaid-wages") as unknown as Record<string, string>;
    const result = validateFacts(
      "unpaid-wages",
      { ...wages, amountRequested: "" } as Parameters<typeof validateFacts>[1],
      fixedToday,
    );
    expect(result.errors.map((error) => error.field)).toContain("amountRequested");
  });

  it("accepts a cease-and-desist request with no amount", () => {
    const desist = sampleFacts("cease-and-desist");
    expect(validateFacts("cease-and-desist", desist, fixedToday).ok).toBe(true);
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
