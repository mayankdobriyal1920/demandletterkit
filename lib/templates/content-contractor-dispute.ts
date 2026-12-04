/**
 * Template content: contractor-dispute
 */
import type { TemplateContent } from "./types";

export const contractorDispute: TemplateContent = {
  slug: "contractor-dispute",
  sampleLetter: `[Your full name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Contractor name]
[Contractor company name]
[Contractor address]

Re: Contract dispute — [Project description], property at [Property address]

Dear [Contractor name],

On [Contract date], we entered into a contract for [describe scope of work] at [Property address]. The contract price was [amount], of which [amount paid] has been paid.

As of today, the following work remains incomplete or defective:
[Item 1: description of incomplete or defective work]
[Item 2: description of incomplete or defective work]
[Item 3: description of incomplete or defective work]

Despite [number of attempts] attempts to resolve this—[dates of calls, messages, or meetings]—the issues remain unresolved.

I ask that you [choose one: complete the remaining work by [date] / correct the deficient work by [date] / refund $[amount] for work not completed] by [Response date].

Enclosed: [list — e.g. contract, change orders, photos of defective work, inspection reports, correspondence].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Contractor name and business name",
    "Contract date, scope of work, and price",
    "Amount paid and payment dates",
    "Work completed, incomplete, or defective (with photos)",
    "Change orders, inspection reports, photos, estimates",
    "Opportunity previously given to correct work",
    "Desired correction, completion, refund, or settlement",
  ],
  whenNotAppropriate: [
    "Construction and licensing rules vary substantially by state and project type — this letter is general guidance only.",
    "If the dispute involves significant structural or safety issues, consult a licensed contractor or attorney first.",
    "If the contractor is licensed and bonded, you may also need to file a claim with the state licensing board.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};