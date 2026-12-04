/**
 * Related guides and related templates for each template page (spec §3.2).
 *
 * Related guides are derived from the guides' own `related` links (reverse
 * index: which guides point at this template). Related templates are a small
 * curated, same-domain set so a writer can move between similar dispute
 * types without returning to the index. Neither implies legal merit.
 */

import { guides } from "@/lib/guides/data";

/**
 * Guide slugs that link to this template, built from the published guides'
 * own related links. Fail-closed: only published guides count.
 */
export function relatedGuidesForTemplate(templateSlug: string): string[] {
  return guides
    .filter((guide) =>
      guide.related.some((rel) => rel.href === `/templates/${templateSlug}`),
    )
    .map((guide) => guide.slug);
}

/** Curated related templates per template (same general dispute domain). */
export const relatedTemplates: Record<string, string[]> = {
  "security-deposit": ["landlord-tenant", "property-damage"],
  "unpaid-invoice": ["breach-of-contract", "personal-loan"],
  "refund-demand": ["unpaid-invoice", "breach-of-contract"],
  "contractor-dispute": ["breach-of-contract", "property-damage"],
  "property-damage": ["contractor-dispute", "auto-accident"],
  "auto-accident": ["property-damage", "breach-of-contract"],
  "breach-of-contract": ["unpaid-invoice", "contractor-dispute", "personal-loan"],
  "personal-loan": ["unpaid-invoice", "breach-of-contract"],
  "landlord-tenant": ["security-deposit", "property-damage"],
  "cease-and-desist": [],
  "unpaid-wages": [],
  "insurance-claim": ["property-damage", "auto-accident"],
};

export function relatedTemplatesForTemplate(templateSlug: string): string[] {
  return relatedTemplates[templateSlug] ?? [];
}
