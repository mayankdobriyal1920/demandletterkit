/**
 * Template content types (spec §8, §40): an editable sample letter with obvious
 * placeholders, the required-information checklist, the "when this may not be
 * appropriate" notes, and the review record (author, reviewer, dates, version).
 *
 * Honesty rules:
 * - Sample letters are generic skeletons with [OBVIOUS PLACEHOLDERS] — no
 *   statutes, citations, or state-specific legal claims.
 * - The publication gate is fail-closed: a template renders its content only
 *   when every required field is present (isTemplatePublishable).
 */

export interface TemplateContent {
  slug: string;
  /** Editable sample letter with obvious [OBVIOUS PLACEHOLDERS]. */
  sampleLetter: string;
  /** Everything the user should collect before writing. */
  requiredInfoChecklist: string[];
  /** Situations where this document may not be the right tool. */
  whenNotAppropriate: string[];
  author: string;
  reviewer: string;
  /** ISO date of the last content review. */
  lastReviewed: string;
  /** Template version identifier, stored with exports via TEMPLATE_VERSION. */
  version: string;
}

const AUTHOR = "LegalLetterHub editorial team";
const REVIEWER = "LegalLetterHub editorial review";
const LAST_REVIEWED = "2026-12-04";
const VERSION = "2026-12.1";

/** Every field the publication gate requires. */
const REQUIRED_KEYS: Array<keyof TemplateContent> = [
  "slug",
  "sampleLetter",
  "requiredInfoChecklist",
  "whenNotAppropriate",
  "author",
  "reviewer",
  "lastReviewed",
  "version",
];

/** Publication gate (fail-closed, spec §40). */
export function isTemplatePublishable(content: TemplateContent): boolean {
  for (const key of REQUIRED_KEYS) {
    const value = content[key];
    if (value === undefined || value === null || value === "") return false;
  }
  if (!Array.isArray(content.requiredInfoChecklist) || content.requiredInfoChecklist.length === 0) {
    return false;
  }
  if (!Array.isArray(content.whenNotAppropriate) || content.whenNotAppropriate.length === 0) {
    return false;
  }
  return true;
}

export { AUTHOR, REVIEWER, LAST_REVIEWED, VERSION };