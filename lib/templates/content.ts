/**
 * Per-template content (spec §8, §40): an editable sample letter with obvious
 * placeholders, the required-information checklist, the "when this may not be
 * appropriate" notes, and the review record (author, reviewer, dates, version).
 *
 * Honesty rules:
 * - Sample letters are generic skeletons with [OBVIOUS PLACEHOLDERS] — no
 *   statutes, citations, or state-specific legal claims.
 * - The publication gate is fail-closed: a template renders its content only
 *   when every required field is present (isTemplatePublishable).
 */

import { isTemplatePublishable, TemplateContent } from "./types";

import { securityDeposit } from "./content-security-kit";
import { unpaidInvoice } from "./content-unpaid-invoice";
import { refundDemand } from "./content-refund-demand";
import { contractorDispute } from "./content-contractor-dispute";
import { unpaidWages } from "./content-unpaid-wages";
import { propertyDamage } from "./content-property-damage";
import { ceaseAndDesist } from "./content-cease-and-desist";
import { personalLoan } from "./content-personal-loan";
import { landlordTenant } from "./content-landlord-tenant";
import { autoAccident } from "./content-auto-accident";
import { breachOfContract } from "./content-breach-of-contract";
import { insuranceClaim } from "./content-insurance-claim";

/** All published template content, keyed by slug. */
export const TEMPLATE_CONTENTS: TemplateContent[] = [
  securityDeposit,
  unpaidInvoice,
  refundDemand,
  contractorDispute,
  unpaidWages,
  propertyDamage,
  ceaseAndDesist,
  personalLoan,
  landlordTenant,
  autoAccident,
  breachOfContract,
  insuranceClaim,
];

/** Get a template by slug — fail-closed, returns null if not publishable. */
export function getTemplateContent(slug: string): TemplateContent | null {
  const content = TEMPLATE_CONTENTS.find((c) => c.slug === slug);
  if (!content) return null;
  return isTemplatePublishable(content) ? content : null;
}

/** List all publishable template slugs. */
export function getPublishedTemplateSlugs(): string[] {
  return TEMPLATE_CONTENTS.filter(isTemplatePublishable).map((t) => t.slug);
}

export type { TemplateContent };
export { isTemplatePublishable };