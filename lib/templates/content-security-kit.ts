/**
 * Template content: security-deposit (case-kit)
 */
import type { TemplateContent } from "./types";

export const securityDeposit: TemplateContent = {
  slug: "security-deposit",
  sampleLetter: `[Your full name]
[Your current address]
[City, State ZIP]
[Email · Phone]

[Date]

[Landlord or property manager full name]
[Company, if any]
[Landlord address]

Re: Security deposit refund — [Property address]

Dear [Landlord's name],

I moved out of [Property address] on [Move-out date]. On the same day I
provided my forwarding address in writing to [how you sent it — e.g. text
message / email].

I paid a security deposit of [$ amount] on [date you paid it]. I left the
unit in [condition — e.g. the same condition as the move-in inspection, as
the enclosed photographs show]. To date I have not received the deposit or
an itemized accounting of any deductions.

I ask that you [choose one: return the full deposit of $ amount / send me
an itemized written accounting of all deductions, with receipts] by
[Response date].

Enclosed: [list — e.g. lease, deposit receipt, move-out photographs dated
move-out date, forwarding-address message].

I can be reached [by email at ... / by phone at ...].

Sincerely,

[Your signature]
[Your printed name]`,
  requiredInfoChecklist: [
    "Lease start and end dates, plus the move-out date",
    "Deposit amount and the date you paid it",
    "The forwarding address you gave, and when",
    "Any itemized deductions your landlord sent",
    "Photos, inspection reports and messages",
    "What you want: full return, partial return, or a corrected accounting",
  ],
  whenNotAppropriate: [
    "If your lease or a local rule requires a specific statutory notice or form, use that document instead of a general letter.",
    "If the deposit was withheld for unpaid rent you agree is owed, a letter demanding the full amount may not fit — consider negotiating the specific amounts.",
    "If the property has changed ownership, confirm the correct recipient before sending.",
  ],
  author: "LegalLetterHub editorial team",
  reviewer: "LegalLetterHub editorial review",
  lastReviewed: "2026-12-04",
  version: "2026-12.1",
};