/**
 * Template content: property-damage
 */
import type { TemplateContent } from "./types";

export const propertyDamage: TemplateContent = {
  slug: "property-damage",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Responsible party name]
[Responsible party address]

Re: Property damage claim — [Date of incident] at [Location]

Dear [Responsible party name],

On [Date of incident], [describe what happened — e.g. your vehicle was damaged / your fence was damaged / water from your property damaged mine] at [Location].

The damage includes:
[Item 1: description and estimated cost]
[Item 2: description and estimated cost]

Total estimated damage: $[Amount]

I ask that you [choose one: pay $[Amount] for the damage by [date] / contact me to arrange repair] by [Response date].

Enclosed: [list — e.g. photos of damage, repair estimates, police report, receipts].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Date, time, and location of incident",
    "Description of what happened and who was responsible",
    "Description and estimated cost of damage",
    "Photos, inspection reports, repair estimates",
    "Police report number (if applicable)",
    "Amount you are requesting and how you calculated it",
  ],
  whenNotAppropriate: [
    "If the damage is covered by insurance, file a claim with your insurer first — they may handle recovery from the responsible party.",
    "If the damage is significant or fault is disputed, consider consulting an attorney before sending.",
    "This letter does not satisfy any specific state notice requirements for property damage claims.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};