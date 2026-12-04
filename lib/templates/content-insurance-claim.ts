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
    "Date, time, and location of loss",
    "Description of what happened and what was damaged",
    "Amount claimed and supporting estimates",
    "Photos, police report, receipts, or other evidence",
    "Date you filed the claim and any claim number assigned",
    "Date you filed the claim and any claim number assigned",
  ],
  whenNotAppropriate: [
    "Insurance claims are governed by your specific policy terms — read your policy before sending.",
    "If the claim involves significant damage or a coverage dispute, consider consulting a public adjuster or attorney.",
    "Some insurance claims must be filed within strict deadlines — check your policy immediately.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};