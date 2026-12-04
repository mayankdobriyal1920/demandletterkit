/**
 * Template content: insurance-claim
 */
import type { TemplateContent } from "./types";

export const insuranceClaim: TemplateContent = {
  slug: "insurance-claim",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]
[Policy number: [Policy number]]

[Date]

[Insurance company name]
[Insurance company address]
Attn: Claims Department

Re: Claim [Claim number] — [Policy number] — [Date of loss]

Dear Claims Department,

On [Date of loss], I experienced a covered loss at [Location]: [brief description — e.g. water damage from a burst pipe, hail damage to roof, theft of property].

I filed claim [Claim number] on [Date filed]. As of today, I have not received a determination or payment.

I ask that you [choose one: pay $[amount] for the damages by [date] / provide a written explanation of why my claim has not been processed by [date]].

Enclosed: [list — e.g. claim form, photos of damage, repair estimates, police report, receipts].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Date, time, and location of accident",
    "Other driver's name, license plate, and insurance information",
    "Description of what happened and why you believe they were at fault",
    "Description of damage or injuries",
    "Repair estimates or medical bills",
    "Police report number (if police responded)",
  ],
  whenNotAppropriate: [
    "If there are injuries or significant property damage, contact your insurance company first — they may handle the claim directly.",
    "If fault is disputed or the other driver is uninsured, consider consulting an attorney.",
    "This letter does not satisfy any state-specific accident reporting requirements.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};