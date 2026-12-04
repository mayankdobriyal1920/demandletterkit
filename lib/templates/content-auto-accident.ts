/**
 * Template content: auto-accident
 */
import type { TemplateContent } from "./types";

export const autoAccident: TemplateContent = {
  slug: "auto-accident",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Other driver name]
[Other driver address]

Re: Motor vehicle accident — [Date of accident] at [Location]

Dear [Driver name],

On [Date of accident] at approximately [Time], a collision occurred at [Location] involving your vehicle [License plate number] and my vehicle [Your vehicle description].

The accident resulted in [describe damage — e.g. damage to my vehicle's rear bumper, personal injury, etc.].

Based on [brief factual reason — e.g. "the police report" / "witness statements" / "the damage pattern" / "the damage pattern"], I believe you were responsible for this accident because [brief factual reason].

I ask that you [choose one: pay $[Amount] for the damages by [date] / contact your insurance company and have them contact me by [date]].

Enclosed: [list — e.g. repair estimates, photos of damage, police report number].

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