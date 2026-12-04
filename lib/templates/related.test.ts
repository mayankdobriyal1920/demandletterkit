import { describe, expect, it } from "vitest";
import { guides } from "@/lib/guides/data";
import {
  relatedGuidesForTemplate,
  relatedTemplates,
  relatedTemplatesForTemplate,
} from "./related";

const guideSlugs = new Set(guides.map((guide) => guide.slug));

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
    expect(relatedGuidesForTemplate("cease-and-desist")).toContain(
      "cease-and-desist-letter-guide",
    );
    expect(relatedGuidesForTemplate("unpaid-wages")).toContain(
      "unpaid-wages-letter-guide",
    );
    expect(relatedGuidesForTemplate("property-damage")).toContain(
      "property-damage-letter-guide",
    );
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
        expect(guideSlugs.has(guide)).toBe(true);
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
