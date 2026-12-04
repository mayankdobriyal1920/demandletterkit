import { describe, expect, it } from "vitest";
import {
  LEGAL_SOURCE_VERSION,
  TEMPLATE_VERSION,
  composeLetter,
  generatedBody,
} from "@/lib/letter/compose";
import type {
  ContractorFacts,
  InvoiceFacts,
  LaunchCategorySlug,
  RefundFacts,
  SecurityDepositFacts,
} from "@/lib/letter/types";
import {
  fixedToday,
  sampleData,
  sampleFacts,
  sampleSlugs,
} from "../../tests/sample-letter";

function compose(slug: LaunchCategorySlug, overrides: Partial<ReturnType<typeof sampleData>> = {}) {
  return composeLetter({
    categorySlug: slug,
    data: { ...sampleData(slug), ...overrides },
    today: fixedToday,
    draftId: "d4f1c2ab-0000-4000-8000-000000000000",
  });
}

describe("deterministic composition", () => {
  it("produces the same text for the same facts", () => {
    const first = compose("security-deposit");
    const second = compose("security-deposit");
    expect(first.text).toBe(second.text);
    expect(first.reference).toBe("LLH-D4F1C2AB");
  });

  it("records template and legal-source provenance", () => {
    const letter = compose("refund-demand");
    expect(letter.templateVersion).toBe(TEMPLATE_VERSION);
    expect(letter.legalSourceVersion).toBe(LEGAL_SOURCE_VERSION);
  });

  for (const slug of sampleSlugs()) {
    it(`matches the golden letter for ${slug}`, () => {
      expect(compose(slug).text).toMatchSnapshot();
    });
  }

  it("uses US Letter date wording and a stated response date", () => {
    const letter = compose("unpaid-invoice");
    expect(letter.text).toContain("March 10, 2026");
    expect(letter.text).toContain("I would appreciate a response by March 24, 2026");
    expect(letter.responseDate).toBe("2026-03-24");
  });

  it("numbers each request", () => {
    const letter = compose("security-deposit");
    expect(letter.text).toContain("1. Return $1,600.00 of the security deposit.");
    expect(letter.text).toContain("2. Confirm in writing that no further deductions are claimed.");
  });

  it("composes the invoice balance and refund remedy", () => {
    expect(compose("unpaid-invoice").text).toContain(
      "Pay the outstanding balance of $1,900.00 for invoice INV-1042.",
    );
    expect(compose("refund-demand").text).toContain(
      "Provide a refund of $549.99 for Adjustable standing desk.",
    );
  });

  it("lists and greets all recipients", () => {
    const data = sampleData("refund-demand");
    data.additionalRecipients = [
      {
        ...data.recipient,
        name: "Morgan Lee",
        entity: "Northwind Studio",
        line1: "42 Oak Road",
        line2: "Suite 4",
        city: "Madison",
        state: "WI",
        postalCode: "53703",
      },
    ];

    const letter = compose("refund-demand", {
      additionalRecipients: data.additionalRecipients,
    });

    expect(letter.text).toContain(
      "Morgan Lee\nNorthwind Studio\n42 Oak Road\nSuite 4\nMadison, WI 53703",
    );
    expect(letter.text).toContain("Dear Jordan Patel and Morgan Lee,");
  });

  it("composes contractor facts without including the property address by default", () => {
    const letter = compose("contractor-dispute");

    expect(letter.subject).toContain("Bathroom renovation");
    expect(letter.text).toContain("The agreed scope of work was:");
    expect(letter.text).toContain("I have paid $4,250.00.");
    expect(letter.text).toContain("The items I believe remain incomplete or need correction are:");
    expect(letter.text).toContain("I previously asked the contractor");
    expect(letter.text).toContain(
      "Address the items I identified as incomplete or needing correction.",
    );
    expect(letter.text).not.toContain("42 Elm Street");
    expect(letter.text).not.toMatch(/statute|citation|§|\bU\.S\.C\./i);
  });

  it("includes the contractor property address only when expressly selected", () => {
    const data = sampleData("contractor-dispute");
    const facts = sampleFacts("contractor-dispute") as ContractorFacts;
    const letter = composeLetter({
      categorySlug: "contractor-dispute",
      data: {
        ...data,
        facts: {
          ...facts,
          includePropertyAddress: "yes",
          contractorLicenseDetails: "Details copied from the written estimate",
        },
      },
      today: fixedToday,
      draftId: "contractor-address",
    });

    expect(letter.text).toContain(
      "The project property address is 42 Elm Street, Unit 3, Springfield, IL 62704.",
    );
    expect(letter.text).toContain(
      "The contractor license information I have recorded is: Details copied from the written estimate.",
    );
  });

  it("keeps the writer's wording verbatim", () => {
    const data = sampleData("refund-demand");
    const wording = "  The desk arrived with a cracked frame on 3 February.  ";
    const letter = composeLetter({
      categorySlug: "refund-demand",
      data: {
        ...data,
        facts: {
          ...(sampleFacts("refund-demand") as RefundFacts),
          issueDescription: wording,
        },
      },
      today: fixedToday,
      draftId: "refund-copy",
    });
    expect(letter.text).toContain(wording.trim());
  });

  it("does not use bracketed placeholders when optional facts are blank", () => {
    const data = sampleData("security-deposit");
    const letter = composeLetter({
      categorySlug: "security-deposit",
      data: {
        ...data,
        recipient: { ...data.recipient, name: "", entity: "" },
        facts: {
          ...(sampleFacts("security-deposit") as SecurityDepositFacts),
          forwardingAddressDate: "",
          keyReturnDate: "",
          additionalDetails: "",
        },
      },
      today: fixedToday,
      draftId: "optional-facts",
    });
    expect(letter.text).toContain("Dear Sir or Madam,");
    expect(letter.text).not.toMatch(/\[[A-Za-z ]+\]/);
  });

  it("lists missing required fields with the stage that fixes them", () => {
    const data = sampleData("unpaid-invoice");
    const letter = composeLetter({
      categorySlug: "unpaid-invoice",
      data: {
        ...data,
        sender: { ...data.sender, name: "" },
        facts: {
          ...(sampleFacts("unpaid-invoice") as InvoiceFacts),
          invoiceNumber: "",
        },
      },
      today: fixedToday,
      draftId: "missing",
    });
    expect(letter.missing).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "sender.name", stage: 2 }),
        expect.objectContaining({ field: "invoiceNumber", stage: 3 }),
      ]),
    );
  });

  it("changes tone without adding threats", () => {
    const professional = compose("unpaid-invoice", { tone: "professional" });
    const firm = compose("unpaid-invoice", { tone: "firm" });
    expect(firm.text).not.toBe(professional.text);
    expect(firm.text).not.toMatch(
      /or else|legal action|sue you|attorney|penalt|interest will accrue/i,
    );
  });

  it("never invents a legal citation, statute or statutory deadline", () => {
    for (const slug of sampleSlugs()) {
      const text = compose(slug).text;
      expect(text).not.toMatch(/statute|citation|§|\bU\.S\.C\.|\b\d+\s+days? of receipt/i);
    }
  });

  it("keeps an edited body while retaining the structured facts", () => {
    const letter = compose("refund-demand", { bodyOverride: "My own edited wording." });
    expect(letter.text).toBe("My own edited wording.");
    expect(generatedBody("refund-demand", sampleData("refund-demand"), fixedToday)).not.toBe(
      "My own edited wording.",
    );
  });
});
