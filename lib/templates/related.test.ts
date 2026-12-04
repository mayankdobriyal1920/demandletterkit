import { describe, expect, it } from "vitest";
import {
  relatedGuidesForTemplate,
  relatedTemplates,
  relatedTemplatesForTemplate,
} from "./related";

describe("related guides and templates", () => {
  it("derives related guides from the guides' own related links", () => {
    expect(relatedGuidesForTemplate("security-deposit")).toContain(
      "security-deposit-letter-guide",
    );
    expect(relatedGuidesForTemplate("unpaid-invoice")).toContain(
      "unpaid-invoice-follow-up",
    );
    expect(relatedGuidesForTemplate("refund-demand")).toContain(
      "refund-escalation",
    );
    // No guide links to cease-and-desist in the launch build.
    expect(relatedGuidesForTemplate("cease-and-desist")).toEqual([]);
  });

  it("only returns related guides that actually exist", () => {
    for (const slug of [
      "security-deposit",
      "unpaid-invoice",
      "refund-demand",
      "unpaid-wages",
      "cease-and-desist",
      "insurance-claim",
    ]) {
      for (const guide of relatedGuidesForTemplate(slug)) {
        expect(
          ["what-is-a-demand-letter", "what-to-include", "choosing-a-response-deadline", "organizing-evidence", "proof-of-delivery", "security-deposit-letter-guide", "unpaid-invoice-follow-up", "refund-escalation", "tone-and-structure", "after-you-send"].includes(guide),
        ).toBe(true);
      }
    }
  });

  it("curates same-domain related templates", () => {
    expect(relatedTemplatesForTemplate("security-deposit")).toContain(
      "landlord-tenant",
    );
    expect(relatedTemplatesForTemplate("security-deposit")).toContain(
      "property-damage",
    );
    expect(relatedTemplatesForTemplate("cease-and-desist")).toEqual([]);
    expect(relatedTemplatesForTemplate("unpaid-wages")).toEqual([]);
  });

  it("never lists a template as related to itself", () => {
    for (const [slug, related] of Object.entries(relatedTemplates)) {
      expect(related).not.toContain(slug);
    }
  });
});
