/**
 * Template content: breach-of-contract
 */
import type { TemplateContent } from "./types";

export const breachOfContract: TemplateContent = {
  slug: "breach-of-contract",
  sampleLetter: `[Your full name or business name]
[Your address]
[City, State ZIP]
[Email · Phone]

[Date]

[Other party name]
[Other party address]

Re: Breach of contract — [Contract name or description, dated [Contract date]]

Dear [Other party name],

On [Contract date], we entered into a written agreement for [describe contract — e.g. "website design services" / "equipment lease" / "supply of goods"]. Under that agreement, you were required to [describe obligation — e.g. "deliver the website by [date]" / "pay $[amount] monthly"].

You have failed to [describe specific breach — e.g. "deliver the website" / "pay the payment due on [date]"]. Despite [number] reminders on [dates], this obligation remains unfulfilled.

I ask that you [describe what you want — e.g. "deliver the completed website by [date]" / "pay the outstanding $[amount] by [date]"] by [Response date].

Enclosed: [list — e.g. signed contract, evidence of non-performance, prior reminders].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Contract date and description of agreement",
    "Specific obligation that was breached",
    "Date(s) of breach and any prior reminders",
    "Amount owed or specific action required",
    "Evidence of contract and breach (signed agreement, emails, delivery proof)",
    "Response date you are requesting",
  ],
  whenNotAppropriate: [
    "If the contract has its own dispute resolution procedure (mediation, arbitration), follow that first.",
    "If the other party disputes whether a breach occurred, you may need legal advice before sending.",
    "Some contracts limit damages or require notice in a specific form — review your contract before sending.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};